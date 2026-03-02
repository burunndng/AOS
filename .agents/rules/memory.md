---
trigger: always_on
---

```markdown
# AOS Project Memory

> CLAUDE.md = rules/process. MEMORY.md = working knowledge. LEARNINGS.md = anti-patterns.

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

**AI call:** `callGrokThenAIJson(name, prompt, undefined, zodSchema)` — 3rd arg ignored (legacy), schema is 4th. Grok → Qwen fallback. No static fallback in this fn (throws on Zod failure).

**Storage:** Supabase = sessions/insights/guidance/forum. localStorage = AI Coach (privacy, NEVER Supabase), drafts, cache. Keys: `aura-*`, history capped 75/wizard.

**Auth:** Supabase RLS (authenticated) + localStorage-only (anonymous). Both supported.

---

## File Locations

| Need | File | Note |
|------|------|------|
| TS interfaces | `types.ts` (root) | ~2000 lines, NO imports |
| Practice/module data | `constants.ts` | incl. `WIZARD_INSIGHT_POLICY` |
| Wizard component | `components/wizards/<Name>Wizard.tsx` | |
| Lazy routes | `components/WizardRoutes.tsx` | |
| Core AI fn | `services/ai/aiCore.ts` → `callGrokThenAIJson()` | |
| Zod schemas | `services/ai/wizardSchemas.ts` | check wizard for local overrides first |
| Prompt templates | `services/ai/wizardPrompts.ts` OR inline in wizard | grep to find |
| Insight gen | `services/insightGenerator.ts` | |
| Hub synthesis | `services/intelligenceHub.ts` | PROTECTED |
| Supabase client | `services/supabaseClient.ts` | never Prisma |
| Auth hook | `contexts/AuthContext.tsx` → `useAuth()` | incl. `is_admin` |
| localStorage mgr | `src/lib/storageManager.ts` | PROTECTED |
| Wizard frame | `components/shared/WizardFrame.tsx` | |
| Draft hook | `hooks/useWizardDraft.ts` | |
| Sacred icons | `components/visualizations/SacredGeometryIcons/` | never Lucide Sparkles |
| Tab views | `components/tabs/` | 24+ |
| Context providers | `contexts/` | Auth/Insights/Practice/Nav/User/AI/Wizard/Modal |
| System prompts | `src/lib/systemPrompts.ts` | |
| PsychedelicJourney AI | `services/aiService.original.ts` | NOT aiService.ts |

**Key services:** `dbtService.ts` (DBT diary/stream), `treeOfLifeCoachingService.ts`, `forumService.ts` (named exports, NOT default), `adminService.ts` (no email col in user_profiles)

---

## Wizard-Specific Details

### PsychedelicJourney (aiService.original.ts)
- `reflectAndRefineIntention`, `analyzeNarrative`, `synthesizeIntegration`
- All inject `serializeSessionContext()` + `getSubstanceGuidance(substance)`
- `synthesizeIntegration` also uses `getTimingGuidance(daysSinceSession)` (5-window framing)
- MDMA → SSRI/SNRI/MAOI warning; Ayahuasca/DMT → MAOI flag; `'other'` → `substanceOther` field

### TreeOfLife
- Steps: 1-2 static | 3 AI questions | 4 user reflection | 5 template (PATHWORKING_TEMPLATES) | 6 AI emergence | 7 user journal | 8 AI JSON insight
- Files: `constants/treeOfLifePrompts.ts`, `services/treeOfLifeCoachingService.ts`
- Draft key: `aura-draft-tree-of-life`

### Kegan Assessment
- Hybrid Likert + dialogue. Legacy fields (`centerOfGravity`, `developmentalEdge`, `recommendations`, `responses`) kept **optional** in `KeganAssessmentSession` — KeganPostDialogueProbe reads them. Do not remove.

### DBT Coach
- Mid-session persona switch: `systemOverride` as 6th arg to `streamCoachResponse()`. Detect by `startsWith("You are now roleplaying")`.
- `DBTDiaryEntry` → localStorage directly. Changing shape = breaking change. Use optional fields or migrate.

---

## Type System Gotchas

| Type | Risk | Impact |
|------|------|--------|
| `KeganAssessmentSession` | Legacy optional fields | Breaks KeganPostDialogueProbe |
| `DBTDiaryEntry` | Serialized to localStorage | Breaks stored diary data |
| `IntegratedInsight` | Read by Hub + insight cards | Cascading synthesis failures |
| `IntelligentGuidance` | 24hr cached in Supabase+LS | Stale data until cache expires |
| `InsightGenerationInput.wizardType` | Must match WIZARD_INSIGHT_POLICY | Runtime crash on completion |

**Renaming union types:** Grep literal values, not just type name. Hits: Zod enums, AI prompts, fallback objects, localStorage keys, Supabase queries.

**Adding AI response fields:** Update all 3: Zod schema + JSON template (concrete values) + fallback object.

---

## Context Provider Tree

```
AuthProvider → InsightsProvider → PracticeProvider → NavigationProvider
  → UserProvider → AIProvider → WizardProvider → ModalProvider → App
```
TabRoutes uses 7 contexts, zero props. Adding context method = 4 steps: interface + impl + value obj + consumer destructure.

---

## Supabase Facts

- `user_profiles`: id, display_name, preferences, is_admin, created_at — **NO email column**
- `forumService.ts`: named exports, `getThreads()` returns `{ threads, total }`
- Admin: set `is_admin=true` via SQL; sign out+in required; gear icon appears bottom-left
- Known type-check exemptions (ignore only): `forumService.ts`, `schemaReflectionService.ts`, `supabaseClient.ts`

---

## Wizard Registry Summary

37 total: 15 Mind · 9 Shadow · 9 Body · 9 Spirit · 6 Utility (added Relational Blueprint 2026-03-02)
Insight registration = 2 steps: `WIZARD_INSIGHT_POLICY.interactive` (constants.ts) + `InsightGenerationInput.wizardType` union (insightGenerator.ts). Miss either → runtime crash.

**NEW:** Relational Blueprint (Shadow) — 8-screen pattern triangulation across 3 relationships. Draft: `aura-draft-relational-blueprint`. Card: ShadowToolsTab Core Practices tier (TriangleInversion icon).

Detailed registry: `memory/wizard-registry.md`
Supabase schema: `memory/supabase-schema.md`

---

## Deployment

Vercel → https://auraos.space · auto-deploy from GitHub · main branch: `claude/audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak`
```