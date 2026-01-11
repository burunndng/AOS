/**
 * Embedding Service
 *
 * Generates vector embeddings for text using OpenAI API
 * Used for RAG (Retrieval-Augmented Generation) with AI Coach
 *
 * Flow:
 * 1. User uploads document → Split into chunks
 * 2. Generate embedding for each chunk → Store in Supabase pgvector
 * 3. User asks question → Generate embedding → Search similar chunks
 * 4. Send chunks to LLM for context-aware response
 */

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/embeddings';
const EMBEDDING_MODEL = 'text-embedding-3-small'; // 1536 dimensions, $0.02/1M tokens

// Chunk configuration
const CHUNK_SIZE = 1000; // characters per chunk
const CHUNK_OVERLAP = 200; // overlap between chunks for context preservation

export interface EmbeddingResult {
  success: boolean;
  embedding?: number[];
  error?: string;
}

export interface ChunkWithEmbedding {
  content: string;
  chunkIndex: number;
  embedding: number[];
}

/**
 * Generate embedding for a single piece of text
 *
 * @param text - Text to generate embedding for
 * @returns Embedding vector (1536 dimensions)
 */
export async function generateEmbedding(text: string): Promise<EmbeddingResult> {
  try {
    if (!OPENAI_API_KEY) {
      return {
        success: false,
        error: 'OpenAI API key not configured. Set VITE_OPENAI_API_KEY in .env',
      };
    }

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        input: text,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'OpenAI API request failed');
    }

    const data = await response.json();
    const embedding = data.data[0].embedding;

    return {
      success: true,
      embedding,
    };
  } catch (error: any) {
    console.error('[Embedding Service] Failed to generate embedding:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate embedding',
    };
  }
}

/**
 * Split text into chunks with overlap
 *
 * @param text - Full text to split
 * @param chunkSize - Size of each chunk (characters)
 * @param overlap - Overlap between chunks (characters)
 * @returns Array of text chunks
 */
export function splitIntoChunks(
  text: string,
  chunkSize: number = CHUNK_SIZE,
  overlap: number = CHUNK_OVERLAP
): string[] {
  const chunks: string[] = [];
  let position = 0;

  while (position < text.length) {
    const end = Math.min(position + chunkSize, text.length);
    const chunk = text.slice(position, end);
    chunks.push(chunk);

    // Move position forward, accounting for overlap
    position += chunkSize - overlap;
  }

  return chunks;
}

/**
 * Process a document: split into chunks and generate embeddings
 *
 * @param text - Full document text
 * @param onProgress - Callback for progress updates (chunk index, total chunks)
 * @returns Array of chunks with embeddings
 */
export async function processDocument(
  text: string,
  onProgress?: (current: number, total: number) => void
): Promise<ChunkWithEmbedding[]> {
  const chunks = splitIntoChunks(text);
  const results: ChunkWithEmbedding[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    if (onProgress) {
      onProgress(i + 1, chunks.length);
    }

    const result = await generateEmbedding(chunk);

    if (result.success && result.embedding) {
      results.push({
        content: chunk,
        chunkIndex: i,
        embedding: result.embedding,
      });
    } else {
      console.warn(`[Embedding Service] Failed to embed chunk ${i}:`, result.error);
    }

    // Rate limiting: wait 100ms between requests to avoid hitting OpenAI rate limits
    if (i < chunks.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  return results;
}

/**
 * Calculate cosine similarity between two vectors
 * Used for finding similar chunks in vector search
 *
 * @param a - First vector
 * @param b - Second vector
 * @returns Similarity score (0-1, higher is more similar)
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Check if OpenAI API key is configured
 */
export function isConfigured(): boolean {
  return !!OPENAI_API_KEY;
}

// Export service object
export const embeddingService = {
  generateEmbedding,
  splitIntoChunks,
  processDocument,
  cosineSimilarity,
  isConfigured,
};

export default embeddingService;
