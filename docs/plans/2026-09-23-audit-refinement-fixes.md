# Audit-Driven Refinement — Fix Plan

**Date:** 2026-09-23
**Status:** P1 ✅ committed · P2 ✅ committed · P3 ✅ committed · Shadow follow-up committed · Insight JSON contract validated · Remaining decisions deferred
**Source audit:** repo-wide refinement audit (wizard inventory / insight generation / persistence grounding), delivered in-session 2026-09-23
**Branch:** `claude/audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak`

---

## Phase 1 — 3-2-1 launch + resume fixes ✅ (commit `405b3dec`)

| Fix | File | Change |
|---|---|---|
| Broken launch | `constants.ts:1445` | practice `wizardKey: '3-2-1'` → `'321'` (was hitting `UnknownWizardRoute`) |
| Alias canonicalization | `hooks/useNavigation.ts` | `setActiveWizard` resolves ids via `resolveWizardId` (identity for valid route ids) |
| Dead-key resume | `components/wizards/ThreeTwoOneWizard.tsx` | resume step + per-step state derived from persisted `'aura-draft-321'` session, not the never-written `'draft321'` prop |
| Stale closure | `hooks/wizards/useWizardHandlers.ts` | `handleSave321Session` deps += `history321, integratedInsights, corePractices` |
| Regression test | `data/wizardRegistry.test.ts` | every practice `wizardKey` resolves to a wizard definition (`'aqal'` documented tab exception) |

## Phase 2 — Insight pipeline conformance ✅ (commit `e557b1ce`)

| Fix | File | Change |
|---|---|---|
| Truthful model labels | `services/insightGenerator.ts` | Grok/Qwen fiction removed (both attempts called `DEEPSEEK_V41_FLASH`); single `requestInsight` helper + one retry; `generatedBy: 'ai'` |
| Lineage union | `services/synthesisLineageService.ts` | `generatedBy` unions widened to include `'ai'` |
| States vs stages | `services/insightGenerator.ts` | prompt rule: session content is state data; never infer/confirm/revise developmental stage; provided stage is background only; phrase as states, never stage claims |
| Duplicate AI call | `components/wizards/ShadowJournalingWizard.tsx` | removed wizard-level `generateInsightFromSession` whose result was discarded (`handleSaveShadowSession` already generates + stores + persists) |
| Dead policy call | `hooks/wizards/useWizardHandlers.ts` | `handleSaveMeditationWizard`: removed policy-skipped insight call (utility wizard; could append `null` on skip); added Supabase persistence, type `'meditation_finder'` (round-trips via `useWizardSync`) |
| Stale closure | `hooks/wizards/useWizardHandlers.ts` | `handleSaveShadowSession` deps += `shadowSessionHistory, integratedInsights, corePractices` |
| Tests | `services/__tests__/insightGenerator.test.ts` | updated to truthful contract (27 passing) |

## Phase 3 — Persistence hygiene ✅ (commit `16c96b30`)

1. **Dead draft keys** — remove from `hooks/wizards/useWizardState.ts`:
   - `draftMeditation` (handlers only null it; MeditationWizard has no draft)
   - `draftAttachment`, `draftBioenergetics` (only WizardContext defaults; no readers)
   - `_draftAdaptiveCycle` (unused; wizard uses `'adaptive-cycle'` key)
   - Also remove matching defaults in `contexts/WizardContext.tsx` and any dead setters in `useWizardHandlers.ts` destructures/returns.
2. **PRODUCT.md module table** — replace invented counts with registry-derived truth:
   - Shadow 11 · Mind 9 · Body 1 · Spirit 6 (distinct `wizardKey` values from `constants.ts` practices; Mind's `ps` is shared, and `aqal` opens a tab)
   - Meditation listed under **Spirit** (registry wins over PRODUCT.md's Body placement)
3. Gates: `npm run type-check` passed; `npm run build` passed after each edit; targeted vitest passed (32 tests). Committed as `16c96b30`.

## Shadow Journaling follow-up — 2026-09-24

- **Owner decision:** No crisis gate. Continue generating IntegratedInsights regardless of `crisisLevel`.
- **Persistence:** Save the session before insight generation so AI failures cannot prevent the local-first session save; count recent sessions by `createdAt`.
- **Safety feedback:** Keep the existing support information visible from detection through closing and draft resume, with Shadow-purple containment.
- **Verification:** Shadow handler and wizard regression tests pass (37 targeted tests total); build and type-check pass. Committed as `f7556199`.

## Shared insight JSON contract — 2026-09-24

- `generateInsightFromSession` now requests and parses raw JSON against `wizardInsightSchema` (`services/ai/wizardSchemas.ts`).
- Prompt supplies exact practice `id: name` pairs and forbids confidence scores and markdown fencing; schema-invalid responses retry once, then use the static fallback.
- Recommendation IDs/names are canonicalized against the supplied practice library; unknown practices are dropped.
- `confidenceScore` remains data-derived via `calculateConfidenceFromDataVolume` (or the 0.65 no-context default); fallback remains 0.
- Verification: build and type-check pass; 43 targeted tests pass, including JSON happy path, canonicalization/unknown-practice drop, invalid-JSON retry, and double-failure fallback.

## AQAL routing — 2026-09-24

- **Decision:** The `aqal` practice `wizardKey` opens the existing AQAL tab; it is not a wizard overlay.
- `hooks/useNavigation.ts:67` routes `setActiveWizardAndLink('aqal')` to the `aqal` tab and clears the wizard state, while regular wizard keys retain the existing overlay behavior.
- Added `hooks/useNavigation.test.tsx` covering AQAL and regular wizard launches.
- Verification: build, type-check, and the 7 targeted navigation/registry tests pass. Committed as `98e6ed06`.

## Logout draft cleanup — 2026-09-24 (local changes)

- **Owner decision:** Clear unfinished `aura-draft-*` keys after successful Supabase sign-out; preserve history, preferences, and legacy non-prefixed draft keys.
- `services/authService.ts:180` now calls `StorageManager.clearWizardDrafts()` only after sign-out succeeds.
- `StorageManager` uses the standard `length`/`key` Storage API to remove targeted draft keys; the test mock now implements the same API.
- Verification: build, type-check, and 2 targeted auth tests pass; included in the logout cleanup commit.

## Deferred (need owner decision — do not fix silently)

| Item | Why deferred |
|---|---|
| Draft-key renames to `aura-*` convention (`adaptive-cycle`, `advaita-master-coach`, `attachment-assessment`, `*-draft` suffix style) | Would orphan existing user drafts without a migration shim |
| `wizard_sessions` baseline schema missing from repo migrations | Schema lives outside repo; verify with DB owner before any migration work |
| Reality Tunnel dual-store (`useWizardState` + wizard share one key, no sync) | Possible race; needs runtime confirmation before refactor |

## Validation commands

```
npm run type-check
npm run build
npx vitest run data/wizardRegistry.test.ts services/__tests__/insightGenerator.test.ts
npx vitest run hooks/wizards/useWizardHandlers.shadow.test.tsx tests/components/ShadowJournalingWizard.safety.test.tsx tests/components/ShadowJournalingWizard.smoke.test.tsx services/__tests__/insightGenerator.test.ts
npx vitest run services/__tests__/insightGenerator.test.ts hooks/wizards/useWizardHandlers.shadow.test.tsx tests/components/ShadowJournalingWizard.safety.test.tsx tests/components/ShadowJournalingWizard.smoke.test.tsx data/wizardRegistry.test.ts
npx vitest run hooks/useNavigation.test.tsx data/wizardRegistry.test.ts
npx vitest run services/__tests__/authService.draftCleanup.test.ts
```
