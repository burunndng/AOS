# AI Fallback Chains — AOS

> See MEMORY.md for index. This file: model routing, Zod schemas, fallback rules.

## Primary AI Call Pattern

```typescript
callGrokThenAIJson(name, prompt, undefined, ZodSchema)
// 3rd arg = legacy (ignored), 4th = Zod schema
// Defined in: services/ai/aiCore.ts
```

## Model Chain

| Position | Model | Key |
|----------|-------|-----|
| Primary | Grok 4.1 Fast (x-ai/grok-beta or equivalent) | VITE_OPENROUTER_API_KEY |
| Fallback 1 | Qwen 3 30B (`qwen/qwen3-30b-a3b-instruct-2507`) | same |
| Static fallback | None — `callGrokThenAIJson` throws on Zod failure | — |

**Exception — BigMind chain:** Grok → Minimax M2.5 (`minimax/minimax-m2.5`) → Qwen / gpt-oss 120b nitro. Never Gemini.

## Zod Schema Location

All schemas in `services/ai/wizardSchemas.ts`. Import from there — do not redefine locally in wizards.

If a wizard has a local schema override, check for conflicts with `wizardSchemas.ts` before editing.

## JSON Prompt Rules (anti-patterns)

1. No type annotations in JSON templates: `0.0-1.0` → model returns literal string. Use concrete values: `0.65`.
2. No field-name hints in fallback objects: `"field": number` → returns `"number"`. Use `"field": 115`.
3. Optional fields: provide real example value + note OUTSIDE the JSON block.
4. Field names must exactly match Zod schema — mismatch = `ZodError` every call.
5. Use `p.id` not `p.name` for practice references.
6. End every JSON-expecting prompt with: `CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):`

## Insight Generation

```typescript
generateInsightFromSession({
  wizardType: 'Wizard Name', // must match InsightGenerationInput.wizardType union
  sessionId,
  sessionName,
  sessionReport,   // markdown text fed to AI
  sessionSummary,  // one-liner
  userId,
  availablePractices,
  dataContext: { totalSessions, sessionsInLastWeek, existingInsights }
})
```

Requires TWO registrations:
1. `WIZARD_INSIGHT_POLICY.interactive` in `constants.ts`
2. `wizardType` union in `InsightGenerationInput` in `insightGenerator.ts`

Missing either → runtime crash on completion.

## Streaming

`streamCoachResponse()` in `dbtService.ts` — 6th arg = `systemOverride` for mid-session persona switch (DBTCoach feature).
