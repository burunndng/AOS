/**
 * Schema Reflection Service
 * Handles LLM question generation and session persistence
 */

import { v4 as uuidv4 } from 'uuid';
import { callOpenRouterGrokPrimary, callOpenRouterQwenFallback } from './ai/aiCore';
import { supabase } from './supabaseClient';
import { Database, Json } from './database.types';
import { schemas } from '../components/wizards/SchemaReflectionWizard/schemaContent';

export interface SchemaResonance {
  schema_id: string;
  resonance_rating: 1 | 2 | 3 | 4 | 5;
}

export interface SchemaReflectionSession {
  id: string;
  explored_schemas: SchemaResonance[];
  primary_schema: string;
  reflection_prompts: string[];
  reflection_text: string;
  completed: boolean;
  created_at: string;
}

/**
 * Generate 3 reflection questions for a schema using LLM
 * Falls back gracefully to static questions if LLM fails
 */
export async function generateReflectionQuestions(
  schema_id: string,
  schema_name: string,
  schema_description: string
): Promise<string[]> {
  // Find the schema to get fallback questions
  const schema = schemas.find(s => s.schema_id === schema_id);
  const fallbackQuestions = schema?.fallback_questions || [
    'What resonates with you most about this pattern?',
    'When did you first notice this pattern in your life?',
    'What would change if this pattern wasn\'t there?'
  ];

  try {
    const prompt = `You are a compassionate therapist creating 3 reflection questions for someone exploring the "${schema_name}" emotional schema.

Schema Name: ${schema_name}
Schema Description: ${schema_description}

Generate exactly 3 thoughtful, open-ended reflection questions that:
1. Help someone explore this pattern in their own life
2. Are non-judgmental and warm in tone
3. Encourage deeper self-understanding
4. Are specific to this schema (not generic)

Format: Return ONLY the 3 questions, one per line, numbered 1-3. No introductions or explanations.

Example format:
1. When did you first notice yourself [specific pattern manifestation]?
2. How does this pattern show up in your most important relationships?
3. What would it feel like to [positive opposite of the pattern]?`;

    // Try Grok 4.1 first
    try {
      const response = await callOpenRouterGrokPrimary(prompt, 800);
      const questions = parseQuestions(response);
      if (questions.length === 3) {
        return questions;
      }
    } catch (grokError) {
      console.warn('[schemaReflectionService] Grok generation failed, trying Qwen fallback:', grokError);
    }

    // Try Qwen fallback
    try {
      const response = await callOpenRouterQwenFallback(prompt, 800);
      const questions = parseQuestions(response);
      if (questions.length === 3) {
        return questions;
      }
    } catch (qwenError) {
      console.warn('[schemaReflectionService] Qwen generation also failed:', qwenError);
    }

    // If both fail, return fallback questions
    console.warn('[schemaReflectionService] Both LLM models failed, returning fallback questions');
    return fallbackQuestions;

  } catch (error) {
    console.error('[schemaReflectionService] Unexpected error generating questions:', error);
    return fallbackQuestions;
  }
}

/**
 * Parse LLM response into array of questions
 * Handles numbered lists and newline-separated questions
 */
function parseQuestions(response: string): string[] {
  if (!response || typeof response !== 'string') {
    return [];
  }

  return response
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => {
      // Remove numbering (e.g., "1. ", "1) ")
      return line.replace(/^[\d]+[\.\)]\s*/, '').trim();
    })
    .filter(line => line.length > 10) // Filter out very short lines
    .slice(0, 3); // Take first 3 valid questions
}

/**
 * Save a schema reflection session to integrated_insights table
 * Handles both authenticated and anonymous users
 */
export async function saveSchemaReflectionSession(
  session: SchemaReflectionSession,
  userId: string
): Promise<boolean> {
  try {
    // Get the current user's auth_user_id if authenticated
    const { data: { user } } = await supabase.auth.getUser();
    const auth_user_id = user?.id || null;

    // Build the insight record
    const insight: Database['public']['Tables']['integrated_insights']['Insert'] = {
      id: session.id,
      user_id: userId,
      auth_user_id,
      mind_tool_type: 'schema_reflection',
      mind_tool_session_id: session.id,
      mind_tool_name: 'Schema Reflection Wizard',
      mind_tool_report: buildSchemaReport(session),
      mind_tool_short_summary: buildSchemaSummary(session),
      detected_pattern: session.primary_schema,
      suggested_shadow_work: null,
      suggested_next_steps: buildNextSteps(session),
      date_created: session.created_at,
      status: 'pending',
      shadow_work_sessions_addressed: null,
      related_practice_sessions: null,
      practice_outcome: null,
      pattern_evolution_notes: session.reflection_text,
      lineage_id: null,
      generated_by: 'schema_reflection_wizard',
      confidence_score: 0.85,
      updated_at: new Date().toISOString()
    };

    // Note: Supabase type generation sometimes doesn't match the actual API
    // This is a known issue with Supabase-js types. The insight object is properly typed above.
    const { error } = await supabase
      .from('integrated_insights')
      .upsert(insight as any, { onConflict: 'id' });

    if (error) {
      console.error('[schemaReflectionService] Error saving session:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('[schemaReflectionService] Unexpected error saving session:', err);
    return false;
  }
}

/**
 * Build the full schema report (mind_tool_report field)
 */
function buildSchemaReport(session: SchemaReflectionSession): string {
  const schema = schemas.find(s => s.schema_id === session.primary_schema);
  if (!schema) {
    return 'Schema reflection completed.';
  }

  const explored = session.explored_schemas
    .map(e => {
      const s = schemas.find(x => x.schema_id === e.schema_id);
      return `- ${s?.plain_name || e.schema_id}: ${e.resonance_rating}/5`;
    })
    .join('\n');

  return `## Schema Reflection Report

**Primary Schema Explored:** ${schema.plain_name}

**All Schemas Explored:**
${explored}

**Reflection Prompts:**
${session.reflection_prompts.map((q, i) => `${i + 1}. ${q}`).join('\n')}

**Your Reflection:**
${session.reflection_text || '(No reflection provided)'}

---

**About ${schema.plain_name}:**
${schema.full_description}

**Common Origins:**
${schema.common_origins}

**Next Steps:**
Consider exploring this pattern with a therapist or through continued self-reflection. Many schemas soften with awareness and compassionate attention.`;
}

/**
 * Build the short summary (mind_tool_short_summary field)
 */
function buildSchemaSummary(session: SchemaReflectionSession): string {
  const schema = schemas.find(s => s.schema_id === session.primary_schema);
  const primaryRating = session.explored_schemas.find(e => e.schema_id === session.primary_schema)?.resonance_rating || 0;

  return `Explored ${session.explored_schemas.length} schemas. Primary pattern: ${schema?.plain_name || 'Unknown'} (${primaryRating}/5). Reflection: ${
    session.reflection_text.slice(0, 100)
  }${session.reflection_text.length > 100 ? '...' : ''}`;
}

/**
 * Build suggested next steps based on the session
 */
function buildNextSteps(session: SchemaReflectionSession): Json {
  const schema = schemas.find(s => s.schema_id === session.primary_schema);

  return {
    steps: [
      {
        title: 'Deepen Your Understanding',
        description: `Spend time this week noticing when the "${schema?.plain_name}" pattern shows up. What triggers it? What do you do?`
      },
      {
        title: 'Explore Origins',
        description: `Reflect on where this pattern might have developed. What did you learn about this need or fear in childhood?`
      },
      {
        title: 'Consider Professional Support',
        description: 'Schema Therapy is a structured approach that can help heal these patterns. A trained therapist can accelerate this work.'
      },
      {
        title: 'Practice Self-Compassion',
        description: `Remember: this schema developed as a way to protect you. It was adaptive once. You can appreciate its function while choosing new responses.`
      }
    ]
  };
}

/**
 * Create a new empty schema reflection session
 */
export function createNewSession(): SchemaReflectionSession {
  return {
    id: uuidv4(),
    explored_schemas: [],
    primary_schema: '',
    reflection_prompts: [],
    reflection_text: '',
    completed: false,
    created_at: new Date().toISOString()
  };
}

/**
 * Calculate primary schema from resonance ratings
 * Returns the highest-rated schema (first one if tied)
 */
export function calculatePrimarySchema(explored: SchemaResonance[]): string {
  if (explored.length === 0) {
    return '';
  }

  return explored.reduce((prev, current) =>
    current.resonance_rating > prev.resonance_rating ? current : prev
  ).schema_id;
}
