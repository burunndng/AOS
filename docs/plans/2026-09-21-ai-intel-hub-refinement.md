# AI Intel Hub Refinement Plan

**Date:** 2026-09-21
**Branch:** `autopilot-ui-ux-audit-2026-09-21`
**Scope:** `components/tabs/{InsightsHubTab,RecommendationsTab,MyInsightsTab}`, `services/intelligenceHub.ts`, `services/intelligenceHubWorkerClient.ts`, `src/workers/intelligenceHubWorker.ts`, orphaned observability cluster
**Status:** Approved 2026-09-21 — execute Phases 1–2; Phases 3–4 deferred by decision.

---

## Context

A read-only audit of the AI Intel Hub produced the findings below. The live surface is:

- `components/tabs/InsightsHubTab.tsx` (104 lines) — hub landing, routed at `components/TabRoutes.tsx:259`
- `components/tabs/MyInsightsTab.tsx` (225 lines) — routed `TabRoutes.tsx:261`
- `components/tabs/RecommendationsTab.tsx` (885 lines) — routed `TabRoutes.tsx:263`
- `services/intelligenceHub.ts` (1444 lines) — guidance orchestration, caching, salvage chain
- `src/workers/intelligenceHubWorker.ts` (258 lines) + `services/intelligenceHubWorkerClient.ts` (230 lines)
- `hooks/useAIServices.ts` (manual guidance) + `hooks/useIntelligenceRefresh.ts` (auto-debounced refresh)

### Findings

| # | Severity | Finding |
|---|----------|---------|
| 1 | P0 | `IntelligenceHubDisplay.tsx` (705 lines) has zero importers; it is the only renderer of `AiSystemStatus`; `ResilienceMonitor` has no renderer — the whole telemetry UI chain never reaches the app |
| 2 | P0 | `intelligenceHubWorkerClient.analyzeInsights` returns empty arrays when the worker is unavailable, while its comment claims a sync fallback exists. Guidance silently loses recurring themes / connections / contradictions (cross-modal analysis does have a real fallback at `services/intelligenceHub.ts:321` by contrast) |
| 3 | P0 | `worker.onerror` sets `worker = null` permanently (`intelligenceHubWorkerClient.ts:55`) — one transient failure disables the worker for the session, no bounded re-init |
| 4 | P1 | `RecommendationsTab.tsx:5` imports 12 `lucide-react` icons (project rule: never use Lucide; 155 files repo-wide still do — systemic, tracked separately) |
| 5 | P1 | `InsightsHubTab.tsx:14-38` uses raw rgba accent/border/glow literals instead of OKLCH module tokens; header badge hardcodes purple at line 46 |
| 6 | P1 | `RecommendationsTab` `AnimatedBorderBox` (lines 36-52) computes a `hue` motion value that is never applied — dead animation; rendered border is static `border-white/10` |
| 7 | P1 | `InsightsHubTab.insightItems[].iconColor` declared three times (lines 17/27/37), never read |
| 8 | P2 | Two parallel guidance orchestrators: `useAIServices` (manual) vs `useIntelligenceRefresh` (auto) — consolidation deferred |
| 9 | P2 | Dead exports: `analyzeAndSuggestSubstitutions` (`services/intelligenceHub.ts:1401`), `__intelligenceHubTestUtils` (:1440) |
| 10 | P2 | `src/components/learning/SensemakingLabLegacy.tsx:197` hardcodes `'sensemaking-lab-user'` as userId |
| 11 | P2 | Stale comments: `services/intelligenceHub.ts:858` says "from Grok" (model is the configured AI model, currently DeepSeek); `:198` says "Fewer than 3 new insights" while the real threshold is `CONFIG.INCREMENTAL_UPDATE_THRESHOLD` |
| 12 | P3 | `.env.local` absent (only `.env.example`) — the pre-push "model refs match proxy whitelist" check cannot be verified locally |

Additional verified facts used by this plan:

- The glitch-token system's *validator* is live (`promptSafetyValidator.validatePromptSafety` via `services/openRouterService.ts` and `services/coachChatService.ts`) and logs encounters itself: `validatePromptSafety` calls `logGlitchEncounter` (validator l.55; implementation l.117, self-contained — uses only `StorageManager`) whenever detections exist or strict mode is on — so encounters ARE still written to storage today. What is orphaned is only the *display* layer (`hooks/useGlitchTokenWarning.tsx`, `AnomaliesLog`) — encounters are logged but never surfaced. `FlabbergasterPortal` itself is live via `components/ModalRoutes.tsx:56`.
- No test file references any of the seven orphaned files, nor the two dead exports.
- `services/crossModalAnalyzer.pure.ts` is the established precedent for worker/main-thread-safe pure modules.
- `.claude/lib/iconMap.ts` provides `getIconComponent` plus legacy name aliases (`RefreshCw`, `Zap`, `Target`, …) for the eventual Lucide migration.

## Decisions (user-approved 2026-09-21)

1. **Store this plan, then execute Phases 1–2 only.** Phases 3–4 remain deferred until explicitly requested.
2. **Observability cluster: delete.** All seven orphaned files are removed; `promptSafetyValidator.ts` is kept (live consumers).
3. **Hub accent (Phase 3): single `--module-accent` via `data-module="spirit"`** — golden-bronze, harmonizing with the hub's existing sacred icons.
4. **Phase 4: deferred.** Recorded below for future execution.

---

## Phase 1 — Correctness (P0)

### 1.1 Shared pure analysis module

Create `services/intelligenceHubAnalysis.pure.ts`, mirroring the `crossModalAnalyzer.pure.ts` contract (no network, no storage; safe in a Web Worker and on the main thread):

- Move from `src/workers/intelligenceHubWorker.ts`: `analyzeRecurringThemes` (l.32), `analyzeCrossPracticeConnections` (l.71), `extractKeywords` (l.122), `analyzeContradictions` (l.147) — copied verbatim to preserve output strings.
- Export the existing 50-insight cap (worker l.198) as `MAX_INSIGHTS_PER_ANALYSIS`.
- Export a single orchestrator `analyzeInsightsSync(integratedInsights)` returning `{ recurringThemes, crossPracticeConnections, contradictions }` with the cap applied, so worker and fallback share one code path.

### 1.2 True sync fallback

In `services/intelligenceHubWorkerClient.ts` (`analyzeInsights`, lines 89-96): when the worker is unavailable, run `analyzeInsightsSync(integratedInsights)` instead of returning empty arrays. Fix the misleading comment. Keep 30-second timeout semantics unchanged. The caller in `services/intelligenceHub.ts` (rejection branch l.305-309) **must** also route worker-analysis rejections to the sync path: `analyzeInsights` is guaranteed to reject on timeout (client l.103-106) and on worker-error responses (l.111-112), so the caller-side fallback is required for the design to hold — not conditional on finding "swallowed" rejections.

### 1.3 Bounded worker recovery

Replace the permanent `worker = null` on `onerror` (`intelligenceHubWorkerClient.ts:53-64`) with a bounded policy:

- Track `workerRetries`; after a worker error, terminate the instance and allow at most one re-init on the next request (`worker = undefined`; the l.37 `worker === null` guard still means permanent failure).
- After retry exhaustion, mark permanently failed (`worker = null`) → sync path thereafter.
- `terminateWorker()` must NOT reset the retry budget — a user-initiated terminate must not grant fresh retries.
- Surface `retries` in `getWorkerStatus()`.

### 1.4 Stale comments

- `services/intelligenceHub.ts:858` — "Parse guidance response from Grok" → reference the configured AI model.
- `services/intelligenceHub.ts:198` — replace the "Fewer than 3 new insights" wording with wording tied to `CONFIG.INCREMENTAL_UPDATE_THRESHOLD`.

### 1.5 Tests

New unit tests (`services/intelligenceHubAnalysis.pure.test.ts`, vitest). Mechanism note: the worker's four functions were module-private, so true pre-extraction golden tests are impossible without temporary exports — the parity lock is exact-string assertions written at extraction time against the copied source. Coverage:

- Empty input → empty results.
- Recurring theme: duplicate `detectedPattern` across ≥2 insights → one theme string.
- Cross-practice connection: two wizard types with ≥3 overlapping keywords → one connection string.
- Contradiction pair (e.g. control vs surrender) → one tension string.
- 50-insight cap: 51st insight excluded from analysis.

## Phase 2 — Dead weight

### 2.1 Delete the orphaned observability cluster

Verified zero importers (repo-wide, all extensions) and zero test references:

1. `components/shared/IntelligenceHubDisplay.tsx` (705 lines)
2. `components/shared/AiSystemStatus.tsx`
3. `components/shared/ResilienceMonitor.tsx`
4. `components/shared/AnomaliesLog.tsx`
5. `hooks/useGlitchTokenWarning.tsx`
6. `.claude/lib/intelligenceHubMetrics.ts`
7. `.claude/lib/wizardResilienceAnalysis.ts`

**Keep:** `.claude/lib/promptSafetyValidator.ts` (live via `openRouterService` / `coachChatService`).

### 2.2 Dead exports

Remove `analyzeAndSuggestSubstitutions` (`services/intelligenceHub.ts:1401`) and `__intelligenceHubTestUtils` (:1440) — no references anywhere.

### 2.3 Dead fields — `InsightsHubTab`

Remove the three unused `iconColor` fields (lines 17/27/37).

### 2.4 Dead animation — `RecommendationsTab`

Remove the never-applied `hue` motion value and `useAnimationFrame` loop from `AnimatedBorderBox` (lines 36-52); keep the static border. Trim now-unused imports only if nothing else in the file uses them.

### 2.5 Identity bypass — `SensemakingLabLegacy`

Replace the hardcoded `'sensemaking-lab-user'` userId (line 197) with the identity source used by live labs (match existing patterns in the codebase at execution time).

---

## Phase 3 — Design compliance (DEFERRED — approved approach)

1. **InsightsHubTab:** replace rgba literals (l.14-38) and purple header badge (l.46) with a single OKLCH accent — `data-module="spirit"` (`--module-accent` / `--module-glow`). Hub already uses sacred icons (Quaternity/EyeOfHorus/Lotus) — color-only work. Consider `sm:grid-cols-3` for the 3 cards (currently 2-col leaves an orphan).
2. **RecommendationsTab icon migration** (no Lucide imports remain in the file). Wiring note: `getIconComponent` is already imported (l.7); sacred targets for CheckCircle/ArrowRight/Clock/AOSReject exist as direct map keys (`AOSConfirm`/`AOSArrow`/`AOSClock`/`AOSReject`, iconMap l.26-30), and Target/RefreshCw/Zap already have legacy redirect aliases (l.155-158) — several rows need no new wiring. Only AlertTriangle lacks a confirmed redirect, so it takes an explicit sacred name (AOSReject, alt VoidEclipse — visual choice at implementation):

| Lucide | Sacred | Note |
|---|---|---|
| CheckCircle | `AOSConfirm` | direct |
| ArrowRight | `AOSArrow` | direct |
| Clock | `AOSClock` | direct |
| Target | `FocusAperture` | legacy alias exists |
| AlertTriangle | `AOSReject` | verify in context; alt `VoidEclipse` |
| RefreshCw | `Crucible` | legacy alias exists |
| Zap | `AscensionFlame` | legacy alias exists |
| ChevronDown/Up | `AOSArrow` | `rotate-90` / `-rotate-90`; verify orientation |
| MessageSquare | `EchoSphere` | verify |
| Sparkles | `CelestialRose` | verify |
| UserPlus | `DyadBridge` | verify |

## Phase 4 — Architecture (DEFERRED)

1. **Guidance consolidation:** verified symbols — `useAIServices` exposes `handleGenerateIntelligentGuidance` / `generateRecommendations` (no `generateGuidance` exists; do not plan around that name). Unify around the existing handler with a `reason: 'manual' | 'auto'` parameter; `useIntelligenceRefresh` drives the `'auto'` path (debounce stays auto-only); the manual button shares the path.
2. **Degraded-path signal:** one `console.warn` per session when the sync fallback engages (no UI).

---

## Phase 5 — Verification & hygiene

- Gates: `npm run type-check`, `npm run lint`, `npm run test:run`, `npm run build` — all clean.
- Manual QA: all three hub cards; guidance generation with worker forced-unavailable (sync path); auto-refresh after wizard completion; icon/color rendering.
- Git: stage only files related to this task; no Lucide imports in changed files; review `git diff --staged` before any commit (commit only on explicit request).

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| Extraction alters guidance text | Functions copied verbatim; tests assert exact string shapes |
| Worker crash loop | Max 1 bounded re-init, then permanent sync |
| Deleting dynamically referenced files | Repo-wide grep + build gate |
| Icon prop/visual mismatch (Phase 3) | Shared `SacredIconComponent` API + visual QA |
| Hub palette shift (Phase 3) | Decision recorded: spirit golden-bronze |

## Follow-ups (not in this execution)

- `.env.local` absent — proxy-whitelist model check must be done in an environment where it exists.
- 155 files still import `lucide-react` (systemic) — separate sweep, out of scope for Intel Hub.
- Glitch-encounter logging is live (validator-side) but unsurfaced after this cleanup: if display is wanted later, build fresh UI against the stored encounters (`getGlitchEncounters`) rather than reviving the deleted hook/UI.
- Future cleanup (explicitly out of scope here): relocate `promptSafetyValidator.ts` out of `.claude/lib/` into `services/` — live runtime code should not import from `.claude/lib/`.

---

## Execution Log — 2026-09-21 (Phases 1–2 executed)

Branch `autopilot-ui-ux-audit-2026-09-21`, base HEAD `341765f4`.

**Landed:**
- 1.1–1.2: `services/intelligenceHubAnalysis.pure.ts` created (verbatim extraction + `MAX_INSIGHTS_PER_ANALYSIS` + `analyzeInsightsSync`); worker rewired to it; client performs the true sync fallback; caller routes worker rejections to the sync path.
- 1.3: bounded re-init (max 1 retry, `worker = undefined`), `terminateWorker()` preserves the budget, `getWorkerStatus().retries` surfaced.
- 1.4: stale comments corrected (`:198` threshold-tied, `:858` model-agnostic).
- 1.5: `services/intelligenceHubAnalysis.pure.test.ts` — 10/10 pass.
- 2.1: all seven orphaned files deleted; repo-wide re-grep for their names across `.ts/.tsx/.js/.jsx` returns zero references.
- 2.2–2.4: dead exports removed (with the now-unused `practiceSubstitutionEngine` import block); `iconColor` ×3 removed; dead `hue`/`useAnimationFrame` removed + framer import trimmed.
- 2.5: `SensemakingLabLegacy` uses `useUserContext().userId` (live-lab pattern in `contexts/UserContext.tsx`).

**Gates (working tree):**
- `npm run type-check` — clean.
- `npm run lint` — 0 errors; 149 warnings, all pre-existing Lucide `no-restricted-imports` repo-wide.
- `npm run build` — clean.
- `npm run test:run` — 679/697 pass, 18 failures across 9 suites. Failures are **pre-existing**: an identical run on clean HEAD `341765f4` in a throwaway worktree reproduced exactly 9 failed suites / 18 failed tests / 3 snapshot mismatches / 2 errors (6 admin suites + 3 wizard snapshot suites; stale snapshots from the earlier `--module-accent` refactor and admin render issues).

**Caveats at execution time:**
- Two changed files carry pre-existing Lucide imports (`RecommendationsTab.tsx:5` — Phase 3 scope; `SensemakingLabLegacy.tsx:2` — systemic sweep scope). Pre-push checklist item 1 cannot pass for these files until then.
- `.env.local` absent — proxy-whitelist model check remains deferred (finding 12).
- No commit made (not requested). Manual QA of Phase 5 (worker-forced-unavailable path, auto-refresh) still open if desired.
