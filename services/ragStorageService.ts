/**
 * RAG Storage Service
 *
 * Handles file uploads/downloads to Supabase Storage via S3 interface
 * for the AI Coach knowledge base (RAG - Retrieval-Augmented Generation)
 *
 * Architecture:
 * - User uploads documents (PDF, TXT, MD) → Supabase S3 bucket
 * - Files are stored under user's folder: {user_id}/{filename}
 * - S3 credentials are managed via environment variables
 * - RLS policies ensure users can only access their own files
 */

import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { authService } from './authService';

// S3 Configuration from environment variables
const S3_CONFIG = {
  credentials: {
    accessKeyId: import.meta.env.VITE_SUPABASE_S3_ACCESS_KEY_ID || '',
    secretAccessKey: import.meta.env.VITE_SUPABASE_S3_SECRET_ACCESS_KEY || '',
  },
  endpoint: import.meta.env.VITE_SUPABASE_S3_ENDPOINT || '',
  region: import.meta.env.VITE_SUPABASE_S3_REGION || 'eu-west-1',
  forcePathStyle: true, // Required for Supabase S3 compatibility
};

const BUCKET_NAME = 'user-knowledge-base';

// Initialize S3 client
let s3Client: S3Client | null = null;

/**
 * Get or create S3 client instance
 */
function getS3Client(): S3Client {
  if (!s3Client) {
    if (!S3_CONFIG.credentials.accessKeyId || !S3_CONFIG.credentials.secretAccessKey) {
      throw new Error('S3 credentials not configured. Please set VITE_SUPABASE_S3_* environment variables.');
    }
    s3Client = new S3Client(S3_CONFIG);
  }
  return s3Client;
}

/**
 * Get the current user's folder path in S3
 */
async function getUserFolder(): Promise<string> {
  const user = await authService.getCurrentUser();
  if (!user) {
    throw new Error('User must be authenticated to upload files');
  }
  return user.id; // Files stored as: {user_id}/{filename}
}

// ============================================================================
// PUBLIC API
// ============================================================================

export interface UploadResult {
  success: boolean;
  filePath?: string;
  fileName?: string;
  error?: string;
}

export interface FileMetadata {
  fileName: string;
  filePath: string;
  size: number;
  lastModified: Date;
  contentType: string;
}

/**
 * Upload a file to the user's knowledge base
 *
 * @param file - File object from input[type="file"]
 * @returns Upload result with file path
 *
 * @example
 * const result = await uploadFile(fileInput.files[0]);
 * if (result.success) {
 *   console.log('Uploaded:', result.filePath);
 * }
 */
export async function uploadFile(file: File): Promise<UploadResult> {
  try {
    const client = getS3Client();
    const userFolder = await getUserFolder();
    const fileName = file.name;
    const filePath = `${userFolder}/${fileName}`;

    // Read file as ArrayBuffer
    const fileBuffer = await file.arrayBuffer();

    // Upload to S3
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: filePath,
      Body: new Uint8Array(fileBuffer),
      ContentType: file.type || 'application/octet-stream',
      Metadata: {
        uploadedBy: userFolder,
        originalName: fileName,
        uploadedAt: new Date().toISOString(),
      },
    });

    await client.send(command);

    console.log('[RAG Storage] File uploaded successfully:', filePath);

    return {
      success: true,
      filePath,
      fileName,
    };
  } catch (error: any) {
    console.error('[RAG Storage] Upload failed:', error);
    return {
      success: false,
      error: error.message || 'Failed to upload file',
    };
  }
}

/**
 * Download a file from the user's knowledge base
 *
 * @param fileName - Name of the file to download
 * @returns File content as Blob
 */
export async function downloadFile(fileName: string): Promise<Blob | null> {
  try {
    const client = getS3Client();
    const userFolder = await getUserFolder();
    const filePath = `${userFolder}/${fileName}`;

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: filePath,
    });

    const response = await client.send(command);

    if (!response.Body) {
      throw new Error('No file content received');
    }

    // Convert stream to blob
    const chunks: Uint8Array[] = [];
    const reader = (response.Body as any).getReader();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }

    const blob = new Blob(chunks as BlobPart[], { type: response.ContentType });
    return blob;
  } catch (error: any) {
    console.error('[RAG Storage] Download failed:', error);
    return null;
  }
}

/**
 * List all files in the user's knowledge base
 *
 * @returns Array of file metadata
 */
export async function listFiles(): Promise<FileMetadata[]> {
  try {
    const client = getS3Client();
    const userFolder = await getUserFolder();

    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: `${userFolder}/`,
    });

    const response = await client.send(command);

    if (!response.Contents) {
      return [];
    }

    return response.Contents.map(item => ({
      fileName: item.Key?.split('/').pop() || '',
      filePath: item.Key || '',
      size: item.Size || 0,
      lastModified: item.LastModified || new Date(),
      contentType: 'unknown', // S3 doesn't return ContentType in list
    }));
  } catch (error: any) {
    console.error('[RAG Storage] List files failed:', error);
    return [];
  }
}

/**
 * Delete a file from the user's knowledge base
 *
 * @param fileName - Name of the file to delete
 * @returns True if successful
 */
export async function deleteFile(fileName: string): Promise<boolean> {
  try {
    const client = getS3Client();
    const userFolder = await getUserFolder();
    const filePath = `${userFolder}/${fileName}`;

    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: filePath,
    });

    await client.send(command);

    console.log('[RAG Storage] File deleted successfully:', filePath);
    return true;
  } catch (error: any) {
    console.error('[RAG Storage] Delete failed:', error);
    return false;
  }
}

/**
 * Get the text content of a file (for processing/embedding)
 *
 * @param fileName - Name of the file
 * @returns Text content or null if failed
 */
export async function getFileText(fileName: string): Promise<string | null> {
  try {
    const blob = await downloadFile(fileName);
    if (!blob) return null;

    const text = await blob.text();
    return text;
  } catch (error: any) {
    console.error('[RAG Storage] Get file text failed:', error);
    return null;
  }
}

/**
 * Check if S3 credentials are configured
 */
export function isConfigured(): boolean {
  return !!(
    import.meta.env.VITE_SUPABASE_S3_ACCESS_KEY_ID &&
    import.meta.env.VITE_SUPABASE_S3_SECRET_ACCESS_KEY &&
    import.meta.env.VITE_SUPABASE_S3_ENDPOINT
  );
}

// Export service object
export const ragStorageService = {
  uploadFile,
  downloadFile,
  listFiles,
  deleteFile,
  getFileText,
  isConfigured,
};

export default ragStorageService;
