/**
 * Intelligence Hub — Prompt Contract Tests
 * Verifies the system prompt mandates grounded, cited, deep output,
 * carries no fake effort meta, and avoids clinical framing.
 */

import { describe, it, expect } from 'vitest';
import { buildSystemPrompt } from '../intelligenceHub';

describe('buildSystemPrompt', () => {
  const prompt = buildSystemPrompt(0.8);

  it('demands grounded, cited, deep output', () => {
    expect(prompt).toContain('evidenceInsightIds');
    expect(prompt).toContain('4–6');
    expect(prompt).toContain('ID:');
    expect(prompt).toContain('NO GENERIC SPIRITUALITY');
  });

  it('carries no fake effort meta and no clinical framing', () => {
    expect(prompt).not.toMatch(/reasoning:\s*high/i);
    expect(prompt).not.toMatch(/wellness/i);
    expect(prompt).toContain('Never present');
  });

  it('calibrates language to data confidence', () => {
    const low = buildSystemPrompt(0.3);
    const high = buildSystemPrompt(0.9);
    expect(low).toContain('early (30%)');
    expect(high).toContain('high (90%)');
  });
});
