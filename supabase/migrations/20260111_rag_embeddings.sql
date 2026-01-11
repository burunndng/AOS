-- RAG (Retrieval-Augmented Generation) Embeddings Table
-- Stores vector embeddings for user-uploaded documents
-- Enables semantic search for AI Coach knowledge base

-- Enable pgvector extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS vector;

-- User Document Embeddings Table
CREATE TABLE IF NOT EXISTS user_document_embeddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536), -- OpenAI text-embedding-3-small: 1536 dimensions
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_embeddings_user_id ON user_document_embeddings(user_id);
CREATE INDEX IF NOT EXISTS idx_embeddings_file_name ON user_document_embeddings(file_name);
CREATE INDEX IF NOT EXISTS idx_embeddings_created_at ON user_document_embeddings(created_at DESC);

-- Vector index for similarity search (IVFFlat algorithm)
-- lists=100 is good for ~10k-100k vectors, adjust based on dataset size
CREATE INDEX IF NOT EXISTS idx_embeddings_vector
ON user_document_embeddings
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Comments
COMMENT ON TABLE user_document_embeddings IS 'Stores vector embeddings for RAG (user-uploaded documents for AI Coach)';
COMMENT ON COLUMN user_document_embeddings.embedding IS 'Vector embedding (1536 dims from OpenAI text-embedding-3-small)';
COMMENT ON COLUMN user_document_embeddings.chunk_index IS 'Index of chunk within the document (0-based)';
COMMENT ON COLUMN user_document_embeddings.metadata IS 'Additional metadata: uploadedAt, chunkSize, etc.';

-- Row Level Security (RLS)
ALTER TABLE user_document_embeddings ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view their own embeddings
CREATE POLICY "Users can view their own embeddings"
  ON user_document_embeddings FOR SELECT
  USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- Policy: Users can insert their own embeddings
CREATE POLICY "Users can insert their own embeddings"
  ON user_document_embeddings FOR INSERT
  WITH CHECK (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- Policy: Users can delete their own embeddings
CREATE POLICY "Users can delete their own embeddings"
  ON user_document_embeddings FOR DELETE
  USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- Grant permissions
GRANT SELECT, INSERT, DELETE ON user_document_embeddings TO authenticated;
GRANT SELECT, INSERT, DELETE ON user_document_embeddings TO anon; -- Remove in production

-- ============================================================================
-- RPC Function: Vector Similarity Search
-- ============================================================================
-- Searches for similar document chunks using cosine similarity

CREATE OR REPLACE FUNCTION search_document_chunks(
  query_embedding vector(1536),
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

COMMENT ON FUNCTION search_document_chunks IS 'Semantic search for document chunks using vector similarity (cosine distance)';

-- Grant execute permission
GRANT EXECUTE ON FUNCTION search_document_chunks TO authenticated;
GRANT EXECUTE ON FUNCTION search_document_chunks TO anon; -- Remove in production

-- ============================================================================
-- Storage Bucket Configuration (Run this in Supabase Dashboard)
-- ============================================================================
-- This is for reference - you may have already created the bucket

/*
-- Create bucket for user knowledge base (if not exists)
INSERT INTO storage.buckets (id, name, public)
VALUES ('user-knowledge-base', 'user-knowledge-base', false)
ON CONFLICT (id) DO NOTHING;

-- RLS Policy: Users can upload their own files
CREATE POLICY "Users can upload their own files"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'user-knowledge-base' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- RLS Policy: Users can read their own files
CREATE POLICY "Users can read their own files"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'user-knowledge-base' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- RLS Policy: Users can delete their own files
CREATE POLICY "Users can delete their own files"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'user-knowledge-base' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
*/
