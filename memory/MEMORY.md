# AOS Project Memory

> CLAUDE.md = rules/process. MEMORY.md = working knowledge. LEARNINGS.md = anti-patterns.

## Topic Files

| File | Contents |
|------|----------|
| [wizard-registry.md](wizard-registry.md) | All wizards, insight policy, steps, draft keys |
| [supabase-schema.md](supabase-schema.md) | Table schemas, RLS, admin access |
| [localStorage-patterns.md](localStorage-patterns.md) | Draft keys (all 31), cache keys, migration rules |
| [ai-fallback-chains.md](ai-fallback-chains.md) | Model routing, Zod schemas, prompt rules |

---

## User Preferences
- NEVER mention crisis detection / safety banners. Skip entirely.
- BigMind chain: Grok → Minimax M2.5 (`minimax/minimax-m2.5`) → Qwen / gpt-oss 120b nitro. Never Gemini.

---

## Mental Model

**Stack:** Pure frontend React SPA. No backend. All AI+DB calls in browser.

**Data flow:**
```
Wizard complete → wizard_sessions (Supabase)
  → insightGenerator.ts [if in WIZARD_INSIGHT_POLICY] → integrated_insights (Supabase + LS)
  → Intelligence Hub synthesizes → intelligent_guidance (24hr cache, Supabase + LS)
```

**AI call:** `callGrokThenAIJson(name, prompt, undefined, zodSchema)` — 3rd arg ignored (legacy), schema is 4th. Grok → Qwen fallback. Throws on Zod failure (no static fallback).

**Storage:** Supabase = sessions/insights/guidance/forum. localStorage = AI Coach (privacy, NEVER Supabase), drafts, cache. Keys: `aura-*`, history capped 75/wizard.

**Auth:** Supabase RLS (authenticated) + localStorage-only (anonymous). Both supported.

---

## File Locations

| Need | File |
|------|------|
| TS interfaces | `types.ts` (root) |
| Practice/module data | `constants.ts` incl. `WIZARD_INSIGHT_POLICY` |
| Wizard component | `components/wizards/<Name>Wizard.tsx` |
| Lazy routes | `components/WizardRoutes.tsx` |
| Core AI fn | `services/ai/aiCore.ts` → `callGrokThenAIJson()` |
| Zod schemas | `services/ai/wizardSchemas.ts` |
| Prompt templates | `services/ai/wizardPrompts.ts` OR inline in wizard |
| Insight gen | `services/insightGenerator.ts` |
| Hub synthesis | `services/intelligenceHub.ts` (PROTECTED) |
| Supabase client | `services/supabaseClient.ts` (never Prisma) |
| Auth hook | `contexts/AuthContext.tsx` → `useAuth()` incl. `is_admin` |
| localStorage mgr | `src/lib/storageManager.ts` (PROTECTED) |
| Wizard frame | `components/shared/WizardFrame.tsx` |
| Draft hook | `hooks/useWizardDraft.ts` |
| Sacred icons | `components/visualizations/SacredGeometryIcons/` |
| Tab views | `components/tabs/` (24+) |
| System prompts | `src/lib/systemPrompts.ts` |
| PsychedelicJourney AI | `services/aiService.original.ts` (NOT aiService.ts) |

**Key services:** `dbtService.ts` (DBT diary/stream), `treeOfLifeCoachingService.ts`, `forumService.ts` (named exports, NOT default), `adminService.ts` (no email col in user_profiles)

---

## Supabase Quick Facts

- `user_profiles`: id, display_name, preferences, is_admin, created_at — **NO email column**
- `forumService.ts`: named exports, `getThreads()` returns `{ threads, total }`
- Admin: set `is_admin=true` via SQL; sign out+in required; gear icon bottom-left
- Known type-check exemptions: `forumService.ts`, `schemaReflectionService.ts`, `supabaseClient.ts`

---

## Type System Gotchas

| Type | Risk |
|------|------|
| `KeganAssessmentSession` | Legacy optional fields — KeganPostDialogueProbe reads them, do not remove |
| `DBTDiaryEntry` | Serialized to localStorage — changing shape breaks stored data |
| `IntegratedInsight` | Read by Hub + insight cards — cascading failures |
| `IntelligentGuidance` | 24hr cached in Supabase+LS — stale until cache expires |
| `InsightGenerationInput.wizardType` | Must match WIZARD_INSIGHT_POLICY — runtime crash on mismatch |

**Renaming union types:** Grep literal values, not just type name. Hits: Zod enums, AI prompts, fallback objects, localStorage keys, Supabase queries.

---

## Wizard-Specific Details

**PsychedelicJourney** — uses `aiService.original.ts`: `reflectAndRefineIntention`, `analyzeNarrative`, `synthesizeIntegration`. All inject `serializeSessionContext()` + `getSubstanceGuidance(substance)`. MDMA → SSRI/SNRI/MAOI warning.

**TreeOfLife** — Steps: 1-2 static | 3 AI questions | 4 reflection | 5 template | 6 AI emergence | 7 journal | 8 AI JSON insight. Files: `constants/treeOfLifePrompts.ts`, `services/treeOfLifeCoachingService.ts`.

**Kegan Assessment** — Hybrid Likert + dialogue. Legacy fields (`centerOfGravity`, `developmentalEdge`, `recommendations`, `responses`) kept **optional** in `KeganAssessmentSession` — do not remove.

**DBT Coach** — Mid-session persona switch: `systemOverride` as 6th arg to `streamCoachResponse()`. `DBTDiaryEntry` → localStorage directly. Shape is a breaking change.

**EC→4QC pipeline** — EC insight appears in 4QC's SELECT_THREAD via InsightsContext. No explicit handoff CTA yet. See `memory/` for pipeline doc.

---

## Context Provider Tree

```
AuthProvider → InsightsProvider → PracticeProvider → NavigationProvider
  → UserProvider → AIProvider → WizardProvider → ModalProvider → App
```
TabRoutes uses 7 contexts, zero props.

---

## Wizard Registry Summary

37 total: 15 Mind · 9 Shadow · 9 Body · 9 Spirit · 6 Utility

Insight registration = 2 steps: `WIZARD_INSIGHT_POLICY.interactive` (constants.ts) + `InsightGenerationInput.wizardType` union (insightGenerator.ts). Miss either → runtime crash.

Full registry: [wizard-registry.md](wizard-registry.md)

---

## Deployment

Vercel → https://auraos.space · auto-deploy from GitHub · main branch: `claude/audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak`
