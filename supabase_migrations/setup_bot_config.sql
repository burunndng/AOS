-- ============================================================================
-- Bot Configuration Table with Admin-Only RLS
-- ============================================================================

-- Create bot_config table (single row, global config)
CREATE TABLE IF NOT EXISTS bot_config (
  id INTEGER PRIMARY KEY DEFAULT 1,
  posts_per_day INTEGER NOT NULL DEFAULT 5,
  active_persona_ids TEXT[] NOT NULL DEFAULT ARRAY['Mara', 'Theo', 'Rin', 'Sola'],
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id),

  CONSTRAINT id_is_one CHECK (id = 1) -- Enforce single row
);

-- Enable RLS
ALTER TABLE bot_config ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES: Admin-only read/write
-- ============================================================================

-- Policy 1: Admins can read
CREATE POLICY "Admins can read bot_config"
  ON bot_config FOR SELECT
  USING (
    auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Policy 2: Admins can update
CREATE POLICY "Admins can update bot_config"
  ON bot_config FOR UPDATE
  USING (
    auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  )
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Policy 3: Admins can insert (though should only be 1 row)
CREATE POLICY "Admins can insert bot_config"
  ON bot_config FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- ============================================================================
-- Initialize with default config
-- ============================================================================

INSERT INTO bot_config (id, posts_per_day, active_persona_ids)
VALUES (1, 5, ARRAY['Mara', 'Theo', 'Rin', 'Sola'])
ON CONFLICT (id) DO UPDATE SET
  updated_at = NOW();

-- ============================================================================
-- Grant permissions
-- ============================================================================

GRANT SELECT, UPDATE, INSERT ON bot_config TO authenticated;
GRANT SELECT ON bot_config TO anon;
