# Intelligence Reading Refinement — Implementation Plan

**Date:** 2026-09-23
**Worktree:** `/var/home/ansimistrator/Documents/AOS/AOS LATEST/AOS-intel-reading-impl-01AAnWp3yV65Nc5JrnuEXbak`
**Branch:** `intel-reading-refinement` (based on `bb0bad13`, design-doc commit)
**Design doc:** `docs/plans/2026-09-23-intelligence-reading-refinement-design.md`
**Prior plan (context):** `docs/plans/2026-09-21-ai-intel-hub-refinement.md` (Phases 1–2 executed)

## Goal

Make the Analysis-tab reading feel like a bespoke analysis of the whole arc, not a
template: (A) rewrite the guidance prompt for depth + rewrite parsing to strict
Zod validation, (B) cite evidence via `evidenceInsightIds` that link back to
My Insights, and (C) consolidate the two refresh orchestrators into one hook.

## Architecture (3 layers)

1. **Contract layer** — `intelligenceGuidanceSchema` in `services/ai/wizardSchemas.ts`
   (house rule: all AI JSON validates against this file) + `evidenceInsightIds`
   on `IntelligentGuidance` in `types.ts`.
2. **Service layer** — `services/intelligenceHub.ts`: prompt rewrite, strict
   parse → normalize → one bounded retry → markdown salvage as emergency.
3. **Client layer** — new `hooks/useIntelligenceGuidance.ts` replaces both
   `useAIServices`'s guidance branch (manual) and `hooks/useIntelligenceRefresh.ts`
   (auto). Evidence chips + highlight navigation live in
   `components/tabs/RecommendationsTab.tsx`, `components/tabs/MyInsightsTab.tsx`,
   and `contexts/InsightsContext.tsx`.

## Tech stack

React 18 + Vite + TypeScript, Vitest (+ @testing-library/react), Zod, Supabase
AI proxy via `services/openRouterService.ts`. Model/temperature/token config stays
canonical in `services/intelligenceHub.ts` CONFIG (lines 54–62) pointing at
`config/modelConfig.ts` (`DEEPSEEK_V41_FLASH`).

## Global constraints (from CLAUDE.md)

- **Never Lucide in changed files** — sacred-geometry icons via `.claude/lib/iconMap`.
- **Build after every file edit:** edit → `npm run build` → fix before next edit.
- Gates before each commit: `npm run build`, `npm run type-check`; on touched
  files `npm run lint:strict` (zero warnings).
- Preserve ritual labels verbatim; no states↔stages conflation; no clinical
  claims; cautions invitational.
- No secrets/env values in code or tests; mock the AI at the service boundary.
- Behavior changes ship with tests (happy path + one error case).

## Task ordering rationale

Tasks 1–3 (contract + service) are testable without React. Task 4 (hook) is
testable in isolation. Task 5 consolidates wiring now that the hook exists.
Tasks 6–7 (UI) come last so prop shapes are final. Each task ends in a commit.

---

## Task 1: Zod schema + type contract

**Files:**
- Modify: `services/ai/wizardSchemas.ts` (append near end, new section header)
- Modify: `types.ts` — add `evidenceInsightIds?: string[]` to `IntelligentGuidance` (~line 2165)
- Create: `services/__tests__/intelligentGuidanceSchema.test.ts`

**Interfaces produced:**
- `intelligentGuidanceSchema` (Zod), `IntelligentGuidancePayload = z.infer<...>`
- `IntelligentGuidance.evidenceInsightIds?: string[]`

**Steps:**

- [ ] 1.1 Append to `services/ai/wizardSchemas.ts` (match installed Zod major — check `package.json`; the code below uses `z.record(z.any())` as in Zod 3; on Zod 4 use `z.record(z.string(), z.unknown())`):

```ts
// ============================================================================
// Intelligence Hub — Intelligent Guidance Schema
// Validates the single JSON object returned by services/intelligenceHub.ts.
// Lenient on optional sub-shapes (AI variance), strict on required ones.
// ============================================================================

export const guidancePracticeChangeSchema = z.object({
  practiceId: z.string().optional(),
  practiceName: z.string().optional(),
  reason: z.string().optional(),
  priority: z.string().optional(),
  startTiming: z.string().optional(),
  timeCommitment: z.string().optional(),
  integration: z.string().optional(),
  sequenceWeek: z.number().optional(),
  sequenceGuidance: z.string().optional(),
  expectedBenefits: z.string().optional(),
  integrationTips: z.string().optional(),
});

export const guidanceNextWizardSchema = z.object({
  type: z.string().optional(),
  name: z.string().optional(),
  reason: z.string().optional(),
  focus: z.string().optional(),
  priority: z.string().optional(),
  confidence: z.number().optional(),
  evidence: z.array(z.string()).optional(),
  timing: z.string().optional(),
});

export const guidanceStackBalanceSchema = z.object({
  body: z.union([z.string(), z.number()]).optional(),
  mind: z.union([z.string(), z.number()]).optional(),
  spirit: z.union([z.string(), z.number()]).optional(),
  shadow: z.union([z.string(), z.number()]).optional(),
});

export const guidanceRecommendationsSchema = z.object({
  nextWizard: guidanceNextWizardSchema.optional(),
  practiceChanges: z
    .object({
      add: z.array(guidancePracticeChangeSchema).optional(),
      remove: z.array(z.union([z.string(), z.record(z.any())])).optional(),
      modify: z.array(z.record(z.any())).optional(),
    })
    .optional(),
  insightWork: z
    .object({ pattern: z.string(), approachSuggestion: z.string() })
    .optional(),
  stackBalance: guidanceStackBalanceSchema.optional(),
  predictiveAlerts: z.array(z.unknown()).optional(),
});

export const guidanceReasoningSchema = z.object({
  whatINoticed: z
    .array(z.string())
    .describe('4-6 specific observations, each a complete sentence grounded in the data'),
  whyThisMatters: z
    .array(z.string())
    .optional()
    .describe('Kept for cached-response compatibility'),
  howItConnects: z
    .array(z.string())
    .describe('2-4 cross-practice or cross-module connections'),
});

export const intelligentGuidanceSchema = z.object({
  synthesis: z.string().min(1).describe('Short synthesis headline (max ~240 chars)'),
  primaryFocus: z.string().min(1).describe('The single growth edge to focus on'),
  recommendations: guidanceRecommendationsSchema,
  reasoning: guidanceReasoningSchema,
  cautions: z.array(z.string()),
  openQuestion: z.string().optional(),
  evidenceInsightIds: z
    .array(z.string())
    .optional()
    .describe('Insight IDs (from the "ID:" lines provided) that support the reading'),
});

export type IntelligentGuidancePayload = z.infer<typeof intelligentGuidanceSchema>;
```

- [ ] 1.2 In `types.ts`, add to `IntelligentGuidance` (after `openQuestion`/`rawMarkdown` fields):

```ts
  /** Insight IDs that ground this reading — rendered as evidence chips. */
  evidenceInsightIds?: string[];
```

- [ ] 1.3 Create `services/__tests__/intelligentGuidanceSchema.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { intelligentGuidanceSchema } from '../ai/wizardSchemas';

const validPayload = {
  synthesis: 'A steady widening of awareness across modules.',
  primaryFocus: 'Integration of shadow material into daily structure.',
  recommendations: {
    nextWizard: { type: 'shadow', name: 'Shadow Work', priority: 'high', confidence: 0.7, timing: 'this_week' },
    practiceChanges: {
      add: [{ practiceName: 'Morning Pages', reason: 'Ground the inquiry', priority: 'medium' }],
      remove: ['Unused breath practice'],
      modify: [{ practiceName: 'Meditation', suggestion: 'Shorten to 10 minutes' }],
    },
    stackBalance: { body: 40, mind: '30%', spirit: 20, shadow: 10 },
    predictiveAlerts: [],
  },
  reasoning: {
    whatINoticed: ['Observation one.', 'Observation two.'],
    howItConnects: ['Connection one.'],
  },
  cautions: ['Move gently.'],
  evidenceInsightIds: ['ins-1', 'ins-2'],
};

describe('intelligentGuidanceSchema', () => {
  it('accepts a full valid payload (numbers in stackBalance, optional fields present)', () => {
    expect(intelligentGuidanceSchema.safeParse(validPayload).success).toBe(true);
  });

  it('accepts a minimal payload (no nextWizard, no evidenceInsightIds, no whyThisMatters)', () => {
    const minimal = {
      synthesis: 'S.',
      primaryFocus: 'P.',
      recommendations: {},
      reasoning: { whatINoticed: ['A.'], howItConnects: [] },
      cautions: [],
    };
    expect(intelligentGuidanceSchema.safeParse(minimal).success).toBe(true);
  });

  it('rejects a payload missing required reasoning arrays (error case)', () => {
    const bad = { ...validPayload, reasoning: { whyThisMatters: [] } };
    const result = intelligentGuidanceSchema.safeParse(bad);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(i => i.path.join('.') === 'reasoning.whatINoticed')).toBe(true);
    }
  });
});
```

- [ ] 1.4 Run:

```bash
npx vitest run services/__tests__/intelligentGuidanceSchema.test.ts
npm run type-check
```

- [ ] 1.5 Commit: `feat(ai): add intelligentGuidanceSchema with evidenceInsightIds contract`

---

## Task 2: Strict parse → normalize → one retry → salvage

**Files:**
- Modify: `services/intelligenceHub.ts`
  - Replace `parseGuidanceResponse` (line 866) with the split below.
  - Modify `generateGuidance` (line 271) parse call site (currently `const parsed = parseGuidanceResponse(response.text);` at ~line 387).
- Create: `services/__tests__/intelligenceHub.parse.test.ts`

**Interfaces:**
- `export class GuidanceValidationError extends Error { issues: string[] }`
- `parseGuidanceResponse(text: string, knownInsightIds: Set<string>)` — throws `GuidanceValidationError` on bad JSON or schema failure; returns normalized guidance.
- `normalizeValidatedGuidance(parsed: IntelligentGuidancePayload, knownInsightIds: Set<string>): Omit<IntelligentGuidance, 'generatedAt'>`

**Steps:**

- [ ] 2.1 Add near the old parser location:

```ts
export class GuidanceValidationError extends Error {
  issues: string[];
  constructor(issues: string[]) {
    super(`Guidance validation failed: ${issues.join('; ')}`);
    this.name = 'GuidanceValidationError';
    this.issues = issues;
  }
}
```

- [ ] 2.2 Replace `parseGuidanceResponse` body (keep the function name so nothing else breaks):

```ts
function parseGuidanceResponse(
  text: string,
  knownInsightIds: Set<string>
): Omit<IntelligentGuidance, 'generatedAt'> {
  // Clean the response - remove markdown fences if present
  let cleanedText = text.trim();
  const jsonMatch = cleanedText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    cleanedText = jsonMatch[1].trim();
  }

  let raw: unknown;
  try {
    raw = JSON.parse(cleanedText);
  } catch {
    throw new GuidanceValidationError(['response was not valid JSON']);
  }

  const result = intelligentGuidanceSchema.safeParse(raw);
  if (!result.success) {
    throw new GuidanceValidationError(
      result.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
    );
  }

  return normalizeValidatedGuidance(result.data, knownInsightIds);
}
```

Note: the old parser's catch path called the markdown salvage helper — grep the
old body for `extract` (`extractFallbackGuidance` / `extractMarkdownGuidance`)
and keep that helper defined; it is now called only from `generateGuidance`
after the retry fails (step 2.4).

- [ ] 2.3 Add `normalizeValidatedGuidance` (port of the old normalization block, 885–985). `practiceMap`, `formatPercent`, `generateMarkdownFromJson`, and `StackBalance` already exist in this file:

```ts
function normalizeValidatedGuidance(
  parsed: IntelligentGuidancePayload,
  knownInsightIds: Set<string>
): Omit<IntelligentGuidance, 'generatedAt'> {
  const recommendations: IntelligentGuidance['recommendations'] = {
    ...(parsed.recommendations as IntelligentGuidance['recommendations']),
  };

  // Normalize practice changes
  const practiceChangesRaw = (recommendations.practiceChanges ?? {}) as {
    add?: any[]; remove?: any[]; modify?: any[];
  };
  const practiceChanges = {
    add: (Array.isArray(practiceChangesRaw.add) ? practiceChangesRaw.add : []).slice(0, 3).map((rec: any) => {
      const practice = practiceMap.get(rec.practiceId) || practiceMap.get(rec.practiceName);
      return {
        practice: practice || { id: rec.practiceId || 'unknown', name: rec.practiceName || 'Unknown Practice' },
        reason: rec.reason || 'Recommended for your development',
        priority: rec.priority || 'medium',
        startTiming: rec.startTiming || 'now',
        timeCommitment: rec.timeCommitment || '15 min/day',
        integration: rec.integration,
        sequenceWeek: rec.sequenceWeek || 1,
        sequenceGuidance: rec.sequenceGuidance || rec.startTiming || 'Start now to build momentum',
        expectedBenefits: rec.expectedBenefits || 'Supports your current growth edge',
        integrationTips: rec.integrationTips || 'Layer this with an existing practice for smoother adoption',
      };
    }),
    remove: (Array.isArray(practiceChangesRaw.remove) ? practiceChangesRaw.remove : []).map((entry: any) => {
      if (typeof entry === 'string') return entry;
      if (entry?.practiceName) return entry.practiceName;
      return 'Remove lowest-impact practice';
    }),
    modify: (Array.isArray(practiceChangesRaw.modify) ? practiceChangesRaw.modify : []).map((entry: any) => ({
      practiceId: entry?.practiceId || entry?.practice?.id || 'unknown',
      practiceName: entry?.practiceName || entry?.practice?.name || 'Practice',
      suggestion: entry?.suggestion || 'Adjust timing or intensity to better fit your current focus.',
    })),
  };
  recommendations.practiceChanges = practiceChanges;

  // Normalize stack balance values to percentage strings
  const formatPercent = (value: unknown): string => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed.endsWith('%')) return trimmed;
      if (trimmed.length === 0) return '0%';
      return `${trimmed}%`;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      const clamped = Math.max(0, Math.min(100, Math.round(value)));
      return `${clamped}%`;
    }
    return '0%';
  };
  const stackBalanceSource = (recommendations.stackBalance ?? {}) as Partial<StackBalance>;
  recommendations.stackBalance = {
    body: formatPercent(stackBalanceSource.body),
    mind: formatPercent(stackBalanceSource.mind),
    spirit: formatPercent(stackBalanceSource.spirit),
    shadow: formatPercent(stackBalanceSource.shadow),
  };

  if (!Array.isArray(recommendations.predictiveAlerts)) {
    recommendations.predictiveAlerts = [];
  }

  if (recommendations.nextWizard) {
    const wizard = recommendations.nextWizard;
    wizard.name = wizard.name || wizard.type || 'Recommended Wizard';
    wizard.reason = wizard.reason || 'This wizard aligns with your current growth edge.';
    wizard.focus = wizard.focus || 'Focus on the active pattern that keeps resurfacing.';
    wizard.priority = wizard.priority || 'medium';
    wizard.confidence = typeof wizard.confidence === 'number' ? wizard.confidence : 0.6;
    wizard.evidence = Array.isArray(wizard.evidence) ? wizard.evidence : [];
    wizard.timing = wizard.timing || 'this_week';
  }

  // Depth caps: whatINoticed up to 6, howItConnects up to 4, cautions up to 2
  const reasoning = {
    whatINoticed: (parsed.reasoning.whatINoticed ?? []).slice(0, 6),
    whyThisMatters: Array.isArray(parsed.reasoning.whyThisMatters) ? parsed.reasoning.whyThisMatters : [],
    howItConnects: (parsed.reasoning.howItConnects ?? []).slice(0, 4),
  };
  const cautions = (Array.isArray(parsed.cautions) ? parsed.cautions : []).slice(0, 2);
  const openQuestion = typeof parsed.openQuestion === 'string' ? parsed.openQuestion.trim() : undefined;

  // Evidence IDs: keep only IDs we actually provided (hallucination guard), deduped.
  const evidenceInsightIds = Array.from(
    new Set((parsed.evidenceInsightIds ?? []).filter((id) => knownInsightIds.has(id)))
  );

  const rawMarkdown = generateMarkdownFromJson(parsed);

  return {
    synthesis: parsed.synthesis,
    primaryFocus: parsed.primaryFocus,
    recommendations,
    reasoning,
    cautions,
    openQuestion,
    evidenceInsightIds,
    rawMarkdown,
  };
}
```

Remove the now-unused duplication: delete the old normalization block from
`parseGuidanceResponse` (the file previously had these lines inside it) and the
old `formatPercent` defined there. Verify no other caller references removed
locals.

- [ ] 2.4 In `generateGuidance`, replace the parse call (~line 387) with the retry flow:

```ts
    // Parse with strict validation; one bounded retry with clarification,
    // then markdown salvage as an emergency path only.
    const messages = buildMessagesWithSystem(systemPrompt, [
      { role: 'user', content: userPrompt },
    ]);

    const response = await generateOpenRouterResponse(
      messages,
      () => {},
      {
        model: CONFIG.AI_MODEL,
        maxTokens: CONFIG.AI_MAX_TOKENS,
        temperature: CONFIG.AI_TEMPERATURE,
        reasoning: { enabled: true },
      }
    );

    if (!response.success || !response.text) {
      throw new Error('Failed to generate guidance');
    }

    const knownInsightIds = new Set(context.integratedInsights.map((i) => i.id));

    let parsed: Omit<IntelligentGuidance, 'generatedAt'>;
    try {
      parsed = parseGuidanceResponse(response.text, knownInsightIds);
    } catch (validationError) {
      const issues =
        validationError instanceof GuidanceValidationError
          ? validationError.issues
          : [String(validationError)];
      console.warn('[IntelligenceHub] Guidance failed validation, retrying once:', issues);

      const retryResponse = await generateOpenRouterResponse(
        [
          ...messages,
          { role: 'assistant', content: response.text },
          {
            role: 'user',
            content:
              'Your previous response failed schema validation:\n' +
              issues.map((issue) => `- ${issue}`).join('\n') +
              '\nRespond again with ONLY the corrected JSON object. No markdown fences, no commentary.',
          },
        ],
        () => {},
        {
          model: CONFIG.AI_MODEL,
          maxTokens: CONFIG.AI_MAX_TOKENS,
          temperature: CONFIG.AI_TEMPERATURE,
          reasoning: { enabled: true },
        }
      );

      if (!retryResponse.success || !retryResponse.text) {
        throw validationError;
      }
      try {
        parsed = parseGuidanceResponse(retryResponse.text, knownInsightIds);
      } catch {
        // Emergency-only salvage: preserve the pre-refactor markdown fallback.
        parsed = extractMarkdownGuidance(retryResponse.text);
      }
    }
```

(Message-object typing: `buildMessagesWithSystem` returns an array accepted by
`generateOpenRouterResponse`; if TS complains about the spread type, cast the
two appended entries as the same message type the helper returns.)

- [ ] 2.5 Tests — `services/__tests__/intelligenceHub.parse.test.ts` (mock `./openRouterService`; import the real parser if not exported — export `parseGuidanceResponse` for testability):

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../openRouterService', () => ({
  generateOpenRouterResponse: vi.fn(),
  buildMessagesWithSystem: vi.fn((_s: string, m: unknown[]) => m),
}));

import { generateOpenRouterResponse } from '../openRouterService';
import { getIntelligentGuidance } from '../intelligenceHub';

const validJson = JSON.stringify({
  synthesis: 'Synthesis.', primaryFocus: 'Focus.',
  recommendations: {}, reasoning: { whatINoticed: ['A.', 'B.'], howItConnects: [] },
  cautions: [], evidenceInsightIds: ['ins-1', 'ins-x'],
});

const context = {
  integratedInsights: [{ id: 'ins-1', detectedPattern: 'P', mindToolType: 'shadow', summary: 's', dateCreated: new Date().toISOString() }],
  wizardSessions: [],
  currentPracticeStack: [], completionHistory: [],
} as any;

describe('generateGuidance validation flow', () => {
  beforeEach(() => vi.clearAllMocks());

  it('parses a valid first response and filters hallucinated evidence IDs', async () => {
    (generateOpenRouterResponse as any).mockResolvedValueOnce({ success: true, text: validJson });
    const guidance = await getIntelligentGuidance('user-1', context, undefined);
    expect(guidance.evidenceInsightIds).toEqual(['ins-1']);
    expect(guidance.reasoning.whatINoticed).toHaveLength(2);
    expect(generateOpenRouterResponse).toHaveBeenCalledTimes(1);
  });

  it('retries once on schema failure, then succeeds (error case)', async () => {
    (generateOpenRouterResponse as any)
      .mockResolvedValueOnce({ success: true, text: '{"synthesis": "only"}' })
      .mockResolvedValueOnce({ success: true, text: validJson });
    const guidance = await getIntelligentGuidance('user-2', context, undefined);
    expect(generateOpenRouterResponse).toHaveBeenCalledTimes(2);
    expect(guidance.synthesis).toBe('Synthesis.');
  });
});
```

Notes: `getIntelligentGuidance` may short-circuit on cache — call
`clearGuidanceCache(userId)` in `beforeEach`, and mock worker analysis
(`./intelligenceHubWorkerClient`) if it stalls under vitest; the sync fallback
path is acceptable. Match the existing `services/__tests__/intelligenceHub.test.ts`
mock patterns before writing new ones.

- [ ] 2.6 Run and commit:

```bash
npx vitest run services/__tests__/intelligenceHub.parse.test.ts
npx vitest run services/__tests__/intelligenceHub.test.ts   # existing suite must stay green
npm run build && npm run type-check
git add -A && git commit -m "feat(intel): strict Zod parsing with one-shot retry and emergency salvage"
```

---

## Task 3: Prompt rewrite (depth + evidence mandate)

**Files:**
- Modify: `services/intelligenceHub.ts` — `buildSystemPrompt` (~line 434–563) and the insights block inside `buildUserPrompt` (~line 631+).
- Create: `services/__tests__/intelligenceHub.prompt.test.ts`

**Steps:**

- [ ] 3.1 Replace the entire body of `buildSystemPrompt` with the text below. Keep the
signature `buildSystemPrompt(dataConfidence: number = 0.7)`. If the old prompt
contains any sentence claiming an internal reasoning-effort level (grep
`reasoning` inside the function), it is intentionally dropped — the
`reasoning: { enabled: true }` API option (lines ~378) stays untouched.

```ts
function buildSystemPrompt(dataConfidence: number = 0.7): string {
  const confidenceLabel =
    dataConfidence >= 0.75 ? 'high' : dataConfidence >= 0.45 ? 'moderate' : 'early';
  return `You are the Intelligence Hub of AuraOS — an integral-practice analysis engine reading one person's inner work across Shadow, Mind, Body, and Spirit.

Your job: study the practice data, session history, and insight archive below, then produce ONE JSON object that reveals what is genuinely unfolding in this person's development. The reading should feel like it was written by someone who studied their entire arc — specific, grounded, and unafraid of precision.

Data confidence: ${confidenceLabel} (${Math.round(dataConfidence * 100)}%). Calibrate language to it: with low confidence, speak in invitations and possibilities; with high confidence, state patterns directly.

HARD RULES
1. Output ONLY the JSON object. No markdown fences, no commentary before or after.
2. GROUND EVERY CLAIM. Each observation must trace to specific data below. When a claim rests on insights, cite their IDs and include those IDs in evidenceInsightIds. Never invent IDs, sessions, patterns, practices, or dates. Only use IDs that appear on the "ID:" lines below.
3. DEPTH MANDATE: write 4–6 entries in reasoning.whatINoticed. Each is a complete, specific sentence naming the pattern AND its source (tool, practice, or timeframe). No hedging filler ("might", "could suggest") when the data speaks plainly.
4. NO GENERIC SPIRITUALITY. If a sentence could be written for anyone, rewrite it or cut it.
5. Never present spiritual growth as clinical diagnosis, treatment, or guaranteed outcome.

DEPTH EXAMPLES
Rejected: "You are growing and learning about yourself." — generic, unfalsifiable.
Accepted: "Your last three Shadow sessions surfaced variants of the same withdrawal pattern: shrinking from conflict first, then re-engaging with more clarity a day later."

Rejected: "Your practice is balanced." — empty.
Accepted: "Body practice collapsed from four sessions to one this week while Mind practice doubled — the integration load moved inward just as somatically stored material surfaced."

JSON CONTRACT (exact keys)
{
  "synthesis": "One short paragraph (max ~240 chars) that names the single arc this reading sees.",
  "primaryFocus": "The one growth edge to work with now.",
  "recommendations": {
    "nextWizard": { "type": "shadow|mind|body|spirit", "name": "Wizard name", "reason": "Why now, tied to data", "focus": "What to look for in the session", "priority": "high|medium|low", "confidence": 0.0-1.0, "evidence": ["short evidence phrases"], "timing": "immediate|this_week|this_month" },
    "practiceChanges": {
      "add": [{ "practiceName": "...", "reason": "...", "priority": "high|medium|low", "startTiming": "...", "timeCommitment": "...", "sequenceGuidance": "...", "expectedBenefits": "...", "integrationTips": "..." }],
      "remove": ["practice name"],
      "modify": [{ "practiceName": "...", "suggestion": "..." }]
    },
    "insightWork": { "pattern": "Pattern to work with", "approachSuggestion": "How to work with it" },
    "stackBalance": { "body": "N%", "mind": "N%", "spirit": "N%", "shadow": "N%" }
  },
  "reasoning": {
    "whatINoticed": ["4–6 grounded observations"],
    "whyThisMatters": ["Why these observations matter for the arc"],
    "howItConnects": ["2–4 connections across practices, modules, or time"]
  },
  "cautions": ["max 2 — invitational, agency-preserving"],
  "openQuestion": "One genuine question back to the user (optional)",
  "evidenceInsightIds": ["IDs cited above — subset of the provided insight IDs only"]
}

Only include stackBalance percentages that sum to ~100. Keep every string tight; no filler.`;
}
```

- [ ] 3.2 In `buildUserPrompt`, prefix each insight line with its ID so citation is
possible. Locate the insights loop where `mindToolType` is interpolated and add
the ID prefix (exact insertion point verified at edit time):

```ts
  // before:
  //   `${i + 1}. [${insight.mindToolType}] ${insight.detectedPattern}`
  // after:
  //   `${i + 1}. ID: ${insight.id} | [${insight.mindToolType}] ${insight.detectedPattern}`
```

Also cap the insights block at the newest 50 (if not already capped) and keep
the existing sections (recurring themes, cross-practice connections,
contradictions, cross-modal patterns, completion data) unchanged.

- [ ] 3.3 Create `services/__tests__/intelligenceHub.prompt.test.ts` — export
`buildSystemPrompt` for testability and assert invariants (prompt parity golden test):

```ts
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
    expect(prompt).toContain('never present');
  });
});
```

- [ ] 3.4 Run and commit:

```bash
npx vitest run services/__tests__/intelligenceHub.prompt.test.ts
npm run build && npm run type-check
git add -A && git commit -m "feat(intel): depth-first prompt with evidence citation mandate"
```

---

## Task 4: `useIntelligenceGuidance` — single orchestrator hook

**Files:**
- Create: `hooks/useIntelligenceGuidance.ts`
- Create: `hooks/__tests__/useIntelligenceGuidance.test.tsx`

**Steps:**

- [ ] 4.1 Create the hook (ports the 2026-09-06 race fix from `useIntelligenceRefresh`
verbatim in spirit: stable debouncer + latest-state refs + effect on
`[insightCount, stackLength, userId]`; adds sequence-counter "last-started wins"
because `OpenRouterOptions` has no `AbortSignal` support):

```ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { createDebounce } from '../utils/debounce';
import { getIntelligentGuidance } from '../services/intelligenceHub';
import { aggregateUserContext } from '../utils/contextAggregator';
import { startMark, endMark } from '../utils/performanceMonitor';
import type * as coreTypes from '../types';
import type { IntelligentGuidance } from '../types';

export type GuidanceRefreshMode = 'auto' | 'manual';

/**
 * Owns the Intelligence Hub guidance lifecycle:
 *  - auto refresh: debounced 3s after insight-count / stack-length / user changes,
 *    silent (stale-while-revalidate: existing guidance stays visible);
 *  - manual refresh: explicit loading + error surface;
 *  - last-started wins: stale responses are dropped, never written (the service
 *    has no AbortSignal, so correctness comes from a request sequence counter).
 */
export function useIntelligenceGuidance(
  userId: string,
  userProfile: any,
  practiceStack: coreTypes.AllPractice[],
  practiceNotes: Record<string, string>,
  integratedInsights: coreTypes.IntegratedInsight[],
  completedToday: Record<string, boolean>
) {
  const [intelligentGuidance, setIntelligentGuidance] = useState<IntelligentGuidance | null>(null);
  const [isGuidanceLoading, setIsGuidanceLoading] = useState(false); // manual only
  const [isRefreshing, setIsRefreshing] = useState(false); // silent auto refresh
  const [guidanceError, setGuidanceError] = useState<string | null>(null);

  // Latest-state refs read by debounced/async closures.
  const latestRef = useRef({
    userId, userProfile, practiceStack, practiceNotes, integratedInsights, completedToday,
  });
  useEffect(() => {
    latestRef.current = {
      userId, userProfile, practiceStack, practiceNotes, integratedInsights, completedToday,
    };
  });

  const requestSeqRef = useRef(0);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const runRefresh = useCallback(async (mode: GuidanceRefreshMode) => {
    const seq = ++requestSeqRef.current;
    const { userId: uid, userProfile: profile, practiceStack: stack, practiceNotes: notes,
            integratedInsights: insights, completedToday: done } = latestRef.current;

    if (mode === 'manual') {
      setIsGuidanceLoading(true);
      setGuidanceError(null);
    } else {
      setIsRefreshing(true);
    }
    startMark('intelligence-refresh');
    try {
      const context = aggregateUserContext(stack, notes, insights, done);
      const guidance = await getIntelligentGuidance(uid, context, profile);
      if (!mountedRef.current || seq !== requestSeqRef.current) return; // stale
      setIntelligentGuidance(guidance);
      setGuidanceError(null);
    } catch (err) {
      if (!mountedRef.current || seq !== requestSeqRef.current) return; // stale
      if (mode === 'manual') {
        setGuidanceError(err instanceof Error ? err.message : 'Failed to generate intelligent guidance.');
      } else {
        console.warn('[useIntelligenceGuidance] Background refresh failed:', err);
      }
    } finally {
      if (mountedRef.current && seq === requestSeqRef.current) {
        if (mode === 'manual') setIsGuidanceLoading(false);
        else setIsRefreshing(false);
      }
      endMark('intelligence-refresh');
    }
  }, []);

  const refresh = useCallback(() => runRefresh('manual'), [runRefresh]);

  // Stable debounced auto-refresh — created once, never cancelled by recreation.
  const debouncedRef = useRef<ReturnType<typeof createDebounce> | null>(null);
  if (debouncedRef.current === null) {
    debouncedRef.current = createDebounce(() => {
      void runRefresh('auto');
    }, 3000);
  }
  useEffect(() => {
    return () => {
      debouncedRef.current?.cancel();
    };
  }, []);

  // Auto-fire after render when the dimensions that invalidate the cache change.
  const insightCount = integratedInsights.length;
  const stackLength = practiceStack.length;
  useEffect(() => {
    debouncedRef.current?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insightCount, stackLength, userId]);

  return {
    intelligentGuidance,
    isGuidanceLoading,
    isRefreshing,
    guidanceError,
    refresh,
  };
}
```

- [ ] 4.2 Tests — `hooks/__tests__/useIntelligenceGuidance.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';

vi.mock('../../services/intelligenceHub', () => ({
  getIntelligentGuidance: vi.fn(),
}));
vi.mock('../../utils/contextAggregator', () => ({
  aggregateUserContext: vi.fn(() => ({})),
}));

import { getIntelligentGuidance } from '../../services/intelligenceHub';
import { useIntelligenceGuidance } from '../useIntelligenceGuidance';

const baseArgs = (insights: any[] = []) =>
  ['user-1', {}, [], {}, insights, {}] as const;

describe('useIntelligenceGuidance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('auto-refreshes silently after the 3s debounce when insights change', async () => {
    (getIntelligentGuidance as any).mockResolvedValue({ synthesis: 'S' });
    const { rerender, result } = renderHook(
      ({ insights }) => useIntelligenceGuidance(...baseArgs(insights)),
      { initialProps: { insights: [] as any[] } }
    );
    rerender({ insights: [{ id: 'i1' }] });
    await act(async () => {
      vi.advanceTimersByTime(3000);
    });
    await waitFor(() => expect(result.current.intelligentGuidance).toEqual({ synthesis: 'S' }));
    expect(result.current.isGuidanceLoading).toBe(false); // silent refresh
  });

  it('manual refresh surfaces loading and applies the newest result (last-started wins)', async () => {
    let resolveFirst: (v: any) => void = () => {};
    (getIntelligentGuidance as any)
      .mockImplementationOnce(() => new Promise((r) => { resolveFirst = r; }))
      .mockResolvedValueOnce({ synthesis: 'NEW' });
    const { result } = renderHook(() => useIntelligenceGuidance(...baseArgs()));
    act(() => { void result.current.refresh(); });
    act(() => { void result.current.refresh(); });
    await act(async () => { resolveFirst({ synthesis: 'OLD' }); });
    await waitFor(() => expect(result.current.intelligentGuidance).toEqual({ synthesis: 'NEW' }));
  });

  it('manual refresh surfaces an error message (error case)', async () => {
    (getIntelligentGuidance as any).mockRejectedValue(new Error('proxy down'));
    const { result } = renderHook(() => useIntelligenceGuidance(...baseArgs()));
    await act(async () => { await result.current.refresh(); });
    expect(result.current.guidanceError).toBe('proxy down');
    expect(result.current.isGuidanceLoading).toBe(false);
  });
});
```

- [ ] 4.3 Run and commit:

```bash
npx vitest run hooks/__tests__/useIntelligenceGuidance.test.tsx
npm run build && npm run type-check
git add -A && git commit -m "feat(intel): single guidance orchestrator hook with stale-while-revalidate"
```

---

## Task 5: Consolidate wiring (delete the second orchestrator)

**Files:**
- Modify: `contexts/AIContext.tsx`, `hooks/useAIServices.ts`, `contexts/WizardContext.tsx`, `hooks/useWizardSessions.ts`, `components/TabRoutes.tsx`
- Delete: `hooks/useIntelligenceRefresh.ts`

**Steps:**

- [ ] 5.1 `contexts/AIContext.tsx`: compose the two hooks.

```tsx
import { useIntelligenceGuidance } from '../hooks/useIntelligenceGuidance';

  const aiServices = useAIServices(
    practiceStack, integratedInsights, corePractices, practiceNotes, completedToday, userProfile, userId
  );
  const guidance = useIntelligenceGuidance(
    userId, userProfile, practiceStack, practiceNotes, integratedInsights, completedToday
  );

  const value = { ...aiServices, ...guidance };
  return <AIContext.Provider value={value}>{children}</AIContext.Provider>;
```

Context type `ReturnType<typeof useAIServices>` must widen: declare an explicit
type `AIContextValue = ReturnType<typeof useAIServices> & ReturnType<typeof useIntelligenceGuidance>`.

- [ ] 5.2 `hooks/useAIServices.ts`: delete the guidance branch — state
(lines 30, 32, 34), `handleGenerateIntelligentGuidance` (116–156), and the
`intelligentGuidance`/`setIntelligentGuidance`/`isGuidanceLoading`/`guidanceError`/
`handleGenerateIntelligentGuidance` entries in the return (keep `clearGuidanceCache`).
Remove now-unused imports (`getIntelligentGuidance`; keep `clearGuidanceCache`).

- [ ] 5.3 `hooks/useWizardSessions.ts`: delete the `useIntelligenceRefresh` import
(line 15) and call (lines 33–44), and remove the `setIntelligentGuidance`
parameter from the signature. `contexts/WizardContext.tsx`: remove the matching
argument at the `useWizardSessions(` call (line 18) and any now-unused plumbing
(read the file; it is small).

- [ ] 5.4 Delete `hooks/useIntelligenceRefresh.ts` and fix any residual referents:

```bash
grep -rn "useIntelligenceRefresh\|setIntelligentGuidance" --include="*.ts" --include="*.tsx" .
# every hit must be either removed in this task or justified (e.g. a setter import elsewhere)
```

- [ ] 5.5 `components/TabRoutes.tsx` (~line 263): update RecommendationsTab props —
remove `onGenerateGuidance` / `onClearGuidanceCache`-flow if superseded, pass the
new hook values from context:

```tsx
<RecommendationsTab
  ...
  intelligentGuidance={intelligentGuidance}
  isGuidanceLoading={isGuidanceLoading}
  isRefreshing={isRefreshing}
  guidanceError={guidanceError}
  onRefreshGuidance={() => refresh()}
  ...
/>
```

`handleClearGuidanceCache(userId)` may remain sourced from `useAIContext()`'s
`clearGuidanceCache` service export — keep behavior identical. Update
`RecommendationsTabProps` accordingly and swap the manual "Generate" button
onClick to `onRefreshGuidance`.

- [ ] 5.6 Run (build catches every stale referent):

```bash
npm run build && npm run type-check
grep -rn "useIntelligenceRefresh" --include="*.ts" --include="*.tsx" . || echo "clean"
git add -A && git commit -m "refactor(intel): collapse duplicate guidance orchestrators into one hook"
```

---

## Task 6: Evidence chips + highlight navigation

**Files:**
- Modify: `contexts/InsightsContext.tsx` — highlight state
- Modify: `components/tabs/RecommendationsTab.tsx` — chips, source line
- Modify: `components/tabs/MyInsightsTab.tsx` — card anchor id + highlight ring + scroll
- Modify: `components/TabRoutes.tsx` — wire `highlightInsightId` + `onNavigateToInsight`
- Create: `tests/components/recommendationsEvidence.test.tsx` (match folder conventions)

**Steps:**

- [ ] 6.1 `InsightsContext.tsx` — add to the interface and provider:

```ts
  highlightInsightId: string | null;
  setHighlightInsightId: (id: string | null) => void;
```

```ts
  const [highlightInsightId, setHighlightInsightId] = useState<string | null>(null);
  // ...
  value={{
    integratedInsights,
    setIntegratedInsights,
    isLoading,
    syncWithDatabase,
    markInsightAsAddressed,
    markInsightAsAddressedByPractice,
    highlightInsightId,
    setHighlightInsightId,
  }}
```

- [ ] 6.2 `RecommendationsTab.tsx` — add prop `onNavigateToInsight?: (insightId: string) => void;`
to `RecommendationsTabProps`, then:

```tsx
  const evidenceInsights = useMemo(() => {
    const ids = intelligentGuidance?.evidenceInsightIds ?? [];
    return ids
      .map((id) => integratedInsights.find((insight) => insight.id === id))
      .filter((insight): insight is IntegratedInsight => Boolean(insight));
  }, [intelligentGuidance, integratedInsights]);
```

Place next to the existing `pendingInsights` memo. In the "What I Noticed"
section (render block currently at lines 569–581), append after the `</ul>`:

```tsx
{evidenceInsights.length > 0 ? (
  <div className="mt-3 flex flex-wrap items-center gap-1.5 pl-4">
    {evidenceInsights.map((insight) => (
      <button
        key={insight.id}
        type="button"
        onClick={() => onNavigateToInsight?.(insight.id)}
        title={insight.mindToolShortSummary}
        className="text-xs text-slate-400 border border-slate-700/60 hover:border-amber-500/40 hover:text-amber-300 rounded-full px-2.5 py-1 transition-colors"
      >
        {insight.detectedPattern}
      </button>
    ))}
  </div>
) : (
  intelligentGuidance.reasoning.whatINoticed.length > 0 && (
    <p className="mt-3 pl-4 text-xs italic text-slate-600">Sources not cited for this reading</p>
  )
)}
```

And under the synthesis headline — locate the element interpolating
`intelligentGuidance.synthesis` (grep `stripCitations(intelligentGuidance.synthesis)`),
insert directly after it:

```tsx
{evidenceInsights.length > 0 && (
  <p className="text-xs text-slate-600 mt-1">
    Drawn from {evidenceInsights.length} {evidenceInsights.length === 1 ? 'insight' : 'insights'}
  </p>
)}
```

- [ ] 6.3 `MyInsightsTab.tsx` — add optional prop `highlightInsightId?: string | null;`
and give each card a stable anchor + highlight ring:

```tsx
<div
  key={insight.id}
  id={`insight-${insight.id}`}
  className={`border-l-4 rounded-lg p-4 transition-all ${getPriorityColor(insight, index)} ${
    isAddressed ? 'opacity-60' : 'opacity-100'
  } ${highlightInsightId === insight.id ? 'ring-2 ring-amber-400/70' : ''}`}
>
```

Scroll effect (after the sorting memo):

```tsx
  useEffect(() => {
    if (!highlightInsightId) return;
    const el = document.getElementById(`insight-${highlightInsightId}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [highlightInsightId, sortedInsights.length]);
```

- [ ] 6.4 `TabRoutes.tsx` — wire both directions using `useInsightsContext()`:

```tsx
  const { highlightInsightId, setHighlightInsightId } = useInsightsContext();
  // MyInsightsTab:
  <MyInsightsTab ... highlightInsightId={highlightInsightId} />
  // RecommendationsTab:
  onNavigateToInsight={(id) => {
    setHighlightInsightId(id);
    setActiveTab('my-insights');
  }}
```

(Use the same `setActiveTab` the file already passes to RecommendationsTab.)

- [ ] 6.5 Test — `tests/components/recommendationsEvidence.test.tsx` (follow the
existing smoke-test setup in `tests/components/` for providers/mocks): render
`RecommendationsTab` with a guidance fixture carrying `evidenceInsightIds: ['i1']`
and one matching insight; assert the chip text renders, `click` calls
`onNavigateToInsight('i1')`, and the "Drawn from 1 insight" line exists. Second
case: empty `evidenceInsightIds` renders "Sources not cited for this reading".

- [ ] 6.6 Run and commit:

```bash
npx vitest run tests/components/recommendationsEvidence.test.tsx
npm run build && npm run type-check
git add -A && git commit -m "feat(intel): evidence chips link readings to My Insights"
```

---

## Task 7: Icon + token polish in touched files

**Files:**
- Modify: `components/tabs/RecommendationsTab.tsx` (Lucide imports — 12 icons)
- Possibly Modify: `components/tabs/MyInsightsTab.tsx` (it already imports `getIconComponent` from `.claude/lib/iconMap`; leave as-is unless lint flags it)

**Steps:**

- [ ] 7.1 List every Lucide import in `RecommendationsTab.tsx`; map each to a
sacred-geometry substitute via `docs/icon-mapping.md` and `.claude/lib/iconMap`
(`getIconComponent('Name')` or the direct icon component, matching MyInsightsTab's
pattern). No new Lucide may remain in the file.
- [ ] 7.2 Replace raw `rgba(...)`/legacy colors introduced or touched in this file
with the surrounding OKLCH token conventions (only where already present nearby;
do not restyle beyond the sweep).
- [ ] 7.3 Run:

```bash
npx eslint components/tabs/RecommendationsTab.tsx --max-warnings 0
npm run lint:strict
npm run build && npm run type-check
git add -A && git commit -m "chore(intel): sacred-geometry icon sweep in reading UI"
```

---

## Testing summary (gates per task; full suite at end)

| Layer | Test file | Covers |
|---|---|---|
| Schema | `services/__tests__/intelligentGuidanceSchema.test.ts` | shape accept/reject |
| Service | `services/__tests__/intelligenceHub.parse.test.ts` | valid parse, retry, evidence filter |
| Prompt | `services/__tests__/intelligenceHub.prompt.test.ts` | invariants (parity) |
| Hook | `hooks/__tests__/useIntelligenceGuidance.test.tsx` | debounce, last-started wins, error |
| UI | `tests/components/recommendationsEvidence.test.tsx` | chips + fallback |

Final gate (after Task 7):

```bash
npx vitest run            # compare against known 18 pre-existing failures
npm run build && npm run type-check && npm run lint:strict
```

Manual QA (worker-unavailable path — deferred item from 2026-09-21 plan):
temporarily block the worker module response and confirm guidance still renders
via sync fallback, with the reading UI intact.

## Non-goals (explicitly deferred)

- Two-stage guidance generation (analysis pass → prose pass).
- Nav/tab renaming (Analysis naming stays).
- Layout overhaul beyond the evidence chips + source line.
- Any change to `enhanceRecommendationsWithSequencing` / `validateConfidence` logic.

## Execution handoff

Work one task at a time, in order; commit per task on `intel-reading-refinement`.
Use `igris` for edits and run the gates after every file edit. If Zod major
version mismatches the `z.record` signature, adapt that line only. If the
existing `services/__tests__/intelligenceHub.test.ts` depends on the old parser
internals, update it to the new signature rather than weakening assertions.
