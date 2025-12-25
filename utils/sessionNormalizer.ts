import { BaseWizardSession } from '../types';

/**
 * Session Normalizer - Standardize session export across all wizards
 *
 * Problem: Different wizards have different field names for the same concepts
 * Solution: Normalize on export so sessions are comparable and compatible
 *
 * Usage:
 * const normalized = normalizeSession('3-2-1', session, mappings);
 */

interface FieldMapping {
  [key: string]: string; // Maps wizard-specific field -> normalized field
}

const COMMON_FIELD_MAPPINGS: Record<string, FieldMapping> = {
  // Shadow work sessions
  shadow: {
    trigger: 'primaryFocus',
    triggerDescription: 'focusDescription',
    dialogue: 'exploration',
    embodiment: 'somaticInsight',
    integration: 'integratedUnderstanding',
  },
  // Analysis sessions
  analysis: {
    synthesis: 'mainInsight',
    realityCheckRefinement: 'mainInsight',
    patternSummary: 'mainInsight',
  },
};

interface SessionMetadata {
  wizardType: string;
  completionDate: string;
  duration?: number; // in seconds
  stepCount: number;
  linkedInsightId?: string;
}

/**
 * Build a normalized session from wizard state
 * Ensures all sessions have compatible field structure
 */
export function buildNormalizedSession<T extends Record<string, any>>(
  wizardType: string,
  state: T,
  customMapping?: FieldMapping
): BaseWizardSession {
  const mapping = customMapping || COMMON_FIELD_MAPPINGS[wizardType] || {};

  // Warn if no mapping found for this wizard type
  if (!customMapping && !COMMON_FIELD_MAPPINGS[wizardType]) {
    console.warn(
      `[sessionNormalizer] No field mapping found for wizard type "${wizardType}". ` +
      `Fields will be exported as-is. Consider adding a mapping in COMMON_FIELD_MAPPINGS.`
    );
  }

  // Apply field mapping
  const normalized: Record<string, any> = {
    id: state.id || `${wizardType}-${Date.now()}`,
    wizardType,
    date: state.date || new Date().toISOString(),
  };

  // Copy all fields, applying mapping
  for (const [key, value] of Object.entries(state)) {
    const normalizedKey = mapping[key] || key;
    normalized[normalizedKey] = value;
  }

  return normalized as BaseWizardSession;
}

/**
 * Extract common metadata from any session
 */
export function extractSessionMetadata(session: BaseWizardSession): SessionMetadata {
  return {
    wizardType: session.wizardType,
    completionDate: session.date,
    stepCount: Object.keys(session).length,
    linkedInsightId: session.linkedInsightId,
  };
}

/**
 * Validate session has required fields
 */
export function validateSession(session: BaseWizardSession): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!session.id) errors.push('Session missing id');
  if (!session.wizardType) errors.push('Session missing wizardType');
  if (!session.date) errors.push('Session missing date');

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Convert session to exportable format
 */
export function serializeSession(session: BaseWizardSession): string {
  return JSON.stringify(session, null, 2);
}

/**
 * Parse serialized session
 */
export function deserializeSession(serialized: string): BaseWizardSession {
  return JSON.parse(serialized) as BaseWizardSession;
}

/**
 * Compare two sessions for differences
 * Useful for draft detection
 */
export function compareSessions(
  session1: BaseWizardSession,
  session2: BaseWizardSession
): {
  isDifferent: boolean;
  changedFields: string[];
} {
  const changedFields: string[] = [];

  // Get all unique keys
  const allKeys = new Set([...Object.keys(session1), ...Object.keys(session2)]);

  for (const key of allKeys) {
    const val1 = JSON.stringify((session1 as any)[key]);
    const val2 = JSON.stringify((session2 as any)[key]);

    if (val1 !== val2) {
      changedFields.push(key);
    }
  }

  return {
    isDifferent: changedFields.length > 0,
    changedFields,
  };
}

/**
 * Merge two sessions (useful for resuming drafts)
 * Later session takes precedence
 */
export function mergeSessions(
  baseSession: BaseWizardSession,
  updatedSession: BaseWizardSession
): BaseWizardSession {
  return {
    ...baseSession,
    ...updatedSession,
    // Ensure core fields aren't overwritten
    id: baseSession.id,
    wizardType: baseSession.wizardType,
    date: baseSession.date,
  };
}

/**
 * Sanitize session for storage/sharing
 * Removes sensitive data
 */
export function sanitizeSession(
  session: BaseWizardSession,
  fieldsToRemove: string[] = ['userId', 'ip', 'token']
): BaseWizardSession {
  const sanitized = { ...session };

  for (const field of fieldsToRemove) {
    delete (sanitized as any)[field];
  }

  return sanitized;
}

/**
 * Create a summary string of a session
 */
export function summarizeSession(session: BaseWizardSession): string {
  const metadata = extractSessionMetadata(session);
  const summary = `
${metadata.wizardType} session from ${new Date(metadata.completionDate).toLocaleDateString()}
${metadata.linkedInsightId ? `Linked to insight: ${metadata.linkedInsightId}` : ''}
Fields: ${metadata.stepCount}
  `.trim();

  return summary;
}
