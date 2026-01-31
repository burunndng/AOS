# RAG Setup for AI Coach - ILP Documentation

This document covers the Retrieval-Augmented Generation (RAG) system that enables the AI Coach to reference ILP documentation when answering questions.

## Architecture

```
User Question
    ↓
Search Supabase Documents (vector or text)
    ↓
Format Top Results for LLM Context
    ↓
Send to OpenRouter with ILP Context
    ↓
Coach Response (grounded in ILP materials)
```

## Database Setup

### 1. Create Vector Extension (Already Done)

```sql
create extension if not exists vector;
```

### 2. Create Documents Table (Already Done)

```sql
create table documents (
  id text primary key,
  content text not null,
  metadata jsonb default '{}',
  embedding vector(1536),
  created_at timestamptz default now()
);
```

### 3. Create Search Function (Already Done)

```sql
create or replace function match_documents(
  query_embedding vector(1536),
  match_count int default 5
) returns table (
  id text,
  content text,
  metadata jsonb,
  similarity float
) language sql stable as $
  select
    id,
    content,
    metadata,
    1 - (embedding <=> query_embedding) as similarity
  from documents
  order by embedding <=> query_embedding
  limit match_count;
$;
```

## Files Added

| File | Purpose |
|------|---------|
| `scripts/uploadILPDocs.ts` | Upload ILP JSONL docs to Supabase with embeddings |
| `scripts/testRAG.ts` | Test RAG search functionality |
| `src/services/ragService.ts` | RAG service for coach integration |

## Usage

### Step 1: Set Environment Variables

Add to `.env`:

```env
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
OPENROUTER_API_KEY=sk-or-v1-xxxxx
```

You can find these in:
- **Supabase Dashboard** → Project Settings → API keys
- **OpenRouter** → Settings → API keys

### Step 2: Upload Documents

```bash
npx ts-node scripts/uploadILPDocs.ts
```

Expected output:

```
Found 29 chunks to upload

[1/3] Processing 10 chunks...
.......... ✓
[2/3] Processing 10 chunks...
.......... ✓
[3/3] Processing 9 chunks...
......... ✓

==================================================
Upload Complete!
✓ Success: 29
==================================================
```

**This embeds each chunk using OpenRouter and stores them in Supabase.**

### Step 3: Verify Upload

```bash
npx ts-node scripts/testRAG.ts "What is the 3-2-1 shadow process?"
```

Expected output:

```
RAG Service Test
============================================================

Checking if documents are loaded...
✓ Documents found in database

Searching for: "What is the 3-2-1 shadow process?"

✓ Found 3 matching documents:

--- Result 1 (87.3% match) ---
ID: datalab-output-ilp-welcome-pdf-5
Section: 3-2-1 Process
Source: ILP
Content preview: ## 3-2-1 Process

The 3-2-1 process is a powerful shadow integration technique...
```

### Step 4: Use in Coach

The RAG service is ready to integrate into the AI Coach:

```typescript
import { getCoachResponseWithRAG } from '../services/ragService';

// Get response grounded in ILP documentation
const response = await getCoachResponseWithRAG(userMessage);
```

## How It Works

### Search (Vector or Text)

1. **Vector Search** (if embeddings exist):
   - Convert query to embedding via OpenRouter
   - Find closest vectors in Supabase
   - Return top N matches by similarity

2. **Fallback: Text Search**:
   - If vector search fails, use PostgreSQL `ilike`
   - Find documents containing query terms
   - Return top N matches

### Context Injection

Top matching documents are formatted and inserted into the LLM system prompt:

```
Reference Materials
[1. Introduction]
Welcome to INTEGRAL PRACTICE™...

[2. 3-2-1 Process]
The 3-2-1 process is a powerful shadow integration technique...

[3. Shadow Work]
Shadow work involves bringing unconscious material to consciousness...
```

### LLM Response

Coach responds with full awareness of ILP materials:

```
"The 3-2-1 Process is a foundational shadow work technique in ILP.
It involves three steps: externalizing the disowned quality (1),
dialoguing with it as separate (2), and then integrating it (3).

This works beautifully for perfectionism patterns..."
```

## Costs

- **Embeddings**: ~$0.02 per 1M tokens (OpenRouter via OpenAI model)
- **Search**: Free (local Supabase computation)
- **Coach Response**: Your standard OpenRouter LLM rate

**For 29 documents**: ~$0.0001 one-time embedding cost

## Troubleshooting

### "No relevant reference materials found"

- Check: Are documents uploaded? Run `testRAG.ts`
- Fix: Run `uploadILPDocs.ts` again
- Verify: Check Supabase dashboard → documents table

### "OpenRouter API error"

- Check: Is `OPENROUTER_API_KEY` in `.env`?
- Check: Does key have embedding model access?
- Fix: Regenerate key from OpenRouter dashboard

### "Supabase connection error"

- Check: Is `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` correct?
- Check: Is vector extension enabled? (`create extension if not exists vector;`)
- Fix: Verify credentials in `.env`

### Slow searches

- Expected: First search after boot ~500ms
- Subsequent: ~100-200ms
- If slower: Check network, check Supabase health

## Adding More Documents

1. Prepare new JSONL with format:
```json
{
  "id": "unique-id-0",
  "source": "Document Name",
  "section": "Section Title",
  "content": "Content text...",
  "tokenEstimate": 150
}
```

2. Save to `docs/new-docs.jsonl`

3. Update `uploadILPDocs.ts` to read your file

4. Run upload script

## Customization

### Change LLM Model

In `src/services/ragService.ts`:

```typescript
const response = await callOpenRouterAPI(
  messages,
  {
    model: 'anthropic/claude-3-5-sonnet', // Change this
    // ...
  }
);
```

### Change Search Limit

In `src/services/ragService.ts`:

```typescript
const docs = await searchDocuments(userMessage, 10); // was 5
```

### Change Prompt Style

In `src/services/ragService.ts`:

```typescript
const systemPrompt = `
  // Your custom prompt here
`;
```

## Performance Notes

- **Search latency**: 100-500ms depending on Supabase load
- **Embedding latency**: 500-2000ms via OpenRouter (API call)
- **Total request time**: ~1-2 seconds for full coach response

For faster searches, pre-compute embeddings during upload and cache locally.

## Privacy & Security

- Documents stored in Supabase (encrypted at rest)
- Embeddings are numerical, not readable
- Service key should NOT be exposed in frontend
- Consider RLS policies for multi-user setup

## Next Steps

1. ✅ Upload documents
2. ✅ Test with `testRAG.ts`
3. [ ] Integrate into AI Coach component
4. [ ] Monitor search quality, refine queries if needed
5. [ ] Add more documentation as needed
