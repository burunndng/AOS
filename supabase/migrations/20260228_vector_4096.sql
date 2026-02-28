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
