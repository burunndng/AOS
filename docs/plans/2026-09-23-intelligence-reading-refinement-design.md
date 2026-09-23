# Intelligence Reading Refinement — Design

**Date:** 2026-09-23
**Status:** Approved in brainstorming 2026-09-23 — pending implementation
**Scope:** `services/intelligenceHub.ts`, `services/ai/wizardSchemas.ts`, `components/tabs/RecommendationsTab.tsx`, `components/tabs/MyInsightsTab.tsx`, `hooks/useAIServices.ts`, `hooks/useIntelligenceRefresh.ts`, new `hooks/useIntelligenceGuidance.ts`
**Builds on:** `docs/plans/2026-09-21-ai-intel-hub-refinement.md` (Phases 1–2 executed; Phase 3 scope absorbed here)

---

## Problem

The AI Intelligence Hub aggregates wizard insights into a "reading" (guidance). Three deficiencies:

1. **Reading quality (C):** output is generic — synthesis is unmoored from evidence, brevity caps force shallowness, parsing has no schema discipline.
2. **Reliability (D):** two parallel orchestrators (`useAIServices` manual vs `useIntelligenceRefresh` auto), no stale-while-revalidate, potential out-of-order writes.
3. **Interlinking:** insights and the reading never reference each other; evidence is prose-only.

User direction: more extensive analysis, presented so it reads effortlessly; terminology allowed where it earns its place; evidence chips scoped narrowly (not every citation).

## Current machinery (verified 2026-09-23)

- Wizards emit `IntegratedInsight` (id, detectedPattern, source tool, summary, next steps) → saved via `useWizardSessions` → `insightDatabaseService` (Supabase + local fallback).
- `getIntelligentGuidance(userId, context)` ingests `integratedInsights` + `wizardSessions`; worker analysis (`intelligenceHubAnalysis.pure.ts`: recurring themes / cross-practice connections / contradictions, 50-insight cap) plus one AI call (`DEEPSEEK_V41_FLASH`, temp 0.5, 3400 tokens) with a 130+ line prose prompt; JSON parsed by a three-stage regex salvage chain; cached 24h by context hash (Supabase) with incremental-update thresholds (1 new insight triggers, 5 forces full reanalysis); request dedup via `pendingRequests` map.
- Rendering: `RecommendationsTab.tsx` ("Analysis" nav entry; section skeleton: Synthesis Hero → Primary Focus → open question → cross-modal patterns → next wizard / practice changes / insight work → collapsible reasoning → cautions → pattern-based recs). `MyInsightsTab.tsx` lists raw insights with pending/addressed tracking.
- Auto-refresh: `useIntelligenceRefresh` (3s debounce, ref-based latest state, race fixed 2026-09-06).

## Design

### Phase 1 — Schema, parsing, prompt

**Zod schema** (`services/ai/wizardSchemas.ts`, house pattern): `intelligentGuidanceSchema` — typed fields, bounded lengths, `.optional()` for thin-data fields, concrete example values in every `.describe()`. New optional field `evidenceInsightIds: string[]` (backward compatible; insights already carry stable ids and are present in the prompt).

**Parsing flow:** strict JSON parse → Zod validate → one retry feeding Zod issues back to the model → existing markdown salvage demoted to emergency-only. Invalid generations logged with Zod issues. Downstream consumers read the validated object; `IntelligentGuidance` shape otherwise unchanged.

**Prompt rewrite** (same file, `buildSystemPrompt`/`buildUserPrompt`):

- Keep: confidence tiers, soundness rule, states↔stages discipline, invitational non-pathologizing tone.
- Depth mandate replaces brevity caps: synthesis stays headline-tight; `whatINoticed` grows to 4–6 observations, each citing wizard type + date + insight ID. No uncited claims. Terminology permitted when evidence-backed; banned as decoration.
- JSON sections ordered/renamed to mirror the rendered page (headline → core tension → what we noticed → how it connects → what to do → what to watch → open question).
- Anti-generic: every observation must fail the "could this be anyone's reading?" test; prompt includes one rejected generic example and one accepted cited example.
- Remove fake "reasoning: high" markdown block (not an API parameter). Model references stay canonical to `config/modelConfig.ts`.

### Phase 2 — Reading presentation (`RecommendationsTab`)

- **Evidence chips, scoped:** clickable chips (wizard · date → My Insights with `highlightInsightId`) only in "What we noticed". Synthesis headline: one subtle source line ("woven from N insights · M tools"). All other citations remain prose.
- **Uncited claims** render a subtle "uncited" marker instead of implying confidence.
- **Progressive disclosure:** headline + core tension always visible; "what we noticed" shows 3 inline + expander ("Show all N"); collapsible sections display content counts ("4 connections").
- **Scannability:** small-caps section labels (house style), generous vertical rhythm, `bold lead-in — sentence` observation format, terms bolded on first use per section; no tooltips/glossaries.
- **In-file cleanup (deferred Phase-3 scope from 2026-09-21 plan):** 12 Lucide icons → sacred-geometry via `.claude/lib/iconMap`; dead `AnimatedBorderBox` remnants removed; raw rgba → OKLCH module tokens.

### Phase 3 — Reliability

- **One orchestrator:** new `hooks/useIntelligenceGuidance.ts` owns guidance state; `refresh(mode)`: `'auto'` = existing 3s debounced context-change fire; `'manual'` = explicit loading. `useAIServices` guidance branch delegates and is deleted; `useIntelligenceRefresh` folds in (its race fix preserved).
- **Stale-while-revalidate:** old reading stays visible with quiet "updating…" pulse during regeneration; blank state only when no prior reading exists.
- **No out-of-order writes:** keep `pendingRequests` dedup; add AbortController so a newer refresh cancels the older in-flight call (last-started wins).
- **Worker:** no new machinery; manual QA of worker-forced-unavailable path folded into test plan (sync fallback must populate the reading).

## Testing

- `intelligentGuidanceSchema`: valid/optional-missing/invalid evidence-id cases; retry-then-salvage mocked path with log assertions.
- Prompt parity lock: golden test for hard invariants (evidence mandate, states≠stages, invitational tone).
- `useIntelligenceGuidance`: debounce collapse, manual bypass, stale-while-revalidate retention, abort semantics.
- Evidence UI: chip placement, click-through highlight, uncited marker.
- Worker-unavailable: sync fallback populates reading.
- Gates: `npm run build`, `type-check`, `lint:strict` on touched files (Lucide out of `RecommendationsTab`), vitest with only pre-existing failures remaining.

## Non-goals (YAGNI)

- Two-stage generation (worker dossier → synthesis) — deferred until evidence-cited single-call quality is assessed.
- Insight→session deep links beyond My Insights highlight.
- Reading UI framework/layout overhaul — same tab, better dressed.
- Nav-level "Analysis"/"My Insights" renaming (user confirmed current naming).

## Open items

- `highlightInsightId` transport uses existing tab-switch props (verify exact prop threading during implementation).
- Salvage-chain removal order: keep markdown salvage behind the retry until Zod path proves stable in production use.
