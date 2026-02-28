# Groq Removal & Vector Migration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Remove the broken Groq integration (which exposed an API key in the client bundle) and fix the vector truncation in the RAG embedding service.

**Architecture:**
- `bigMindService.ts` Groq calls → replaced with OpenRouter calls already used by the rest of the app.
- `BigMindProvider` type simplified from `'google' | 'groq' | 'openrouter'` → `'google' | 'openrouter'`.
- Supabase `user_document_embeddings` column + RPC function migrated from `vector(1536)` to `vector(4096)` via a new migration file; `embeddingService.ts` truncation removed.

**Tech Stack:** TypeScript, React, Vite, Supabase pgvector, OpenRouter

---

### Task 1: Remove `apiClientFactory.ts`

**Files:**
- Delete: `services/apiClientFactory.ts`
- Modify: `vite.config.ts`

**Step 1: Delete the file**

```bash
rm services/apiClientFactory.ts
```

**Step 2: Remove GROQ_API_KEY from vite.config.ts**

In `vite.config.ts`, remove line 15:
```ts
const groqApiKey = process.env.GROQ_API_KEY || env.GROQ_API_KEY;
```
And remove its usage further down (search for `'process.env.GROQ_API_KEY': JSON.stringify(groqApiKey)` — around line 147 — and delete that line too).

**Step 3: Verify build still compiles (will fail until Task 2 removes all imports)**

```bash
npm run build 2>&1 | grep -i error | head -20
```
Expected: errors about `getGroqClient` — that's fine, we'll fix in Task 2.

---

### Task 2: Remove Groq from `bigMindService.ts`

**Files:**
- Modify: `services/bigMindService.ts`

This is the main cleanup. The service has 3 Groq call sites and supporting scaffolding to remove.

**Step 1: Remove the import**

Delete line 5:
```ts
import { getGroqClient } from './apiClientFactory';
```

**Step 2: Simplify `BigMindProvider` type**

Change line 8 from:
```ts
export type BigMindProvider = 'google' | 'groq' | 'openrouter';
```
To:
```ts
export type BigMindProvider = 'google' | 'openrouter';
```

**Step 3: Remove the `groq` entry from `PROVIDER_CONFIGS`**

Delete lines 26–31:
```ts
  groq: {
    provider: 'groq',
    model: 'openai/gpt-oss-120b',
    maxTokens: 1000,
    temperature: 0.7
  },
```

**Step 4: Remove the Groq branch in `generateBigMindResponse`**

Find the block starting at line 195:
```ts
if (provider === 'groq') {
  return await generateGroqResponse(userPrompt, onStreamChunk);
} else if (provider === 'openrouter') {
```
Change to:
```ts
if (provider === 'openrouter') {
```
(i.e. just remove the `groq` branch and its `else if`)

**Step 5: Delete the `generateGroqResponse` function entirely**

Find the function `async function generateGroqResponse(...)` (around line 285) and delete it and its body entirely. It's the function that calls `getGroqClient()`.

**Step 6: Remove the Groq branch in `summarizeBigMindSession`**

Find the block at line 457:
```ts
if (provider === 'groq') {
  // Use Groq for summarization
  const groqResponse = await getGroqClient().chat.completions.create({...});
  responseText = groqResponse.choices[0]?.message?.content || '{}';
} else {
  // Try Grok 4.1 via OpenRouter first
```
Remove the entire `if (provider === 'groq')` block and its `} else {` — keep only the OpenRouter code inside the else, unnested.

**Step 7: Clean up `getAvailableProviders`**

Remove the Groq check block (lines 613–618):
```ts
// Check Groq provider
if (process.env.GROQ_API_KEY) {
  providers.push({ provider: 'groq', available: true });
} else {
  providers.push({ provider: 'groq', available: false, error: 'GROQ_API_KEY environment variable not set' });
}
```

**Step 8: Fix `getBestProvider`**

Remove the groq preference logic (lines 631–632):
```ts
if (available.some(p => p.provider === 'groq')) {
  return 'groq';
} else if (available.some(p => p.provider === 'google')) {
```
Change to:
```ts
if (available.some(p => p.provider === 'google')) {
```

**Step 9: Run build**

```bash
npm run build 2>&1 | grep -i error | head -20
```
Expected: errors now about `BigMindProvider` in the wizard — fix in Task 3.

---

### Task 3: Update `BigMindProcessWizard.tsx`

**Files:**
- Modify: `components/wizards/BigMindProcessWizard.tsx`

**Step 1: Fix provider state initialization**

Line 74 calls `getBestProvider()` — that still works, just now returns `'google'` or `'openrouter'`. No change needed there.

**Step 2: Remove the Groq UI references**

Find lines 705–706:
```tsx
{provider === 'groq' && <Zap size={12} />}
{provider === 'groq' ? 'Grok 4.1 Fast' : 'Standard Field'}
```
Replace with:
```tsx
{'Standard Field'}
```
(The `Zap` import may now be unused — check and remove if so.)

**Step 3: Run build — should pass cleanly**

```bash
npm run build
```
Expected: Clean build, 0 errors.

**Step 4: Commit**

```bash
git add services/bigMindService.ts services/apiClientFactory.ts vite.config.ts components/wizards/BigMindProcessWizard.tsx
git commit -m "fix: remove broken Groq integration and API key exposure

- Delete apiClientFactory.ts (was leaking GROQ_API_KEY in client bundle)
- Simplify BigMindProvider type to 'google' | 'openrouter'
- Remove generateGroqResponse and all getGroqClient() call sites
- Remove GROQ_API_KEY from vite.config.ts bundle defines
- Clean up BigMindProcessWizard Groq UI references"
```

---

### Task 4: Create vector migration (4096 dims)

**Files:**
- Create: `supabase/migrations/20260228_vector_4096.sql`

**Step 1: Write the migration file**

```sql
-- Migrate RAG embeddings from 1536 to 4096 dimensions
-- Required because embeddingService uses qwen3-embedding-8b (4096-dim output)
-- All existing embeddings are incompatible (were truncated) and must be re-embedded

-- Drop the old vector index first (can't alter column type with index present)
DROP INDEX IF EXISTS idx_embeddings_vector;

-- Alter the column to 4096 dimensions
ALTER TABLE user_document_embeddings
  ALTER COLUMN embedding TYPE vector(4096);

-- Update the column comment
COMMENT ON COLUMN user_document_embeddings.embedding IS 'Vector embedding (4096 dims from qwen/qwen3-embedding-8b)';

-- Recreate the IVFFlat index for 4096-dim cosine similarity
-- Note: lists=100 appropriate for up to ~100k vectors
CREATE INDEX IF NOT EXISTS idx_embeddings_vector
ON user_document_embeddings
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Drop and recreate the RPC search function with 4096-dim signature
DROP FUNCTION IF EXISTS search_document_chunks(vector(1536), float, int, text);

CREATE OR REPLACE FUNCTION search_document_chunks(
  query_embedding vector(4096),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 5,
  user_id_filter text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  user_id text,
  file_name text,
  file_path text,
  chunk_index int,
  content text,
  similarity float,
  created_at timestamptz
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ude.id,
    ude.user_id,
    ude.file_name,
    ude.file_path,
    ude.chunk_index,
    ude.content,
    1 - (ude.embedding <=> query_embedding) as similarity,
    ude.created_at
  FROM user_document_embeddings ude
  WHERE
    (user_id_filter IS NULL OR ude.user_id = user_id_filter)
    AND 1 - (ude.embedding <=> query_embedding) > match_threshold
  ORDER BY ude.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

COMMENT ON FUNCTION search_document_chunks IS 'Semantic search for document chunks using vector similarity (cosine distance, 4096 dims)';

GRANT EXECUTE ON FUNCTION search_document_chunks TO authenticated;
GRANT EXECUTE ON FUNCTION search_document_chunks TO anon;
```

**Step 2: Run this migration in Supabase**

Go to Supabase Dashboard → SQL Editor → paste and run the above SQL. Or use the Supabase CLI if configured:
```bash
supabase db push
```

**Note:** Any existing rows in `user_document_embeddings` have truncated 1536-dim embeddings and will give wrong search results. Clear them:
```sql
DELETE FROM user_document_embeddings;
```
Users will need to re-upload their documents to regenerate correct embeddings.

---

### Task 5: Remove truncation from `embeddingService.ts`

**Files:**
- Modify: `services/embeddingService.ts`

**Step 1: Remove the truncation block**

Find lines 74–78:
```ts
// Qwen generates 4096-dim vectors, truncate to 1536 for Supabase compatibility
if (embedding && embedding.length > 1536) {
  embedding = embedding.slice(0, 1536);
  console.log('[EmbeddingService] 📐 Truncated to 1536 dimensions for Supabase');
}
```
Delete these 5 lines entirely.

**Step 2: Update the JSDoc comment**

Find on line 38:
```ts
 * @returns Embedding vector (1536 dimensions)
```
Change to:
```ts
 * @returns Embedding vector (4096 dimensions)
```

**Step 3: Run build**

```bash
npm run build
```
Expected: Clean build.

**Step 4: Commit**

```bash
git add services/embeddingService.ts supabase/migrations/20260228_vector_4096.sql
git commit -m "fix: use full 4096-dim Qwen embeddings instead of truncating to 1536

- Remove slice(0, 1536) truncation from embeddingService.ts
- Add migration to alter user_document_embeddings column to vector(4096)
- Update search_document_chunks RPC signature to match
- Existing stored embeddings cleared (were invalid truncated vectors)"
```

---

## Verification

After both tasks are committed:

1. `npm run build` passes cleanly
2. No `GROQ_API_KEY` or `getGroqClient` references in non-doc source files:
   ```bash
   grep -r "GROQ_API_KEY\|getGroqClient\|apiClientFactory" services/ components/ --include="*.ts" --include="*.tsx"
   ```
   Expected: no results
3. Supabase migration applied successfully (check Dashboard → Table Editor → `user_document_embeddings` column type shows `vector(4096)`)
4. BigMindProcess wizard opens without console errors
