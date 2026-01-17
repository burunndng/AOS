# RAG Knowledge Base Setup Guide

This guide explains how to set up the RAG (Retrieval-Augmented Generation) knowledge base for the AI Coach, allowing it to reference your uploaded documents.

## Architecture Overview

```
User uploads document (PDF, TXT, MD)
  ↓
Stored in Supabase S3 bucket
  ↓
Document split into chunks (1000 chars, 200 overlap)
  ↓
Chunks embedded using OpenAI API (text-embedding-3-small)
  ↓
Embeddings stored in Supabase pgvector table
  ↓
User asks question → Query embedded → Vector search → Top 5 chunks retrieved
  ↓
Chunks sent to LLM as context → AI Coach responds with citations
```

## Prerequisites

1. **Supabase Project** with:
   - S3 Storage enabled
   - pgvector extension enabled
   - Storage bucket created: `user-knowledge-base`

2. **API Keys**:
   - Supabase S3 Access Keys (already provided)
   - OpenAI API key (for embeddings)

## Setup Steps

### 1. Configure Environment Variables

Add to your `.env` file (or `.env.local`):

```bash
# Supabase S3 (for file storage)
VITE_SUPABASE_S3_ACCESS_KEY_ID=1497d365d62bec7159103b9f1581f65b
VITE_SUPABASE_S3_SECRET_ACCESS_KEY=238727f40596e1e36a016cfeaea653356cd815
VITE_SUPABASE_S3_ENDPOINT=https://vrrfrceogwjgsuddknjw.storage.supabase.co/storage/v1/s3
VITE_SUPABASE_S3_REGION=eu-west-1

# OpenAI (for generating embeddings)
VITE_OPENAI_API_KEY=sk-your-openai-api-key-here
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- `@aws-sdk/client-s3` - For S3 uploads/downloads
- (OpenAI client already installed via existing `openai` package)

### 3. Run Database Migration

Apply the migration to create the `user_document_embeddings` table:

**Option A: Supabase CLI**
```bash
supabase migration up
```

**Option B: Supabase Dashboard**
1. Go to SQL Editor in Supabase Dashboard
2. Copy contents of `supabase/migrations/20260111_rag_embeddings.sql`
3. Run the SQL

### 4. Create Storage Bucket (if not exists)

In Supabase Dashboard → Storage:
1. Create new bucket: `user-knowledge-base`
2. Set as **private** (not public)
3. RLS policies are created by migration (or add manually)

### 5. Test the Setup

```bash
npm run dev
```

Navigate to AI Coach → Upload a document → Ask a question about it!

## Usage

### Upload a Document

```typescript
import { ragStorageService } from './services/ragStorageService';
import { embeddingService } from './services/embeddingService';
import { ragVectorService } from './services/ragVectorService';

// 1. Upload file to S3
const result = await ragStorageService.uploadFile(file);

// 2. Get file text
const text = await ragStorageService.getFileText(result.fileName!);

// 3. Process document (chunk + embed)
const chunks = await embeddingService.processDocument(text, (current, total) => {
  console.log(`Processing chunk ${current}/${total}`);
});

// 4. Store embeddings in pgvector
await ragVectorService.storeDocumentEmbeddings(
  result.fileName!,
  result.filePath!,
  chunks
);
```

### Query the Knowledge Base

```typescript
// Search for relevant chunks
const results = await ragVectorService.searchSimilarChunks(
  "What are shadow work practices?",
  5, // top 5 results
  0.7 // 70% similarity threshold
);

// Build context for LLM
const context = ragVectorService.buildContextFromResults(results);

// Send to Coach with context
const response = await sendToCoach(userMessage, context);
```

## Cost Estimates

### OpenAI Embeddings (text-embedding-3-small)
- **Price**: $0.02 per 1M tokens (~750k words)
- **Example**: 100-page book (~50k words) = ~$0.001 (0.1 cents)
- **Monthly**: 10 books/month = ~$0.01

### Supabase Storage
- **Free tier**: 1GB storage
- **Bandwidth**: Generous free tier
- **Typical usage**: 100 documents ~10MB

### Total Monthly Cost: < $1 for typical usage

## Security & Privacy

- **RLS Policies**: Users can only access their own files/embeddings
- **Private Bucket**: Files not publicly accessible
- **Encrypted**: S3 credentials use TLS, data encrypted at rest
- **No Sharing**: Each user's knowledge base is isolated

## Supported File Types

Currently supported:
- `.txt` - Plain text
- `.md` - Markdown
- `.pdf` - PDF (requires PDF parser - coming soon)

Coming soon:
- `.docx` - Word documents
- `.html` - Web pages

## Troubleshooting

### "S3 credentials not configured"
- Check `.env` file has all `VITE_SUPABASE_S3_*` variables
- Restart dev server after changing `.env`

### "OpenAI API key not configured"
- Add `VITE_OPENAI_API_KEY` to `.env`
- Get key from https://platform.openai.com/api-keys

### "Bucket does not exist"
- Create `user-knowledge-base` bucket in Supabase Dashboard → Storage
- Ensure it's set to **private**

### "RLS policy violation"
- Ensure you're authenticated
- Check user_id matches in RLS policies
- Verify migration was applied correctly

## Next Steps

- [ ] Add UI for uploading documents in AnimatedMerkabaCoach
- [ ] Integrate RAG search into coachChatService
- [ ] Add file management UI (list, delete files)
- [ ] Add PDF parsing support
- [ ] Add progress indicators for large uploads
- [ ] Add cost tracking UI

## References

- [Supabase Storage S3 Docs](https://supabase.com/docs/guides/storage/s3/authentication)
- [pgvector Documentation](https://github.com/pgvector/pgvector)
- [OpenAI Embeddings Guide](https://platform.openai.com/docs/guides/embeddings)
- [RAG Best Practices](https://www.pinecone.io/learn/retrieval-augmented-generation/)
