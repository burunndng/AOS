-- ILP Documentation Public Knowledge Base
-- Stores ILP framework documentation for AI Coach RAG
-- Public access: no authentication required

-- Create documents table (ILP public knowledge base)
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content TEXT NOT NULL,
  metadata JSONB,
  embedding vector(1536), -- Qwen3-embedding-8b output dimension
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_documents_created_at
  ON documents(created_at DESC);

-- Note: Vector index (ivfflat) requires significant memory (~61MB)
-- Will be created later when table has data via:
-- CREATE INDEX idx_documents_embedding ON documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
-- For now, PostgreSQL will use sequential scan which is acceptable for RAG queries

-- Row Level Security: Public read access (no write from browser)
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read ILP documents (no authentication needed)
CREATE POLICY "ILP documents are public read-only"
  ON documents FOR SELECT
  USING (true); -- Public read access

-- Only service role can insert/update/delete (via upload script with service key)
-- This is handled by the upload script using SUPABASE_SERVICE_KEY

-- Grant permissions
GRANT SELECT ON documents TO authenticated;
GRANT SELECT ON documents TO anon; -- Public read access

-- ============================================================================
-- RPC Function: Search ILP Documents
-- ============================================================================
-- Searches public ILP documentation using vector similarity
-- Callable by both authenticated and unauthenticated users

CREATE OR REPLACE FUNCTION match_documents(
  query_embedding vector(1536),
  match_count int DEFAULT 5,
  match_threshold float DEFAULT 0.6
)
RETURNS TABLE (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT
    d.id,
    d.content,
    d.metadata,
    1 - (d.embedding <=> query_embedding) as similarity
  FROM documents d
  WHERE
    d.embedding IS NOT NULL
    AND 1 - (d.embedding <=> query_embedding) > match_threshold
  ORDER BY d.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Grant execute permission to everyone (public + authenticated)
GRANT EXECUTE ON FUNCTION match_documents TO authenticated;
GRANT EXECUTE ON FUNCTION match_documents TO anon;

-- Comments
COMMENT ON TABLE documents IS 'Public ILP documentation knowledge base for AI Coach RAG (Retrieval-Augmented Generation)';
COMMENT ON COLUMN documents.embedding IS 'Vector embedding (1536 dims from Qwen3-embedding-8b)';
COMMENT ON COLUMN documents.metadata IS 'Document metadata: source, section, etc.';
COMMENT ON FUNCTION match_documents IS 'Search ILP documentation using semantic vector similarity - public access for AI Coach';
