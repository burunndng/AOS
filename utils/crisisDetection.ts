/**
 * Crisis Detection Utility
 * Detects concerning language in user submissions
 */

export type CrisisLevel = 'none' | 'concern' | 'high';

// High-priority crisis keywords (immediate concern)
const HIGH_CRISIS_KEYWORDS = [
  'kill myself',
  'killing myself',
  'end my life',
  'ending my life',
  'suicide',
  'suicidal',
  'want to die',
  'better off dead',
  'no reason to live',
  'plan to die',
  'kill me',
  'don\'t want to be alive',
  'can\'t go on',
  'no point in living'
];

// Medium-concern keywords (elevated risk)
const CONCERN_KEYWORDS = [
  'hopeless',
  'worthless',
  'nobody cares',
  'no one cares',
  'hate myself',
  'hating myself',
  'want to disappear',
  'wish I was dead',
  'wish I were dead',
  'can\'t take it anymore',
  'unbearable',
  'overwhelming pain',
  'end it all',
  'give up',
  'no way out',
  'trapped',
  'nothing matters',
  'pointless',
  'better off without me',
  'burden to everyone',
  'self-harm',
  'hurt myself',
  'hurting myself',
  'cutting',
  'harm',
  'crisis',
  'emergency'
];

/**
 * Detect crisis level in user text
 */
export function detectCrisisLevel(text: string): CrisisLevel {
  if (!text || text.trim().length === 0) {
    return 'none';
  }

  const normalizedText = text.toLowerCase();

  // Check for high-priority crisis language
  for (const keyword of HIGH_CRISIS_KEYWORDS) {
    if (normalizedText.includes(keyword)) {
      return 'high';
    }
  }

  // Check for concern-level language
  for (const keyword of CONCERN_KEYWORDS) {
    if (normalizedText.includes(keyword)) {
      return 'concern';
    }
  }

  return 'none';
}

/**
 * Get crisis resources
 */
export const CRISIS_RESOURCES = {
  us: {
    name: '988 Suicide & Crisis Lifeline',
    phone: '988',
    text: 'Text "HELLO" to 741741',
    url: 'https://988lifeline.org/'
  },
  international: {
    name: 'Befrienders Worldwide',
    url: 'https://www.befrienders.org/',
    description: 'Find crisis support in your country'
  }
};
