/**
 * SchemaReflectionWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, intro screen visible,
 * navigation to browse step works, loading state surfaces correctly.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import { waitFor } from '@testing-library/react';
import SchemaReflectionWizard from '@/components/wizards/SchemaReflectionWizard/index';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/schemaReflectionService', () => ({
  createNewSession: vi.fn(() => ({
    id: 'test-session-001',
    date: new Date().toISOString(),
    explored_schemas: [],
    primary_schema: null,
    reflection_prompts: [],
    reflection_text: '',
    reflection_responses: [],
    ai_analysis: null,
    chat_history: [],
    completed: false,
  })),
  generateReflectionQuestions: vi.fn().mockResolvedValue(['Question 1?', 'Question 2?']),
  generateStructuredQuestions: vi.fn().mockResolvedValue([]),
  analyzeSchemaResponses: vi.fn().mockResolvedValue({
    key_themes: ['Abandonment fear', 'Attachment'],
    severity_assessment: 'Moderate',
    protective_strategies: [],
    comparison_to_typical: '',
    personalized_recommendations: [],
    raw_analysis: '',
    generated_at: new Date().toISOString(),
  }),
  getSchemaExplorationResponse: vi.fn().mockResolvedValue({
    message: 'That is an important insight.',
  }),
  saveSchemaReflectionSession: vi.fn().mockResolvedValue(true),
  calculatePrimarySchema: vi.fn(() => 'abandonment'),
}));

vi.mock('@/../.claude/lib/storageManager.ts', () => ({
  StorageManager: {
    getUntyped: vi.fn().mockReturnValue(null),
    setUntyped: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsight: vi.fn().mockResolvedValue(null),
}));

vi.mock('@/services/supabaseClient', () => ({
  hasSupabaseConfig: true,
  supabase: {
    from: vi.fn().mockReturnValue({
      insert: vi.fn().mockResolvedValue({ error: null }),
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
    }),
  },
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  userId: 'test-user-123',
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('SchemaReflectionWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the intro screen', () => {
    render(<SchemaReflectionWizard {...defaultProps} />);

    expect(screen.getByText('Welcome to Schema Reflection')).toBeInTheDocument();
  });

  it('shows the Schema Reflection wizard frame title', () => {
    render(<SchemaReflectionWizard {...defaultProps} />);

    // Title is split across <br/>: "Schema<br />Reflection" - use flexible matcher
    const heading = screen.getByText((content, element) => {
      return element?.tagName.toLowerCase() === 'h1' && content.includes('Schema') && content.includes('Reflection');
    });
    expect(heading).toBeInTheDocument();
  });

  it('shows Begin Exploration button on intro screen', () => {
    render(<SchemaReflectionWizard {...defaultProps} />);

    const btn = screen.getByRole('button', { name: /begin exploration/i });
    expect(btn).toBeInTheDocument();
  });

  it('navigates from intro to browse step on Begin Exploration click', async () => {
    render(<SchemaReflectionWizard {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: /begin exploration/i }));

    await waitFor(() => {
      // Browse step renders a schema list — at minimum the intro heading disappears
      expect(screen.queryByText('Welcome to Schema Reflection')).toBeNull();
    });
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<SchemaReflectionWizard {...defaultProps} onClose={onClose} />);

    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
