# Structural Integrity — Phase 2

Scanned: 2026-03-03

---

## Build

- **Status: ⚠️ passes with warnings**

Build completes successfully in ~16s. 3439 modules transformed. No hard errors.

### Warnings

| # | Type | Detail |
|---|------|--------|
| 1 | Dynamic/static import conflict | `data/ilpGraphQuizzes.ts` is both dynamically imported (ILPGraphQuiz.tsx) and statically imported by `.claude/lib/dailyChallenge.ts`, `ConceptMasteryGrid.tsx`, `MissionControlHub.tsx`. Dynamic split will not occur — that data will land in the main bundle. |
| 2 | Dynamic/static import conflict | `services/supabaseClient.ts` is both dynamically imported (SubscriptionContext.tsx) and statically imported by 20+ files. Expected; supabaseClient is fundamentally a static singleton. |
| 3 | CSS property warning (esbuild) | `file: line` and `file: lines` are not valid CSS properties (lines 10989, 10992 in minified CSS). esbuild suggests `flex`/`flex`. Likely a Tailwind v4 `line-clamp` utility that emits a non-standard property or a custom CSS typo. |
| 4 | Chunk size warning | `index-B2ZBMHHD.js` = **1,783.96 KB** (461.87 KB gzip). Exceeds the 1500 KB limit set in vite.config.ts. This is the main bundle. |

### Chunk Size Details

```
dist/assets/index-B2ZBMHHD.js     1,783.96 kB  (461.87 kB gzip)  ← oversized
dist/assets/vendor-react-*.js       596.21 kB  (174.23 kB gzip)
dist/assets/ILPGraphQuiz-*.js       282.27 kB  ( 59.20 kB gzip)
dist/assets/index-*.css             583.02 kB  ( 53.84 kB gzip)
```

PWA precache total: **9,106 KB** (158 entries).

---

## Tests

- **Status: ❌ 34 failed | 395 passed (429 total) — 8 test files failed of 40**

### Failing Test Files

| File | Tests Failed | Root Cause |
|------|-------------|------------|
| `tests/components/KeganAssessmentWizard.fixes.test.tsx` | 8/8 | Mock missing `KEGAN_FORCED_CHOICE_QUESTIONS` export: `vi.mock("@/services/keganService")` does not return this export, so the wizard crashes at render with `No "KEGAN_FORCED_CHOICE_QUESTIONS" export is defined on the mock`. |
| `tests/components/SubjectObjectWizard.smoke.test.tsx` | 9/9 | Context/render crash (stack trace points to `WizardFrame.tsx:76:24`). Tests also have 2 obsolete snapshots flagged. |
| `tests/components/SchemaReflectionWizard.smoke.test.tsx` | 5/5 | Context/render crash, same WizardFrame pattern. |
| `tests/components/IFSWizard.smoke.test.tsx` | 7/9 | Render failures for open-state tests; 1 obsolete snapshot. |
| `components/wizards/__tests__/LifeArchitectureWizard.test.tsx` | 1/2 | Renders null when closed (passes); fails to render when open — WizardFrame context crash. |
| `components/wizards/__tests__/RelationalFieldMapper.test.tsx` | 1/2 | Same pattern: open-state render crash. |
| `components/wizards/__tests__/CulturalShadowExcavator.test.tsx` | 1/2 | Same pattern: open-state render crash. |

### Passing Test Files (notable)

- `DynamicWorkoutArchitectWizard.smoke.test.tsx` — 3/3 pass
- `MeditationWizard.smoke.test.tsx` — 3/3 pass (slow: 1176ms)
- `services/__tests__/patternRecognitionEngine.test.ts` — all pass
- 32 other test files — all pass

### Obsolete Snapshots

- `SubjectObjectWizard.smoke.test.tsx` snapshot #1
- `IFSWizard.smoke.test.tsx` snapshot #1

These must be deleted or updated (`vitest --update-snapshots`).

---

## Lint

- **Status: ⚠️ not configured as a separate script**

No `lint` script in `package.json`. ESLint is not listed in devDependencies. The CSS warnings from esbuild (see Build section) are the closest equivalent lint signals. No separate lint pass is possible without adding ESLint.

---

## Type Checking

- **Status: ❌ 35 errors total**

Known exemptions (per CLAUDE.md — ignore): `forumService.ts`, `schemaReflectionService.ts`, `supabaseClient.ts`.

After excluding the 4 known-exempt errors (forumService 1, supabaseClient 2, stripeService Supabase join errors), **31 real errors remain**.

### Real Errors (non-exempt)

| Severity | File | Line | Error |
|----------|------|------|-------|
| P1 | `hooks/wizards/useWizardHandlers.ts` | 600 | `Property 'traits' does not exist on type 'FaceItAnalysis'` |
| P1 | `hooks/wizards/useWizardHandlers.ts` | 602 | `Property 'steps' does not exist on type 'IntegrationPlan'` |
| P1 | `hooks/wizards/useWizardHandlers.ts` | 602 | `Property 'summary' does not exist on type 'IntegrationPlan'` |
| P1 | `hooks/wizards/useWizardHandlers.ts` | 1017 | `Property 'insight' does not exist on type 'SessionCompletionSummary'` |
| P1 | `hooks/wizards/useWizardHandlers.ts` | 1017 | `Property 'text' does not exist on type 'SessionCompletionSummary'` |
| P1 | `hooks/wizards/useWizardHandlers.ts` | 1017 | `Property 'summary' does not exist on type 'SessionCompletionSummary'` |
| P1 | `hooks/wizards/useWizardHandlers.ts` | 1085 | `Property 'topSchemas' does not exist on type 'SchemaUnifiedProfile'` |
| P1 | `hooks/wizards/useWizardHandlers.ts` | 1087 | `Property 'dominantCopingStyle' does not exist on type 'SchemaUnifiedProfile'` |
| P1 | `components/wizards/IntegralPracticeDesignerWizard.tsx` | 465 | Argument type mismatch: object missing `mode`, `weeklyMinutes`, `commitmentNotes`, `practicesToggled` fields. Session shape diverged from type. |
| P1 | `services/aiService.ts` | 18 | `Module './ai/aiCore' has no exported member 'getOpenRouterClient'` — import of deleted/renamed export |
| P1 | `services/aiService.original.ts` | 10 | `Module '../types.ts' has no exported member 'RelationshipContext'` |
| P1 | `services/aiService.original.ts` | 10 | `'../types.ts' has no exported member 'RelationshipType'. Did you mean 'RelationshipEntry'?` |
| P1 | `services/authMigrationService.ts` | 23 | Supabase insert with `{ user_id }[]` — missing all required fields. Likely broken migration. |
| P1 | `services/adminService.ts` | 15 | Unsafe cast of `SelectQueryError` to `AdminUserRow[]` — schema drift, `email` column missing |
| P1 | `services/adminService.ts` | 28 | `Spread types may only be created from object types` — downstream of the cast error |
| P1 | `components/wizards/StatesTrainingWizard.tsx` | 460 | `Expected 2 arguments, but got 3` — extra arg passed to function |
| P2 | `contexts/AuthContext.tsx` | 81, 121 | `Property 'is_admin' does not exist on SelectQueryError` — Supabase generated types don't include `is_admin` column (schema out of sync with generated types) |
| P2 | `constants.ts` | 1821 | `'meta' does not exist in type 'PracticesData'` — object literal with unknown property |
| P2 | `components/wizards/IntegralBodyArchitectWizard.tsx` | 333 | `Type instantiation is excessively deep and possibly infinite` — complex generic, may cause slow TS compilation |
| P2 | `.claude/lib/iconMap.ts` | 2, 12, 139 | `Re-exporting a type requires 'export type'` + `Cannot find name 'IconName'` — `.claude/` dir is picked up by tsc but its types are broken |
| P2 | `services/languageLabService.ts` | 92 | `Expected 2-4 arguments, but got 5` — extra arg passed |
| P2 | `services/audioWorklet.ts` | 7, 15, 43, 54 | `Cannot find name 'AudioWorkletProcessor'`, `registerProcessor`, `.port` — AudioWorklet globals not in lib. File needs `/// <reference lib="webworker" />` or separate tsconfig. |
| P2 | `src/components/mastery/ModulePod.tsx` | 78 | `Property 'style' does not exist` on icon component props |
| P3 | `services/stripeService.ts` | 96–99 | SelectQueryError property access — Supabase join type not matching (likely schema drift) |

---

## Dependencies

| Severity | Issue | Package | Detail |
|----------|-------|---------|--------|
| P2 | `@types/three` in both `dependencies` and `devDependencies` | `@types/three` | Duplicated — appears at `^0.181.0` in both sections. Should be devDependencies only. |
| P2 | `bd` in `dependencies` (not devDependencies) | `bd` | Task management CLI tool shipped in production bundle. Should be `devDependencies`. |
| P2 | `stripe` SDK in browser bundle | `stripe` | The `stripe` npm package (server SDK) is in `dependencies`. This is a pure frontend SPA — the Stripe server SDK should never ship to the browser. Only `@stripe/stripe-js` is appropriate client-side. If Stripe billing goes through Vercel Functions, the server SDK belongs in a server context, not the client bundle. |
| P2 | `@aws-sdk/client-s3` in browser bundle | `@aws-sdk/client-s3` | AWS S3 SDK in client dependencies. Exposes S3 credentials in browser if keys are embedded via `define`. Large bundle cost. |
| P3 | `openai` SDK in browser bundle | `openai` | OpenAI SDK shipped client-side (used for RAG embeddings). Embedding API key is browser-exposed. |
| P3 | `react-window` version | `react-window@^2.2.4` | Version 2.x does not exist on npm (latest is 1.8.x). This will resolve to 1.x or fail. Check lock file. |
| P3 | `localforage` unused or redundant | `localforage` | Project uses `storageManager.ts` as localStorage abstraction. Unclear if localforage is actually called. |
| P3 | `@vercel/node` in devDependencies | `@vercel/node` | Reasonable for Vercel Functions but no `/api` routes exist in this SPA as documented. May be vestigial. |

---

## Environment Variables

| Variable | Referenced In Code | In .env.example | Has Default? | Notes |
|----------|-------------------|-----------------|--------------|-------|
| `VITE_SUPABASE_URL` | supabaseClient.ts | ✅ | ❌ | Required |
| `VITE_SUPABASE_ANON_KEY` | supabaseClient.ts | ✅ | ❌ | Required |
| `VITE_OPENROUTER_API_KEY` | openRouterService.ts + vite.config.ts | ✅ | ❌ | Required |
| `VITE_BOT_USER_ID` | forumBotService.ts | ✅ | ❌ | Optional |
| `VITE_ENABLE_FORUM_BOT` | forumBotService.ts | ❌ | ❌ | Referenced in code, NOT documented in .env.example — undocumented var |
| `VITE_IMAGE_API_ENDPOINT` | (service file) | ❌ | ❌ | Referenced in code, NOT in .env.example — undocumented var |
| `VITE_STRIPE_PREMIUM_PRICE_ID` | stripeService.ts | ❌ | ❌ | Referenced in code as `VITE_STRIPE_PREMIUM_PRICE_ID`; .env.example only documents `STRIPE_PRO_PRICE_ID` (server-side). Mismatch. |
| `VITE_SUPABASE_S3_*` | (S3 upload service) | ✅ (4 vars) | ❌ | Optional, for RAG |
| `VITE_SENTRY_DSN` | Sentry init | ✅ | ❌ | Optional, production only |
| `GEMINI_API_KEY` / `VITE_GEMINI_API_KEY` | vite.config.ts exposes as `process.env.API_KEY` | ❌ | ❌ | Not in .env.example but injected at build time. CLAUDE.md lists `VITE_GEMINI_API_KEY` as required. |
| `process.env.API_KEY` | vite.config.ts define | N/A | N/A | vite.config.ts defines `process.env.API_KEY` = geminiApiKey. This bakes the key into the client bundle at build time — it will be visible in the JS output. |

### Config Concerns

- **vite.config.ts `define` block** bakes `GEMINI_API_KEY` and `OPENROUTER_API_KEY` directly into the client JS bundle as string literals. Any key set this way is visible in the minified output. This is a security concern for production if these are paid-tier keys.
- **`process.env.API_KEY`** alias suggests this was copied from a Google AI Studio template. Renamed vars reduce clarity.
- **Proxy config** (`/api` → `localhost:3001`) is present in vite.config.ts, but CLAUDE.md states "No `/api` routes." The proxy is dead config in production; harmless in dev but misleading.

---

## TSConfig Notes

| Setting | Value | Concern |
|---------|-------|---------|
| `strict` | `false` | Strict mode off — catches fewer real bugs. Intentional tradeoff for this codebase size but worth noting. |
| `noUnusedLocals` | `false` | Dead local variables not flagged. |
| `noUnusedParameters` | `false` | Unused params not flagged. |
| `skipLibCheck` | `true` | Skips type-checking in node_modules — standard practice. |
| `paths` `@/*` → `./src/*` | Set | But vite.config.ts alias maps `@` → `.` (project root), not `./src`. This mismatch between tsconfig paths and vite alias means TS thinks `@/foo` = `src/foo` but Vite resolves `@/foo` = `./foo`. Could cause subtle import resolution bugs. |
| `include` | root-level dirs + files | Does NOT include `contexts/` explicitly — contexts are discovered only via import graph, not direct inclusion. |
| `exclude` | `**/__tests__`, `**/*.test.ts` | Tests excluded from type checking. This means type errors in test files are invisible to `tsc`. |

---

## Verdict

**Can the app build?** Yes — build passes with warnings.

**Can the app run in production?** Likely yes for core flows, but with runtime risk:

- `services/aiService.ts` imports a non-existent export (`getOpenRouterClient`) from `aiCore.ts`. If this is called at runtime, it will throw. This is a **P1 blocker** for any feature using that import path.
- `hooks/wizards/useWizardHandlers.ts` accesses 8 non-existent properties on typed objects. These will silently return `undefined` at runtime, producing corrupted insight data passed to the AI pipeline.
- `authMigrationService.ts` inserts incomplete records — likely broken migration.
- `IntegralPracticeDesignerWizard.tsx` passes a malformed session object — wizard completion will fail for that wizard.
- `StatesTrainingWizard.tsx` calls a function with wrong arity — runtime TypeError.

**Can the app pass tests?** No — 34/429 tests fail (8%). The Kegan test failures are caused by a broken mock (missing export). The WizardFrame render crashes across 5+ wizard smoke tests suggest a shared test setup problem (missing context provider wrapping).

### Blocking Issues Before Ship

| Priority | Issue |
|----------|-------|
| P1 | `aiService.ts:18` — import of non-existent `getOpenRouterClient` |
| P1 | `useWizardHandlers.ts` — 8 property access errors on types (silent undefined at runtime) |
| P1 | `StatesTrainingWizard.tsx:460` — wrong argument count (runtime TypeError) |
| P1 | `IntegralPracticeDesignerWizard.tsx:465` — session object missing 4 required fields |
| P1 | 34 failing tests — 8 files, mix of mock bugs and context setup issues |
| P2 | `stripe` server SDK in client bundle — security/bundle concern |
| P2 | Main bundle 1,784 KB (1,500 KB limit exceeded) |
| P2 | `VITE_ENABLE_FORUM_BOT` and `VITE_IMAGE_API_ENDPOINT` undocumented in .env.example |
| P2 | tsconfig `@/*` path alias conflicts with vite.config.ts alias |
| P3 | CSS property warnings (`file: line/lines`) |
| P3 | 2 obsolete snapshots |
| P3 | `bd` task CLI in production dependencies |
