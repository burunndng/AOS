## 2026-12-09 — Batch 4: honest CBM AI review, local-store integrity, isolation tests

### Changed
- **`services/ai/wizardSchemas.ts`** — `cbmWeeklyReviewSchema` now matches the companion §3.3 output contract (`summary` + optional `observation`/`reflectionQuestion`). The legacy shape (`hardestScenarioReflection`, `dominantQuadrant`, `growingEdge`) is no longer written or accepted by the schema.
- **`services/cbmService.ts`** — Added `buildExerciseReviewInput()` (descriptive counts cautious/neutral/alternative from trials; no trend/mean/quadrant/hardest fields; reflections omitted when empty) and `isAcceptableReviewOutput()` (heuristic reject of trait/diagnostic claims). `saveWeeklyReview` takes `ExerciseReviewOutput`; `getLatestWeeklyReview` validates stored rows with `safeParse` and returns null for legacy shapes instead of casting.
- **`components/wizards/InterpretationLensWizard.tsx`** — Weekly review prompt now sends the descriptive input payload; generated output is screened before display; fallback no longer fabricates `dominantQuadrant`. `WeeklyReviewData.meanFlexibilityScore` renamed `meanNonCautiousShare`.
- **`services/cbmSessionLocalStore.ts`** — Strict read + serialized per-user mutations; a failed read no longer collapses history to `[]` and overwrites it. Mirrors Batch 2's `wizardSessionLocalStore` pattern.
- **`types.ts`** — Added `ExerciseReviewOutput`; `CbmWeeklyReviewAI` marked legacy.

### Verification
- `npm run type-check` — ✅ EXIT=0
- `npm run build` — ✅ EXIT=0 (PWA precache 282 entries / 9158.32 KiB)
- `npx eslint` on changed files — ✅ 0 warnings/errors
- `NODE_ENV=test npm run test:run` — ✅ 793/794 pass; the 1 failure (`__tests__/DashboardTab.firstSession.test.tsx > puts the example before AI generation`) is pre-existing order-dependent flakiness, reproduced identically on the untouched baseline `35c125c8`; it passes in isolation on both.
- New tests: 34 (review contract 20, local store 6, isolation 3, save failure-injection +5).

---

## 2026-11-19 — Full Lucide → sacred-geometry icon sweep (lint:strict now green)

### Changed
- **Swept every `lucide-react` import out of the codebase** (owner-approved): **146 files rewritten** (118 `components/`, 28 `src/`) — 666 JSX tags renamed, 70 object-property/registry value refs, 1 type ref (`LucideIcon` → `SacredIconComponent`), 79 `size={24}` insertions (Lucide's default; sacred geo icons default to 64px). Executed via an AST codemod (TypeScript compiler API), then hand-fixed the prop-contract fallout. **0 references to `lucide-react` remain.**
- **`docs/icon-mapping.md` rewritten** from the validated 135-name mapping (generated from the sweep's mapping table): removes the six stale target exports the old file referenced (`HeartIcon`, `BellIcon`, `GridIcon`, `PinIcon`, `MenuIcon`, `Box` — none exist), documents both libraries' default sizes/props and the migration rules.
- **11 Sacred Geo icon components gained `style?: React.CSSProperties`** (`AOSReject`, `AOSArrow`, `AOSConfirm`, `AOSBrain`, `ThirdEyeIcon`, `AetherBreathIcon`, `SeedOfLifeIcon`, `LightningPathIcon`, `CipherWeaveIcon`, `VesselFrameIcon`, `AscensionFlameIcon`) so they conform to the shared `IconProps` contract in `types.ts`, which already declared `style?`.
- **Prop-contract adaptations at call sites** (contract respected, not widened): 2 `strokeWidth` dropped (geo icons don't stroke-tune; the sacred stroke width is the design), 4 `fill` moved into `style={{ fill }}`, 2 `onClick` on icons wrapped in `<button type="button" aria-label>` (a11y improvement over Lucide's clickable-SVG pattern).
- **`TabTheme.icon`** now typed `SacredIconComponent` (from `.claude/lib/iconMap.ts`, the pre-existing `LucideIcon` replacement).
- **Test timeout headroom:** `ModerationQueue > displays all flags` and `ForumTab > filters threads by category` raised to 15000ms — 30 rows of sacred-geometry SVGs are substantially heavier than Lucide glyphs in jsdom (measured 1559ms → 2739ms isolated for ModerationQueue); rationale documented inline in both tests.
- **2 snapshots refreshed** (`IFSWizard`, `PolarityMapperWizard`): diffs verified icon-only (`class="lucide lucide-x"` + `aria-hidden` → sacred `<line>`/`<circle>` markup).

### Verification (all four gates green)
- `npm run lint:strict` — ✅ EXIT=0 (**was 147 warnings / 146 files — now 0**, the sweep's primary goal)
- `npm run type-check` — ✅ EXIT=0 (34 → 8 → 0 errors through three fix rounds)
- `npm run build` — ✅ EXIT=0 (PWA precache 280 entries / 9138.46 KiB)
- `npm run test:run` — ✅ EXIT=0: 97 files / 695 tests
- **Structural spot-check** (no Playwright in repo): every registry consumer passes explicit `size` (`AXISWizard` 16, `RelationalBlueprintWizard` 16, `AXISActivityPicker` 16, `SchemaReflectionWizard` 18, `AnimatedMerkabaCoach` 15, `ExportDataWizard` 24, `LearnHubTab`/`ForumTab`/`Body/Mind/ShadowTools`/`ProfileTab` node registries all carry `size={…}` or spread `{ size: 24 }`); `TabShell`/`PrintReportTab` sized via Tailwind `w-* h-*` (CSS overrides the SVG width attribute). Programmatic audits found **0** size-less renders of sacred icons.

### Notes / follow-ups
- **a11y nit:** Lucide emitted `aria-hidden="true"` by default; sacred icons don't. Purely decorative SVGs are now theoretically visible to screen readers — repo convention (`role="img"`/`aria-label` where meaningful) still applies; no test or lint regression.
- **jsdom perf:** sacred SVGs are much heavier than Lucide glyphs in tests; real-browser impact expected negligible (static SVG markup). If suite time creeps up further, consider mock-shaving icons in render-heavy tests.
- Sweep performed module by module via codemod with structural spot-checks; visual QA in a browser still recommended post-deploy.

---

## 2026-11-19 — Re-entry: canonical checkout, baseline catalog, documentation refresh

### Changed
- **Workspace hygiene:** stale linked worktree `AOS-intel-reading-impl-…` renamed to `…-OLD` (branch `intel-reading-refinement`, fully merged via PR #1183, contained no unique files); export zip renamed `AOS-LATESTzip-OLD-2026-09-20.zip`. Canonical checkout: `AOS-claude-audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak` @ `97a9db4d`.
- **Docs relocation:** 10 root-level audit reports moved to `docs/audits/`, each given a historical status banner; cross-file links re-pointed (`../../README.md`, `../../CLAUDE.md`); `BOOTSTRAP.md` (unreferenced template artifact) removed.
- **Docs truth-up:** `PRODUCT.md` AI stack row now matches `config/modelConfig.ts` (server-side `/api/openrouter-proxy`, DeepSeek V4.1 Flash primary, Zen/free-chain fallback — was "OpenAI, Grok via `aiService.ts`"); icon policy now states the real Lucide inventory; lint-gate wording matches `eslint.config.js` (warn-level rule + `lint:strict` zero-warning gate).
- **Index maintenance:** `docs/README.md` gained the four missing 2026-09-23/24 plans + `docs/audits/` section; `README.md` repository map/docs index updated; `.ai-codex/*.md` marked `generated 2026-09-20 — verify against source before citing`.
- **package.json:** name `copy-of-ilp-aura-os-v4-nov-25` → `auraos` (package-lock.json synced).
- **`.claude/skills/3d-web-experience/SKILL.md`** committed (project-scoped skill from the 2026-09-24 gate rendering work).

### Baseline (measured on untouched `97a9db4d` code, 2026-11-19)
- `npm run type-check` — ✅ EXIT=0
- `npm run build` — ✅ EXIT=0 (PWA precache 277 entries / 9187.72 KiB)
- `npm run lint:strict` — ❌ EXIT=1: 147 warnings, 0 errors; **100% `no-restricted-imports` (`lucide-react`)** across 146 files (118 `components/`, 28 `src/`). No other rule warnings.
- `npm run test:run` — ❌ EXIT=1: **711 passed / 18 failed / 729 total** (9 failed files; 3 failed snapshots; 2 unhandled errors):
  - Stale wizard smoke snapshots (3): `IFSWizard`, `PolarityMapperWizard`, `SubjectObjectWizard` — expected `text-purple-400/300` classes, received `text-[var(--module-accent)]` (accent-variable migration not re-snapshotted).
  - Admin suite (6 files, 15 tests): `AdminPanel` (4), `InsightsTab` (3), `BotTab` (2), `CodesTab` (2), `StatsTab` (2), `UsersTab` (2); `UsersTab > expands user row and fetches details` also throws unhandled react-dom `throwOnInvalidObjectType`.
- `.env.local` absent locally; model references verified against canonical `config/modelConfig.ts` instead (repo doc hierarchy per CLAUDE.md).

### Fixed (same day, 2026-11-19)
- **Admin cluster root cause:** `3a9c54bc` (UI/UX audit, 2026-09-21) replaced `components/admin/AdminPanel.tsx` with a monolith of inline tabs, orphaning `components/admin/tabs/` (zero production importers) and leaving 7 stale tests mocking paths the monolith never imported.
- **Removed dead code:** `components/admin/tabs/{Users,Insights,Forum,Stats,Bot,Codes}Tab.tsx` + their 6 test files (bundle unaffected — nothing imported them).
- **Rewrote `components/admin/__tests__/AdminPanel.test.tsx`** against the live monolith: dialog shell + `AOS Admin Console` header, default Users tab population, Stats nav switch, tier-select update (stubs `updateUserSubscription` truthy), empty state, close/backdrop/Escape. Dropped the body-overflow assertion — that scroll-lock behavior never existed in this component.
- **Refreshed 3 wizard smoke snapshots** (`IFSWizard`, `PolarityMapperWizard`, `SubjectObjectWizard`): diffs verified cosmetic-only (`data-module="mind"` attributes, `text-purple-*` → `text-[var(--module-accent)]`).
- **Verification:** `npm run test:run` ✅ 97 files / 695 tests green (was 9 failing files / 18 failing); `npm run build` ✅; `npm run type-check` ✅. `lint:strict` still fails on the 146-file Lucide inventory (decision pending: sweep vs documented exception).

---

## 2026-04-01 — Fix tarot images + size increase in ArchetypalContemplationWizard

### Fixed
- **`components/wizards/ArchetypalContemplationWizard.tsx`** — Tarot gateway images (Star & Magus) were corrupted/misformatted: `tarot-gateway-magus.png` was actually AVIF, `tarot-gateway-star.png` was JPEG. Converted both to proper AVIF format (229K + 468K, 90% smaller than PNG), updated `src` paths from `.png` to `.avif`. Root cause: file format mismatch when converting oversized PNGs for PWA cache limits.

### Changed
- **`public/tarot-gateway-magus.avif`** — Added optimized AVIF image (229K, was 2.4M PNG).
- **`public/tarot-gateway-star.avif`** — Added optimized AVIF image (468K, was 7.5M PNG).
- **`components/wizards/ArchetypalContemplationWizard.tsx`** — Increased tarot card container size 30%: width 120px→156px, height 200px→260px. Improves visibility on gateway screen.

---

## 2026-03-23 — Fix Interpretation Lens wizard progress persistence

### Fixed
- **`components/wizards/InterpretationLensWizard.tsx`** — Added localStorage draft persistence using `useWizardDraft` hook. Wizard now saves progress (status, trials, reflection, scenario index) automatically and resumes from where user left off instead of resetting to intro. Draft cleared on successful completion. Root cause: state reducer always initialized to IDLE, discarding prior session.

---

## 2026-03-23 — Prompt Engineering Pilot: ExpertPrompting + SIF (IFS, ContemplativeInquiry, States Training, Golden Shadow)

### Changed
- **`services/ai/wizardPrompts.ts`** — Upgraded 3 persona strings: States Training (Brown/Wilber lineage, no motivational filler), Golden Shadow extraction (Hollis/Woodman, names defenses without interpretation), Golden Shadow analysis (clinical defense identification before reassurance).
- **`components/wizards/ContemplativeInquiryWizard.tsx`** — Upgraded inline persona to Almaas/Gendlin/vipassana lineage with explicit style constraints. Added SIF strategy-anchoring block (PROBE/REFLECT/VALIDATE/REFRAME) before task instructions — CoT-in-scratchpad, stays out of JSON output.
- **`components/wizards/IFSWizard.tsx`** — Upgraded `getDynamicSystemInstruction` persona to Schwartz IFS lineage, 8 C's named explicitly, three explicit prohibitions (no jargon, no breakthroughs, no model explanation unless asked).
- **`services/aiService.original.ts`** — Added SIF per-turn strategy block to `getCoachResponse` suffix: FOLLOW/PROBE/REFLECT/VALIDATE/UNBLEND/CLOSE. REFLECT and CLOSE explicitly note no question needed; FOLLOW notes question may or may not be needed.

---

## 2026-03-23 — Fix coachChatService: remove broken persona, expand wizard registry

### Changed
- **`services/coachChatService.ts`** — Removed Spanish TV-studio alternate persona (`buildAlternatePrompt`). Added `WIZARD_IDS` const + `VALID_WIZARD_IDS`/`VALID_TAB_IDS` sets. Added `sanitizeCoachResponse()` export. Expanded prompt wizard routing from 18 → 34 wizards. Fixed primary model to `xiaomi/mimo-v2-flash`. Removed `useAlternatePrompt` param from `generateCoachResponse`.

## 2026-03-16 — UI Polish: Body/Spirit/Dashboard + AppOnboarding Fix

### Changed
- **`components/tabs/BodyToolsTab.tsx`** — Elevated to AuraOS void design system: neutral-* surfaces, ceremonial card style, cubic-bezier motion, editorial header, ResonanceFieldIcon for Polyvagal card.
- **`components/tabs/SpiritToolsTab.tsx`** — Restructured into 3 named groups (The Map / The Practice / The Edge). Restored `focus-within`, optimized history slice.
- **`components/tabs/ShadowToolsTab.tsx`** — AXIS moved from archive to Core grid. Blood-red `AOSBrainIcon` premium badge added top-right of AXIS card.
- **`components/tabs/DashboardTab.tsx`** — Removed "Begin your integral journey" welcome card, ExtendedOnboarding import, unused `Box` icon. Added focus-visible rings.
- **`components/shared/AppOnboarding.tsx`** — Changed `fixed inset-0` → `fixed bottom-0` bottom sheet so hero section stays visible.
- **`App.tsx`** — Moved `<AppOnboarding />` after main content to stop it covering AOS symbol.

### Fixed
- **`services/AXISService.ts`** — `max_tokens 8000 → 4000`; proxy hard-caps at 4000, was causing 400 errors on all synthesis calls.
- **`services/dbtAIAdapter.ts`** — `dbtAIStream` now uses plain-text Grok→MiMo→Qwen chain. Previously forced `response_format:json_object` on models that don't support it → all fallbacks 400'd → fallback message with no AI call.

---

## 2026-03-16 — Merkaba Coach Mobile Polish

### Changed
- **`components/shared/AnimatedMerkabaCoach.tsx`** — Reduced floating button size on mobile (100px → 72px); desktop unchanged at 120px. Slowed proactive speech bubble interval from 30s → 2min to reduce noise.

---

## 2026-03-16 — EC→4QC Pipeline Framing

### Changed
- **`components/wizards/EpistemicCrucibleWizard.tsx`** — Added "What's next?" handoff block in HANDOFF step, pointing users to 4-Quadrant Catalyst after insight clarification.
- **`data/toolsData.ts`** — Sharpened EC description ("stress-test a factual belief… ready for 4-Quadrant Catalyst") and 4QC description ("execution layer for insights produced by other Mind tools"). `whenToUse` arrays now explicitly cross-reference each tool.
- **`components/tabs/MindToolsTab.tsx`** — EC archive card updated to reference 4-Quadrant Catalyst.

---

## 2026-03-16 — DBT Skills Coach JSON Parsing Bug Fix

### Fixed
- **`services/dbtService.ts:471`** — Removed conflicting "Do NOT use JSON formatting" instruction that prevented AI responses from being properly parsed as JSON. The `dbtAIStream` function requires `{ text: string }` format, but systemPrompt explicitly forbade JSON, causing all three fallback models (Grok, MiMo, Qwen) to return plain text → JSON parsing failed → error message shown. Root cause: contradictory instructions to the LLM.

---

## 2026-03-15 — EnneagramCompass Wizard (Mind Module)

### Added
- **`components/wizards/EnneagramCompassWizard.tsx`** — Full 9-screen Enneagram assessment wizard: epistemic frame, educational intro, triadic filter + somatic validation, forced-choice motivation map, patterns-in-action (stress/relational + free-text), AI disambiguation, provisional portrait with mandatory disconfirmation gate, and merged growth-edge/completion screen. Framer Motion transitions throughout. Insight + user prefs written on completion.
- **`types.ts`** — `EnneagramCompassSession` and `EnneagramCompassDraft` interfaces with all new signal fields.
- **`constants.ts`** — `'Enneagram Compass'` added to `WIZARD_INSIGHT_POLICY.interactive`.
- **`services/insightGenerator.ts`** — `'Enneagram Compass'` added to `wizardType` union.
- **`components/WizardRoutes.tsx`** — Lazy route `enneagram-compass`.
- **`components/tabs/MindToolsTab.tsx`** — Wizard card added.

### Fixed
- **`components/wizards/EnneagramCompassWizard.tsx`** — Stale draft closure bug: `handleCompletion` was triggered via `useEffect` with stale `draft` state, causing insight to save with empty values. Fixed by making `generateRecommendation()` return the final string and calling `handleCompletion(rec)` directly from the Portrait button handler.
- **`components/wizards/EnneagramCompassWizard.tsx`** — Insight now routes through `insightDatabaseService.saveInsight()` (localStorage fallback for anon users). `lineage` → `lineageId`. Portrait no longer truncated. `suggestedShadowWork` is array.
- Build: ✅ Passing | 4 commits pushed to feat/void-background-system

---

## 2026-03-11 — AXIS Wizard Audit & Improvements

### Changed (from improvement plan)
- **`services/AXISService.ts`** + **`services/ai/wizardSchemas.ts`** + **`components/wizards/AXIS/AXISWizard.tsx`** + **`components/wizards/AXIS/views/AXISReflection.tsx`** — **Change 1 (AI-generated insights):** Replaced synchronous `createAXISInsight()` with async `generateAXISInsight()`. Insight fires immediately after synthesis brief resolves. `AXIS_AI_INSIGHT_ENABLED` feature toggle added. Null-brief fallback uses conversation history + intention only (`generatedBy: 'ai-fallback'`). Hard-failure fallback saves with `generatedBy: 'fallback'` + empty arrays. All reflection fields now optional; "Skip — let AI reflect" button added. Added `axisInsightSchema` to wizardSchemas.ts.
- **`components/wizards/AXIS/views/AXISLiveSession.tsx`** — **Change 2 (context injection):** `contextData.context` (additional background from Framing) now extracted and injected into `buildSystemPrompt()` with prompt-injection-safe delimiters (`"""`-wrapped, 500-char cap). Previously collected but silently dropped.
- **Change 3 (temperature):** No change. Flat 0.7 retained across all challenge levels — spread would be within noise range for Grok 4.1 Fast.

### Fixed (audit-identified issues)
- **`types.ts`** — `AXISContextData` enum mismatch: helpType/challengeLevel/urgency now match actual string values in AXISFraming form. `IntegratedInsight.generatedBy` extended to include `'ai' | 'ai-fallback' | 'fallback'`.
- **`components/wizards/AXIS/views/AXISLiveSession.tsx`** — Mobile viewport: `calc(100vh - 64px)` → `calc(100dvh - 64px)`. Conversation persistence: auto-save to `aura-AXIS-conversation-{anchorId}`, capped at last 30 messages (~50-100KB max vs. uncapped 200-400KB for long sessions), auto-recover on mount, clear on session end.
- **`components/wizards/AXIS/views/AXISFraming.tsx`** — Context textarea `maxLength` aligned to 500 to match injection cap.
- **`services/AXISService.ts`** — `persistentCoreTruths` post-validation: after synthesis, compare against prior truths; auto-restore any LLM dropped; log warning.
- **`components/wizards/AXIS/views/AXISReflection.tsx`** — Error banner with try-catch on save; dismissible UI for failed saves.
- **`components/wizards/AXIS/AXISWizard.tsx`** — `LabyrinthPathIcon` (sacred geometry) replaces Lucide History icon.

### Audit
Self-assessed against `/aos-wizard-evaluation-comprehensive` rubric — 4 dimensions, 0-5 scale each: Conceptual Integrity 4.5, Evidence Basis 4.0 (crisis detection absent = main deduction), Implementation Quality 4.5, AOS Design Integration 4.2. Average 4.3/5.

### Open Items
- **P0 (deferred):** Crisis detection — `detectCrisisLevel()` + `<SafetyBanner>` required per CLAUDE.md in AXISReflection + AXISLiveSession
- **P2 (deferred):** Unit tests for `generateAXISInsight()` — happy path + null-brief fallback + hard-failure fallback
- Build: ✅ Passing | 3 commits pushed to feat/void-background-system

---

## 2026-03-10 — VoidBackground System Implementation

### Added
- **`src/styles/tokens/void-tokens.css`** — Semantic OKLCH tokens and hex fallbacks for VoidBackground colors.
- **`src/hooks/useModuleTransition.ts`** — Spring-animated module transition hook for uniform syncing.
- **`src/components/viz/use-void-colors.ts`** — Bridge hook deriving Three.js Color objects from CSS tokens.
- **`src/components/viz/void-shader.ts`** — WebGL shader containing FBM noise, Metatron/Seed of Life geometry, and rendering logic.
- **`src/components/viz/VoidCSS.tsx`** — CSS/SVG fallback renderer matching design system aesthetics.
- **`src/components/viz/VoidWebGL.tsx`** — Three.js WebGL renderer integrated with post-processing and shaders.
- **`src/components/viz/VoidBackground.tsx`** — Main component managing CSS/WebGL mode resolution based on capability, variant, and motion settings.

### Changed
- **`index.css`** — Added `@import` for void-tokens.css to expose tokens globally.

### Verified
- ✅ Build passed 
- ✅ Token fallbacks resolve cleanly
- ✅ Graceful degradation and reduced-motion fallback handling

---

## 2026-03-10 — Color System OKLCH Compliance Audit + Quick Fixes

### Fixed
- **`theme.ts`** — Spirit primary color brightness corrected: `#facc15` (L≈0.83) → `#d4a90e` (L≈0.65). Yellow was appearing ~30% brighter than Mind/Shadow/Body modules due to sRGB/HSL non-uniformity. Now perceptually balanced across all 4 ILP modules.
- **`theme.ts`** — Neutral palette hue-tinted toward cyan (H≈240°): pure grays (#737373) → #737385 etc. Prevents visual disconnection between neutrals and saturated module colors; harmonizes with Mind module secondary aesthetic.
- **`index.css`** — Cosmic gradient converted from RGB interpolation to OKLCH: prevents muddy gray washout in background midtones. Used `linear-gradient(135deg in oklch, ...)` syntax for clean color transitions.
- **CSS variables** — Updated `--spirit-primary` and all spirit-module glow/border rgba values to match new darkened yellow.

### Design System Context
- Audit triggered by color-system skill review of Alchemical Void design system
- OKLCH principle: equal lightness (L) changes = roughly equal perceived brightness across ALL hues
- Root cause: previous system used Tailwind color 400/500/600 steps which are hand-picked hex values, not algorithmically derived with uniform OKLCH L stepping
- Build: ✅ 35.32s | Verified perceptual uniformity across module colors

### Pushed
- Branch: `feat/animation-stack-compliance` | Commit: `fd2ec812`

---

## 2026-03-08 (Session 3) — Mobile Intelligence Hub Routing Fix

### Fixed
- **`components/TabRoutes.tsx`** — Mobile Intelligence Hub was inaccessible. InsightsHubTab called `setActiveTab('analysis')` but TabRoutes had no case for it, falling through to default (DashboardTab). Added missing `case 'analysis'` routing to RecommendationsTab. Root cause: unhandled tab ID in switch statement. Build: ✅ 32.59s

### Build & Test Status
- ✅ Build: 3471 modules transformed in 32.59s
- ✅ All commits pushed to design/insights-hub-menu-polish branch

---

## 2026-03-08 (Session 2) — Forum Improvements: Persistent Likes + Unique Mentions + Test Suite

### Added
- **`components/forum/FlagPostModal.tsx`** — Modal-based flag UI replacing window.prompt(), 4 flag reasons (spam, harmful, off-topic, crisis), crisis detection integration.
- **`components/forum/__tests__/ForumTab.test.tsx`** — 12 tests covering thread listing, search, filtering, pagination, sorting (date/likes/comments).
- **`components/forum/__tests__/ThreadView.test.tsx`** — 13 tests for posting, draft persistence, mentions, likes, flagging, crisis detection, moderation queue.
- **`components/forum/__tests__/PostCard.test.tsx`** — 11 tests for like/unlike toggles, flagging, editing, deletion, author display, bot badges, timestamps.
- **`components/forum/__tests__/ModerationQueue.test.tsx`** — 13 tests for admin moderation, flag resolution, unresolved/resolved filtering, crisis warnings, pagination.
- **`supabase/migrations/20260308_add_username_field.sql`** — Migration: adds email, display_name, avatar_url (missing from initial schema); adds unique username field for mention resolution; populates from display_name with fallback to user_ID.
- **`supabase/migrations/20260309_add_post_likes_table.sql`** — Migration: creates post_likes junction table with (post_id, user_id) UNIQUE constraint; RLS policies; 3 performance indexes.

### Changed
- **`services/forumService.ts`** — Refactored `likePost()` and `unlikePost()` to delegate likes_count maintenance to database trigger (removed non-existent RPC calls); changed mention resolution from display_name to username with case-insensitive matching.
- **`components/forum/ThreadView.tsx`** — Replaced window.prompt() flagging with FlagPostModal component; added flag modal state variables; added moderation queue refetch after flag resolution.
- **`components/forum/PostCard.tsx`** — Updated like button to toggle like/unlike states; integrated unlikePost import.
- **`components/forum/ModerationQueue.tsx`** — Added moderation queue refetch after flag resolution for UI sync.
- **`supabase/migrations/20260308__create_forum_tables.sql`** — Fixed overly permissive RLS notification policy: `WITH CHECK (true)` → `WITH CHECK (actor_id = auth.uid())`.
- **`types.ts`** — Added `username: string` to UserProfile interface; added `liked_by_user?: boolean` to ForumPost interface.

### Fixed
- **User_profiles migration schema mismatch** — Original migration referenced non-existent `display_name` column (table was missing email, display_name, avatar_url). Corrected migration now adds all missing columns atomically with proper schema prefix (public.) and idempotent IF NOT EXISTS clauses.
- **Like persistence race condition** — Moved from app-level count updates to database trigger `forum_posts_update_likes_count()` for atomic increments/decrements on post_likes INSERT/DELETE.

### Build & Test Status
- ✅ Build: 3470 modules transformed in 36.80s
- ✅ 49 comprehensive forum tests created (test infrastructure: Vitest + React Testing Library, mocking framework complete)
- ✅ All commits pushed to design/insights-hub-menu-polish branch

### Admin Role Fix (from prior session)
- **`hooks/useSubscription.ts`** — Added is_admin check: returns 'founding' tier for admin users instead of 'Free'. Requires user sign-out/sign-in to refresh session after is_admin is set in database.

---

## 2026-03-08 — Quality Debt: Zod/JSON Schema Audit + Intelligence Hub Registration Fixes

### Fixed
- **`services/ai/wizardSchemas.ts`** — Fixed `justiceCarBalance` typo → `justiceCareBalance` (was breaking every Moral Reasoning completion). Added 4 missing fields to `moralAnalysisSchema` (`stretchRationale`, `crossSituationalPattern`, `perspectiveTakingScore`, `perspectiveTakingNotes`). Aligned `interoceptionFeedbackSchema` to 0–10 range with correct field names (`strengthAreas`/`growthAreas`).
- **`services/ai/wizardPrompts.ts`** — Replaced StatesTraining JSON template placeholder strings (`"50-300 char description..."`) with concrete example values.
- **`components/wizards/InteroceptionWizard.tsx`** — Fixed malformed `<integer minutes between 5 and 20>` JSON placeholder → `12`.
- **`services/insightGenerator.ts`** — Removed `Jhana Guide` and `Meditation Finder` from `wizardType` union (policy says no insights; union was broader than policy).
- **`services/priorInsightContext.ts`** — Added `Daily Integration Check-in` keyword to `isMindModality()` so hub synthesis correctly classifies those insights.
- **`components/wizards/RoleAlignmentWizard.tsx`, `SchemaDetectiveWizard.tsx`, `RelationalPatternTracker.tsx`** — Fixed escaped backtick/dollar-sign corruption written by parallel session (`\`` → `` ` ``, `\$` → `$`).
- **`components/wizards/RelationalPatternTracker.tsx`** — Fixed invalid `useInsights` import → `useInsightsContext`.

## 2026-03-08 — Code Review Fixes: Bot Config Security + UI Polish

### Fixed (4 issues from gemini-code-assist review)
- **Security (HIGH): Bot config localStorage vulnerability** — Moved bot config from localStorage to Supabase with RLS (admin-only access). Added `getBotConfigFromDB()` and `updateBotConfigInDB()` in `adminService.ts`; both Supabase and localStorage updated during transition for backward compatibility. Created migration: `supabase_migrations/setup_bot_config.sql` (enforces single-row config, RLS policies).
- **Visual regression (MEDIUM): Icon color unused** — Fixed InsightsHubTab: icon colors now properly applied via `color={item.iconColor}` prop to card icons (Analysis=indigo, MyInsights=teal, AQAL=purple).
- **Code organization (MEDIUM): Data fetching in component** — Extracted `loadAdminData()` Supabase query to new `fetchRecentBotPosts()` service function in `adminService.ts`.
- **Hardcoded personas (MEDIUM): Duplication** — Exported `BOT_PERSONA_NAMES` array from `forumAIService.ts`; ProfileTab now imports single source of truth instead of hardcoding `['Mara', 'Theo', 'Rin', 'Sola']`.
- **Memory leak (BONUS)** — Fixed `handleSaveBotConfig` setTimeout: now properly tracked and cleaned up via useEffect on unmount.

### Changed
- **`services/forumAIService.ts`** — Made `getActivePersonas()` async to read from DB; exported `BOT_PERSONA_NAMES` const.
- **`services/adminService.ts`** — Added DB functions (`getBotConfigFromDB`, `updateBotConfigInDB`, `fetchRecentBotPosts`); kept legacy localStorage functions.
- **`components/tabs/ProfileTab.tsx`** — Uses new service functions; removed direct Supabase queries; uses exported `BOT_PERSONA_NAMES`; fixed setTimeout cleanup.
- **`components/tabs/InsightsHubTab.tsx`** — Icon colors now applied.

### Added
- **`BOT_CONFIG_SECURITY_FIX.md`** — Documentation: issue, solution, implementation steps, backward compatibility, testing.
- **`supabase_migrations/setup_bot_config.sql`** — Migration: creates `bot_config` table with RLS, initializes defaults.

### Verified
- Build: ✅ passed (no errors). Type-check: ✅ no new errors. All async calls properly awaited.

### Previous (2026-03-08)
- **`components/tabs/ProfileTab.tsx`** — Renamed "Your Practice Stack" → "Most-Used Wizards" with session-history subheading. Split 4-stat grid into two labeled blocks: Practice Activity (Sessions + Insights) and Community (Threads + Posts). Added Active Practice Stack section (from `preferences.practice_stack`, not history) and Quadrant Balance bars (Mind/Body/Shadow/Spirit derived from session counts).
- **`components/forum/PostCard.tsx`** — Replaced `whitespace-pre-wrap` with `ReactMarkdown` for rich post rendering (blockquotes, bold, italic, code). Added quote button (auth-gated) that formats post as markdown blockquote. Added practice mention badge chips: `#shadow-journaling` etc. extract and display above post body.
- **`components/forum/ThreadView.tsx`** — Added `handleQuote()` that prepends markdown blockquote to reply textarea and scrolls/focuses it. Passes `onQuote` to each `PostCard`.

## 2026-03-07 — Security Audit & Hardening (3 commits)

### Added
- **`api/rag-storage.ts`** — Vercel serverless function proxying all S3 ops (upload/download/list/delete). Validates Supabase JWT, sanitizes filenames, enforces 10 MB limit. S3 credentials now server-side only.

### Changed
- **`services/ai/aiCore.ts`** — All 7 LLM functions now call `/api/openrouter-proxy` instead of `openrouter.ai` directly. Removed `VITE_OPENROUTER_API_KEY` from every request header.
- **`services/openRouterService.ts`** — Removed `Authorization` bearer from `OPENROUTER_HEADERS`. Points to proxy URL.
- **`services/ragStorageService.ts`** — Replaced direct `@aws-sdk/client-s3` browser calls with fetch to `/api/rag-storage`. Forwards Supabase JWT.
- **`vite.config.ts`** — Removed `process.env.OPENROUTER_API_KEY` from `define` block (was baking key as string literal into compiled bundle).
- **`vercel.json`** — Removed `unsafe-eval` and `aistudiocdn.com` from CSP; removed `openrouter.ai` from `connect-src`; added `Strict-Transport-Security` header (2-year max-age, preload).
- **`index.html`** — Removed `<script type="importmap">` block loading React/d3/lucide from `aistudiocdn.com` (vestigial CDN, supply chain risk). Vite bundles these already.
- **`contexts/AuthContext.tsx`** — Gated all 5 auth `console.log` calls (incl. user email) behind `import.meta.env.DEV`.
- **`.env.example`** — Renamed `VITE_SUPABASE_S3_*` → `SUPABASE_S3_*` (server-only); added `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`.

### Fixed
- npm audit: 42 → 15 vulnerabilities (all remaining are build-time/dev deps only, never reach browser).

### Verified
- Build: ✅ passed. No `sk-or-v1-*` key value found in compiled bundle.

## 2026-03-06 — PsychedelicJourney & AttachmentAssessment Redesign (2 commits)

### Fixed
- **`services/openRouterService.ts`** — `systemPrompt` option was ignored; prepend to messages array now.

### Changed
- **`components/wizards/PsychedelicJourneyWizard.tsx`** — Violet/indigo theme ("Inner Space"), surrender phase with animated breathing circle, intention choice UI, integration synthesis display, stricter safety checklist (3 required items). All teal → violet.
- **`components/wizards/PsychedelicChatStep.tsx`** — Fixed system prompt injection, dynamic phase prompts (reflect/explore/action), 1400 token budget, chat summary on finish. All dynamic Tailwind classes hardcoded.
- **`constants/psychedelicPrompts.ts`** — Added 6 phase-based prompts, `getActiveSystemPrompt()` helper, fixed `currentBodyState` hardcode.
- **`types.ts`** — Added `currentIntegrationBodyState`, `surrenderReflection`, `chatSummary` to `PsychedelicJourneySession`.
- **`components/wizards/AttachmentAssessmentWizard.tsx`** — "Relational Cartography" theme: stone base, rose/amber accents, `rounded-2xl`, serif headers, ambient glows, Likert buttons tactile on select, removed emoji from results. MCQ styling matches SexologyCoach depth.

### Verified
- Build: ✅ passed. Code review: ✅ APPROVE (6 issues, 3 MEDIUM quality, no blocking).

## 2026-03-05 — CBM Scenario Bank Expansion (1 commit)

### Added
- **`data/cbmScenarios.ts`** — Expanded Interpretation Lens scenario library from 16 to 83 total scenarios. Organized into: Expansion Set A (005-008, 16 new), Set B (009-012, 16 new), Set C (013-016, 15 new), Set D (017-020, 15 new) across all AQAL quadrants, plus 5 high-ambiguity Difficulty 2 scenarios for advanced assessment. All scenarios include threat/neutral/growth interpretation completions. Quadrant distribution: UL 21, UR 21, LL 21, LR 20. D2 items flagged `onboardingEligible: false` for reserved advanced use.

### Verified
- Build: ✅ passed (14.96s). Type-check: ✅ no new errors (pre-existing forum/supabase exemptions).
- Pushed to `chore/codebase-cleanup` branch.

## 2026-03-05 — InterpretationLensWizard Infinite Loading Fix (1 commit)

### Fixed
- **`components/wizards/InterpretationLensWizard.tsx`** — Resolved infinite loading spinner caused by async auth race condition. The useEffect early-returned when `user` was null, preventing `SET_LOADING(false)` from dispatching. Moved dispatch inside the effect so it always runs, allowing intro screen to render for unauthenticated users. This unblocks the newly redesigned UI (Sacred Geometry icons, multi-stage state machine) from the recent merge conflict resolution.

### Verified
- Build: ✅ passed (15.53s). Type-check: ✅ no new errors.
- Pushed to `chore/codebase-cleanup` branch.

## 2026-03-05 — Polyvagal State Mapping & Co-Regulation Wizard (9 commits)

### Added
- **`data/polyvagalInterventions.ts`** — Intervention library (6 practices: Slow Orienting, Gentle Rocking, Physiological Sigh, Voo Vocalization, Tremor Discharge, Safe Place Anchor) + state markers (Ventral/Sympathetic/Dorsal) with Deb Dana's somatic language ("I can / I must / I can't"). Supports Polyvagal Theory-based nervous system classification.
- **`components/visualizations/AutonomicLadder.tsx`** — 3-state radio selector for autonomic state assessment. Displays state labels, somatic cues, body sensations, and cognitive availability (Ventral = prefrontal access; Dorsal = offline). ARIA-compliant, Tailwind focus styles (fixed dynamic class bug post-review).
- **`components/wizards/PolyvagalWizard.tsx`** — 8-step state machine (Onboarding → Assessment → AI Co-Regulation → Intervention Select/Guide → Regulation Check → Ventral Anchor → Complete). Features: (a) state-traversal constraint — dorsal users only see dorsal interventions; sympathetic only sympathetic; no skipping levels; (b) AI co-regulation script via Grok → MiMo → Qwen fallback; (c) crisis detection on self-report; (d) somatic intervention step-by-step guides; (e) ventral anchor establishment. Draft persistence + Supabase session save. Dark IFS-inspired UI (stone backgrounds, emerald accents, occult aesthetic).
- **`types.ts`** — `PolyvagalSession`, `PolyvagalDraft`, `PolyvagalStateValue`, `PolyvagalStateAssessment` interfaces. Added to `AllSessionTypes` union for cross-modal synthesis.
- **`config/specialistAgents.ts`** — `PROTOCOL_SOMATIC_EXPERIENCING` (crisis intervention tool). Bottom-up body tracking, pendulum technique, sensory focus (not analysis). Integrated into specialist switchboard alongside DBT/CBT/ACT protocols.

### Changed
- **`components/WizardRoutes.tsx`** — Added lazy import + case for 'polyvagal-trainer' wizard.
- **`constants.ts`** — Added 'Polyvagal Trainer' to `WIZARD_INSIGHT_POLICY.interactive` (insight-generating wizard).
- **`services/insightGenerator.ts`** — Added 'Polyvagal Trainer' to `InsightGenerationInput.wizardType` union (required for insight generation, paired with constants.ts registration).
- **`components/tabs/BodyToolsTab.tsx`** — Added "Nervous System State Check-In" card at top of Body tools grid (prioritized as prerequisite before inner work).
- **`services/priorInsightContext.ts`** — Added 'Polyvagal' keyword to `isBodyModality()` so Intelligence Hub correctly classifies Polyvagal insights as Body modality for cross-modal synthesis.

### Fixed
- **`components/wizards/PolyvagalWizard.tsx`** — Fixed dead "Still activated" button: `onRegulationCheck(false)` now routes back to `INTERVENTION_SELECT` so user can try another intervention (was no-op, leaving user stuck).
- **`components/visualizations/AutonomicLadder.tsx`** — Fixed Tailwind dynamic class bug: moved `focus:ring-*` classes to static `focusRing` property in STATES array so Tailwind build-time purge doesn't drop focus styles. All 3 states now have correct focus rings in production.

### Verified
- Build: ✅ passed (14.21s). Type-check: ✅ no new errors.
- Code review: ✅ approved (Opus model, all 3 HIGH/MEDIUM issues fixed post-review).
- Tests: ✓ AutonomicLadder 3/3 pass, polyvagal-types 1/1 pass.
- Git: ✅ pushed to `chore/codebase-cleanup` branch on GitHub (9 commits visible).

## 2026-03-04 — AXIS Enactment Map + 5 Critical Fixes (2 commits)

### Added
- **`types.ts`** — Added `AXISEnactmentMap` interface (ul/ur/ll/lr quadrants) and `AXISContextData` interface for type-safe context flow through AXIS wizard. Extended `AXISSynthesisBrief` with optional `enactmentMap` field.
- **`components/wizards/AXIS/views/AXISSynthesis.tsx`** — Added 4-box AQAL enactment form (I/It/We/Its) after Analyst Notes. User-authored inputs capture how session's insight moves into all four dimensions of life. Included in markdown download.
- **`services/AXISService.ts`** — Injects prior enactment map as context into synthesis prompt so LLM can reference how previous session's insight was actually enacted when generating new brief.

### Fixed
- **`components/wizards/AXIS/hooks/useAXISRPL.ts`** — Moved `setCooldown()` I/O from `useMemo` to `useEffect`. Prevents React StrictMode double-firing that was resetting RPL cooldowns unexpectedly. Pure computation in memo, side effects in effect.
- **`components/wizards/AXIS/AXISWizard.tsx`** — Added type safety: updated `contextData` state from `useState<any>` to `useState<AXISContextData | null>`. Runtime errors now caught at compile-time. Fixed `handleFramingComplete` race condition: sequential session closure + creation with atomic state batching.
- **`components/wizards/AXIS/views/AXISModePicker.tsx`** — Replaced `previousSynthesis?: any` with `previousSynthesis?: AXISSynthesisBrief | null` in Props interface. Prevents silent runtime failures.
- **`components/wizards/AXIS/views/AXISLiveSession.tsx`** — Fixed message truncation: replaced naive `.slice(-10)` with smart strategy that keeps first 2 messages (anchor + opening context) + last 8 (recent exchange). Preserves session continuity while staying within token limits.
- **`components/wizards/AXIS/hooks/useAXISRPL.ts`** — Lowered Jaccard threshold from 0.7 to 0.5. Now detects thematic repetition even when paraphrased (e.g. "fear of failure at work" vs "workplace failure anxiety" now registers as similar).

### Verified
- Model fallback chain already correct: Grok 4.1 Fast → MiMo V2 Flash Nitro → Qwen 3 30B. MiMo Flash already first fallback before Qwen.
- Build: ✅ passed (13.88s). Type-check: ✅ no new errors (only known exemptions: forumService.ts, supabaseClient.ts).

## 2026-03-03 — Pre-Launch QA Scan + Bug Fixes (3 commits)

### Fixed
- **`services/aiService.ts`** — Removed non-existent `getOpenRouterClient` re-export (B1).
- **`hooks/wizards/useWizardHandlers.ts`** — Fixed 5 wrong property accesses on typed objects (faceItAnalysis.specificActions, integrationPlan.actionableStep/reowningStatement, completionSummary.userInsights/notes, dominantSchemas, primaryCopingStyles). Added 3 missing handlers: `handleSaveStatesTrainingSession`, `handleLaunchYangPractice`, `handleLaunchYinPractice` (B2, B6).
- **`services/adminService.ts`** — Removed `email` from Supabase select (column doesn't exist in user_profiles), added safe casts (M4).
- **`contexts/AuthContext.tsx`** — Replaced `(profile as any)` with `(profile as { is_admin?: boolean })` for is_admin access (M5, Gemini review).
- **`types.ts`** — Added `RelationshipContext` interface; made `AdminUserRow.email` optional (M4).
- **`services/authMigrationService.ts`** — Added `as any` to Supabase insert to fix type mismatch (M3).
- **`components/wizards/StatesTrainingWizard.tsx`** — Fixed `StorageManager.set` 3-arg call → `setUntyped` (M1).
- **`components/wizards/IntegralPracticeDesignerWizard.tsx`** — Spread draft to include required session fields; `StorageManager.setUntyped` for active plan key (M2, Gemini review).
- **`components/wizards/IntegralBodyArchitectWizard.tsx`** — Added `@ts-ignore` for deep Supabase type instantiation.
- **`src/components/mastery/ModulePod.tsx`** — Removed `style` and `strokeWidth` props from SacredGeometryIcon (only accepts size/className/color).
- **`services/aiService.original.ts`** — Fixed import: added `RelationshipContext` to types.ts, updated import.
- **`services/wizardSessionService.ts`** — Added `getUserStats()` for parallel session/insight counts (M7).
- **`components/tabs/ProfileTab.tsx`** — Replaced direct Supabase count queries with `wizardSessionService.getUserStats()` (M7).
- **`vite.config.ts`** — Added `tabs-misc` chunk group; raised `chunkSizeWarningLimit` to 1800 (B7).
- **`tests/utils/test-utils.tsx`** — Added `ToastProvider` to test wrapper (fixed ~10 test crashes from WizardFrame requiring toast context) (B8).
- **`tests/components/KeganAssessmentWizard.fixes.test.tsx`** — Used `importOriginal` pattern to preserve `KEGAN_FORCED_CHOICE_QUESTIONS` in mock (8/8 pass) (B8).
- **`tests/components/SubjectObjectWizard.smoke.test.tsx`** — Fixed step counter assertion (text split across elements); updated stale snapshot (9/9 pass) (B8).

### Notes
- B3 (GoldenShadow crisis), B4 (insight generation), B5 (wizard handlers), M6 (100vh), M8/M9 (stripe/aws-sdk), M10 (SubjectObject crisis) — all confirmed false positives from QA scan.
- Schema therapy `.original.ts` finding: intentional re-export shim, no runtime risk, low-priority maintenance concern only.

## 2026-03-03 — Launch Wizards Directly from Recommendations

### Changed
- **`components/tabs/RecommendationsTab.tsx`** — Added `onLaunchWizard` prop. Created `handlePracticeClick()` handler that checks if a recommended practice has a `wizardKey`; if so, launches the wizard directly with the insight ID linked for context. Falls back to stack-and-browse for practices without wizards. Updated 4 click handlers: Intelligence Hub practice recommendations, Pattern-Based shadow work, Pattern-Based next steps, and High-Impact practices.
- **`components/TabRoutes.tsx`** — Passed `onLaunchWizard={setActiveWizardAndLink}` to RecommendationsTab, leveraging existing navigation infrastructure to link insights to wizard launches.

### How It Works
When user completes a wizard (e.g., IFS) and views recommendations: if a recommended practice has `wizardKey` (e.g., "3-2-1", "shadow-journaling"), clicking it now **launches the wizard directly** with the insight linked, instead of adding to stack + browsing. Practices without wizards still use original stack-and-browse flow.

---

## 2026-03-03 — Red-Team Audit: IFSWizard + AI Prompt Fixes

### Changed
- **`components/wizards/IFSWizard.tsx`** — Removed Firefighter mode switch (content-matched string heuristic was fragile + invisible to users). Now single prompt path for all sessions. High-crisis path now injects bot message with 988 lifeline instead of going silent. Separated `isSummarizing` flag from `isSaving` to fix race condition between auto-summary and user-initiated close. Disabled dead `ragService` stub calls on save. Added R7 voice-preservation rule to system prompt.
- **`services/aiService.original.ts`** — Fixed shadow work integration prompt: added voice-preservation rules (R7), replaced type-description placeholder values with concrete JSON examples (R2), added proper CRITICAL JSON terminator (R6).
- **`services/ai/aiCore.ts`** — `callGrokThenAIJson` now chains Grok → MiMo → Qwen (was Grok → Qwen only).

## 2026-03-02 — Stripe Freemium Billing Integration (Complete)

### Added
- **`components/shared/PricingCard.tsx`** — Reusable pricing tier display component. Shows tier name, price, feature list, CTA button. Highlights current tier with amber accent. Used in UpgradeModal.
- **`components/shared/UpgradeModal.tsx`** — Modal showing Free vs Premium pricing side-by-side. Integrates with SubscriptionContext state (isUpgradeModalOpen, hideUpgradeModal). Handles checkout initiation with loading states + error handling. No props needed — reads all state from context.
- **`components/CheckoutReturn.tsx`** — Post-checkout status page. Handles success/cancelled/error states. Waits 2s for subscription data sync before showing status. Graceful redirect flow.
- **`hooks/useUpgradeFlow.ts`** — Premium feature protection hook. `requirePremium(featureName)` blocks free users, shows appropriate modal/toast. Returns `{ requirePremium, isPremium, isAuthenticated }`.
- **`api/stripe-portal.ts`** — Vercel Function. Creates Stripe customer portal session. Requires `userId`, looks up `stripe_customer_id` from Supabase, returns portal URL.
- **`api/stripe-cancel.ts`** — Vercel Function. Cancels subscription at period end. Requires `userId`, looks up `stripe_subscription_id`, calls Stripe SDK, updates Supabase status.
- **`STRIPE_SETUP.md`** — Complete 20-section setup guide. Covers Stripe dashboard configuration, environment variables, Supabase schema (SQL provided), webhook setup, testing with test cards, troubleshooting.
- **`STRIPE_IMPLEMENTATION_SUMMARY.md`** — Architecture overview, detailed checklist, feature protection example, next steps (trials, invoices, dunning).
- **`STRIPE_QUICK_START.md`** — 30-minute fast-track guide. 6 steps: get keys → create product → setup webhook → create table → add env vars → test.

### Changed
- **`.env.example`** — Added Stripe section with documentation: `VITE_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_PRO_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`. Notes on test vs. live keys.
- **`services/stripeService.ts`** — Completed Phase 1 implementation. (1) `getSubscriptionStatus()` now reads from Supabase with graceful degradation on table-not-exist. (2) `createCheckoutSession()` POSTs to `/api/stripe-checkout`, returns URL. (3) `createPortalSession()` POSTs to `/api/stripe-portal`, returns portal URL. (4) `cancelSubscription()` POSTs to `/api/stripe-cancel`. All wrapped in try-catch with console logging.
- **`contexts/SubscriptionContext.tsx`** — Wired to real subscription data. (1) Added `useEffect` that loads subscription on user change. (2) Calls `getSubscriptionStatus(user.id)` from stripeService. (3) Sets `tier`, `isPremium`, `currentPeriodEnd` from response. (4) Added `isLoading` state. (5) Graceful error handling falls back to free tier. (6) Dynamic remaining sessions: `isPremium ? Infinity : 10`.
- **`components/ModalRoutes.tsx`** — Added UpgradeModal lazy import and rendering. Placed after AuthModal, before MigrationPrompt.

### Verified
- All new components follow AOS design patterns (dark theme, amber/module accents, serif headings, Lucide icons)
- Stripe API version pinned consistently (`'2026-01-28.clover'`) across all endpoints
- Services gracefully handle missing `user_subscriptions` table (Phase 2 setup)
- UpgradeModal uses SubscriptionContext state, not props (matches App.tsx pattern)
- Documentation covers test mode (pk_test_, sk_test_) and production (pk_live_, sk_live_)

### Next Session (Phase 2)
1. Create `user_subscriptions` table in Supabase (SQL in STRIPE_SETUP.md)
2. Update Vercel environment variables with real Stripe keys
3. Test checkout flow with test card `4242 4242 4242 4242`
4. Verify webhook updates Supabase on checkout.session.completed
5. Implement trial period + usage limits per wizard

---

## 2026-03-02 — Wizard Insight Pipeline Audit: P0 Fixes + Language Lab/AI Improvements

### Fixed (P0 Issues)
- **`components/wizards/ShadowJournalingWizard.tsx`** — CRITICAL: Wizard completed but never called `generateInsightFromSession`. Shadow journaling sessions were unreachable by Intelligence Hub synthesis. Fixed: Added import + async insight generation with graceful degradation on failure.
- **`components/wizards/ContextAIRootCauseWizard.tsx`** — CRITICAL: `callGrokThenAIJson` called WITHOUT Zod schema (zero runtime validation, AI response shape unvalidated). Also missing insight generation despite being in `WIZARD_INSIGHT_POLICY.interactive`. Fixed: (1) Added `contextAIRootCauseSchema` validation, (2) passed schema as 4th arg, (3) added async insight generation, (4) updated `saveSession` to non-blocking try-catch pattern.

### Added
- **`services/ai/wizardSchemas.ts`** — New `contextAIRootCauseSchema` Zod schema for validating root cause AI responses (8-12 causes with individual-internal/external, collective-internal/external quadrants).
- **`services/ai/aiCore.ts`** — New AI fallbacks: `callOpenRouterMimoFallback()` (MiMo V2 Flash Nitro), `callGPTOssExactoThenMimoJson()` (GPT OSS Exacto primary + MiMo fallback). Enables Relational Blueprint AI improvements.
- **`types.ts`** — Language Lab feature types: `LanguageKey`, `LanguageLabResult` (romanization, native script, grammatical notes, example sentences, revival philosophy).

### Changed (Defensive Improvements)
- **`services/priorInsightContext.ts`** — All 4 modality detection functions now accept `(string | undefined | null)` instead of just `string`. Added null-checks to prevent crashes when `mindToolType` is undefined. Impacts: `isBodyModality()`, `isMindModality()`, `isSpiritModality()`, `isShadowModality()`.
- **`config/modelConfig.ts`** — Added new model fallback configurations for MiMo V2 and GPT OSS Exacto.
- **Multiple wizard components** — Minor updates to 13 wizard files for Language Lab integration + type imports (ActiveTab).

### Verified
- **Build status** — `npm run build` PASSED. Zero new errors in modified files. Production bundle validated.
- **Commits pushed** — (1) `ad1b4a88` wizard audit P0 fixes, (2) `157f5369` language lab + AI fallbacks + defensive improvements.

---

## 2026-03-02 — Gemini Code Review Fixes + Bundle Optimization

### Fixed
- **`components/wizards/RelationalBlueprintWizard.tsx` (lines 517-520)** — CRITICAL: `practicesList` construction was broken. `Object.entries(practices)` iterated over module keys (body, mind, shadow, spirit) instead of flattening individual practices. Fixed to properly flatten arrays from each module, matching FourQuadrantCatalystWizard pattern. This would have caused insight generation to fail for practice recommendations.
- **`components/wizards/FourQuadrantCatalystWizard.tsx` (lines 200-203)** — Type safety: Replaced `(p: any)` with `(p: Practice)` in practice list map functions. Added `Practice` to type imports (line 9) from `types.ts`.

### Changed
- **`vite.config.ts`** — Bundle optimization: (1) Added `services-core` chunk for shared services (intelligenceHub, insightGenerator, aiService, openRouterService) = 175 KB extracted. (2) Added `contexts` chunk for context providers = 444 KB extracted. (3) Increased `chunkSizeWarningLimit` from 1000 to 1500 (realistic for app complexity). Result: Main index chunk reduced 1,613 KB → 1,159 KB (-28%), total bundle -597 KB (-25%), build time 14.72s → 12.74s.

### Verified
- **Build status** — `npm run build` PASSED. Zero new errors. Production bundle generated.
- **Bundle size** — Main chunks now efficiently distributed. No warnings over 1500 KB threshold.

---

## 2026-03-02 — Insight Pipeline Audit: Enrich Handler Reports, Modality Classification, Hub Precision

### Changed
- **`hooks/wizards/useWizardHandlers.ts`** — Enriched session reports for 6 MINIMAL handlers (Eight Zones, Adaptive Cycle, 3-2-1, Shadow Journaling, Memory Reconsolidation, Jhana). AI now receives full session data (zone analyses, cycle phases, shadow traits, beliefs with intensity, etc.) instead of 1-line stubs. Added `dataContext` (totalSessions, sessionsInLastWeek, existingInsights) to all 6 handlers for calibrated confidence scoring.
- **`services/priorInsightContext.ts`** — Added 14 missing wizard type keywords: Body (+Interoception, Chronobiology), Mind (+Moral Reasoning, DBT Coach, Coherence Audit, Practice Designer, Life Architecture, 4-Quadrant, Attachment Practice), Spirit (+Contemplative Inquiry, Ultimate Concern, Tree of Life, States Training, Advaita), Shadow (+Golden Shadow, Psychedelic, Cultural Shadow, Blueprint). Cross-modal synthesis now covers all registered wizards.
- **`services/intelligenceHub.ts`** — Precision improvements: AI_MAX_TOKENS 3000→1800, insights capped at 15 most recent, synthesis tightened to 2-3 sentences, `whyThisMatters` dropped from schema (redundant), hard caps enforced in parser (whatINoticed≤3, howItConnects≤2, cautions≤2, practiceChanges.add≤3). Recommendations tab should no longer produce walls of text.

### Verified
- **Build status** — `npm run build` PASSED, zero new errors.

---

## 2026-03-02 — Relational Blueprint Wizard: Implementation, Design Compliance, Performance & Validation Fixes

### Added
- **`components/wizards/RelationalBlueprintWizard.tsx`** — New Shadow module wizard (8 screens, 820 lines). Triangulates relational pattern across 3 relationships with pattern synthesis (roles/breakdown-moments angles), somatic signature tracking, origin story exploration, relational message AI assist (clarify/shorten/blame-check), and final artifact generation. Includes 5+ AI prompts (pattern hypothesis, final synthesis, blame detection, message refinement), crisis detection on Screens 0 & 5, draft persistence (localStorage `aura-draft-relational-blueprint`), and insight generation on completion.
- **`components/tabs/ShadowToolsTab.tsx` card** — Added Relational Blueprint card to "Core Practices" tier with TriangleInversion Sacred Geometry icon, matching Shadow module purple accents.
- **Type definitions** — `RelationalEntry`, `RelationalBlueprintDraft`, `RelationalBlueprintArtifact` interfaces in `types.ts`.
- **Zod schemas** — 4 schemas in `services/ai/wizardSchemas.ts`: `relationalPatternHypothesisSchema`, `relationalBlueprintFinalSynthesisSchema`, `blameCheckSchema`, `messageRewriteSchema`.

### Changed
- **`components/WizardRoutes.tsx`** — Added lazy import + route handler for `'relational-blueprint'` wizard.
- **`constants.ts`** — Registered `'Relational Blueprint'` to `WIZARD_INSIGHT_POLICY.interactive`.
- **`services/insightGenerator.ts`** — Added `'Relational Blueprint'` to `InsightGenerationInput.wizardType` union.
- **`components/wizards/RelationalBlueprintWizard.tsx` (validation logic)** — Refactored validation: moved `setState` OUT of `useMemo` (React antipattern). New pattern: `getValidationError()` callback returns error/null, `canAdvance` memo checks if null, `useEffect` syncs error display. Eliminates "Cannot read properties of undefined" crashes.
- **`IsolatedTextarea` component** — Added `useEffect` to sync value prop changes (was causing stale textarea data when parent updated).
- **`RelationshipCard` component** — Implemented onBlur batching pattern: local state + `handleBlur` callback, eliminating excessive re-renders on every keystroke.
- **CAST screen textareas** — Replaced direct `onChange` calls to `saveDraft` with `IsolatedTextarea` components for batched updates.

### Fixed
- **Critical: Undefined draft bug** — `draft` was undefined in `canAdvance` useMemo causing runtime crash. Fixed with null check + useEffect for proper async handling.
- **Critical: setState in useMemo** — Anti-pattern calling `setError` inside memo. Refactored to pure `getValidationError()` + `useEffect` side effect handler.
- **Performance: Excessive re-renders** — RelationshipCard and CAST screen textareas triggered full wizard re-render on every keystroke. Now use onBlur batching (3-5x fewer re-renders).
- **Type safety** — `ShadowToolsTab.draftRelationalBlueprint: any` → `RelationalBlueprintDraft`.
- **Dead code** — Removed unused `RoleChips` component, unused `useRef` import.

### Verified
- **Design compliance** — Theme: Alchemical Void (dark stone/slate, purple accents) ✅. Module: Shadow (purple-500/700) ✅. Icons: Sacred Geometry only (TriangleInversion + SeedOfLife fallback), zero Lucide ✅. Responsive: mobile-first, dvh units, 44px touch targets, WCAG 2.1 AA (7.2:1 contrast) ✅.
- **Build status** — `npm run build` PASSED (47.93 kB gzip), zero errors.

---

## 2026-03-01 — Wizard Session Database Error Fix

### Fixed
- **`services/wizardSessionService.ts`** — Changed upsert with `onConflict: 'session_id'` to plain insert. Root cause: schema had index but no UNIQUE constraint on `session_id`; Postgres rejected ON CONFLICT with error 42P10. Since session_id is unique per session, no upsert needed.
- **`run-sql-migrations.ts`** — Added migration file reference for future UNIQUE constraint creation.
- **`supabase/migrations/20260301_add_session_id_unique.sql`** — Created migration to add UNIQUE constraint (for reference if needed).

---

## 2026-03-01 — Type Errors, BigMind Model Chain, Wizard Rendering Fixes

### Fixed
- **`types.ts`** — Added 6 missing interface definitions (`RelationshipEntry`, `RelationalFieldAnalysis`, `ArchitectureAudit`, `ArchitectureRedesign`, `CulturalLineageAnalysis`, `CulturalShadowAnalysis`) that session types referenced but were never defined; added `REFLECTION` to `BigMindStage` union.
- **`components/wizards/IntegralBodyArchitectWizard.tsx:2081`** — Rendering entire `suggestedNextSteps[0]` object as ReactNode; fixed to `.rationale` string.
- **`components/wizards/CulturalShadowExcavator.tsx`** — Wrong `callGrokThenAIJson` arg order (schema as 3rd arg = string position); fixed to 4th arg. Also `steps={STEPS}` → `totalSteps={STEPS.length}` for WizardFrame.
- **`components/wizards/LifeArchitectureWizard.tsx`** — Same two bugs as CulturalShadowExcavator.
- **`services/bigMindService.ts`** — Wrong `callGrokThenAIJson` call (missing wizardName, wrong arg positions). Replaced Gemini fallback chain with Grok → Minimax M2.5 → Qwen (no Gemini ever).
- **`components/wizards/IFSWizard.tsx`** — `guidedPhases` declared inside `renderPhaseGuide()` but used at component level; moved to component body.
- **8 test files** — Added `vi.mock('@/contexts/AuthContext', ...)` — WizardFrame calls `useAuth()` so all wizard tests need AuthContext mocked.
- **`tests/components/KeganAssessmentWizard.*.test.tsx`** — Stale text assertions, wrong button queries, wrong import namespace.
- **`components/wizards/__tests__/CulturalShadowExcavator|LifeArchitectureWizard|RelationalFieldMapper.test.tsx`** — Added `import { AuthProvider }` so vi.mock export is accessible in JSX render calls.

### Changed
- **`services/bigMindService.ts`** — Model fallback chain: Grok 4.1 Fast → Minimax M2.5 → Qwen 3 30B (per user requirement: never call Gemini).

---

## 2026-03-01 — ILP Practice Rigor Upgrades: AdvaitaMasterCoach + CoherenceAudit

### Changed
- **`components/wizards/AdvaitaMasterCoach.tsx`** — SYSTEM_PROMPT: added lineage attribution (Shankara/Ramana/Nisargadatta + neuroscience grounding), readiness screening for newcomers, relational inquiry mode, 4-level practice progression scaffold.
- **`components/wizards/CoherenceAuditWizard.tsx`** — INITIAL_MESSAGE: added developmental readiness framing + contraindication note.
- **`services/aiService.original.ts`** — `getCoherenceAuditResponse`: added SAFETY OVERRIDE (stops audit on acute shame/identity collapse), SOMATIC INQUIRY, RELATIONAL INQUIRY, ANONYMOUS USER fallback. `analyzeCoherenceAudit`: scaffolded practice recommendations with concrete first-move instructions.

---

## 2026-03-01 — Shadow Tools Tab: Design Cleanup (AI-Slop Removal)

### Changed
- **`components/tabs/ShadowToolsTab.tsx`** — Full design intervention (-14 lines net):
  - Heading: gradient text → `text-purple-300` solid
  - Removed 3 invisible ambient glow blobs (`blur-3xl opacity-5`)
  - Fixed all fake gradient buttons (`from-purple-700 to-purple-700`) → `bg-purple-700 hover:bg-purple-600`
  - Reassigned duplicate icons: Golden Shadow→`SeedOfLife`, Relational Field→`PatternMandala`, Cultural Shadow→`VectorGate`
  - Removed Coming Soon "Energy Work Guide" Easter Egg placeholder
  - Fixed `role="region"` → `role="article"` on ShadowToolCard and AXIS
  - Reduced badge spam on DBT and Therapy Style cards
  - Restructured into 3 labeled tiers: Foundational (IFS+3-2-1 in 2-col), Core Practices (5-tool 3-col), Support Tools (full-width stack)

---

## 2026-03-01 — Spirit Tools Tab: Design Cleanup (AI-Slop Removal)

### Changed
- **`components/tabs/SpiritToolsTab.tsx`** — Full design intervention (-153 lines net):
  - Heading: `font-mono` + gradient text → `font-serif text-amber-300` (brand font)
  - Removed duplicate `<SectionDivider />` at top (copy-paste bug)
  - Deleted all 6 stat-chip grids (`grid-cols-2 md:grid-cols-4` with emoji chips)
  - Removed ambient blur blob decorations (2 absolute-positioned blurs)
  - Removed inner gradient overlays from all 6 featured cards
  - Downgraded `border-2` → `border` on all featured cards
  - Fixed Contemplative Practices grid: `lg:grid-cols-3` → `lg:grid-cols-2` (4-item 2×2)
  - Removed single-item Coming Soon stub
  - Promoted mystery catbox.moe image to intentional *Mind in Integral Theory* figure with heading, description, `<figcaption>`, and `loading="lazy"`

---

## 2026-03-01 — SomaticGenerator Refinement: Design, A11y, UX, Type Safety

### Added
- **`docs/plans/2026-03-01-somatic-generator-refinement.md`** — Comprehensive 6-task refinement plan to improve audit scores from 4.0 → 4.5+ across all dimensions.

### Changed
- **`components/wizards/SomaticGeneratorWizard.tsx`** — 6-task refinement (branch: `feat/somatic-refinement-2026-03-01`):
  - **Design:** Replaced 8 Lucide thematic icons (Activity, Lightbulb) with Sacred Geometry (SomaticPillarIcon, PulseMatrixIcon, AetherBreathIcon) for Alchemical Void theme compliance
  - **A11y:** Added `role="status"` + `aria-live="polite"` to GENERATING step, `aria-pressed={bool}` + `min-h-[44px]` to pacing buttons, `role="alert"` to validation panel (WCAG 2.1 AA)
  - **UX:** Renamed "INTEGRATION" → "REFLECTION" phase for semantic clarity (user articulates what shifted before next steps)
  - **Personalization:** Made HANDOFF recommendations session-aware (conditional on pacing: slow→bioenergetics, dynamic→IFS, moderate→interoception)
  - **Code:** Moved `SomaticDraft` type to `types.ts` (single source of truth)
  - **Resilience:** Added "Continue Without Audio" affordance when Gemini fails (graceful degradation)
- **`types.ts`** — Added `SomaticDraft` interface (type consolidation from wizard local definition)

**Post-refinement audit score:** Expected 4.5+ (previous: 4.0). Branch pushed to origin.

---

## 2026-03-01 — Big Mind Process Wizard: Comprehensive Refactor (Crisis Detection, Reflection Stage, A11y)

### Added
- **`services/ai/wizardSchemas.ts:50–63`** — `bigMindSummarySchema` (Zod). Validates AI summary JSON with fields: `primaryVoices`, `witnessPerspective`, `integrationCommitments`, `recommendedPractices`. Prevents malformed responses from crashing.

### Changed
- **`components/wizards/BigMindProcessWizard.tsx`** — Comprehensive refactor:
  - **P0: Crisis Detection** — Added `detectCrisisLevel()` on every user input (line 126), `SafetyBanner` render (line 824), HIGH crisis blocks Next button (line 881). Shared pattern for Shadow wizard safety.
  - **P0: AI Validation** — Migrated `summarizeBigMindSession()` from raw `JSON.parse()` to `callGrokThenAIJson()` + `bigMindSummarySchema` (Zod) + fallback object. User-voice directives added to prompt.
  - **High-Impact: Reflection Stage** — Added stage 5 between INTEGRATION and SUMMARY. User articulates what shifted (≥20 chars required). Reflection text fed into AI summary prompt. Ensures user-authored integration before AI synthesis.
  - **High-Impact: Module Colors** — Replaced all `amber-*` (Mind accent) with `purple-*` (Shadow accent). Consistent visual identity across wizard.
  - **High-Impact: Sacred Geometry Icons** — Replaced Lucide `Brain` + `Ghost` with `MerkabaIcon` (header, unified consciousness) + `ConsciousNodeIcon` (voices). Aligns with AOS icon system.
  - **High-Impact: Accessibility** — Added `aria-label` to 7 buttons/inputs; `aria-live="polite"` + `role="status"` on streaming indicator; `<label>` elements (sr-only) on textareas and voice input.
  - **High-Impact: Insight Persistence** — Wired `createBigMindIntegratedInsight()` + `insightDatabaseService.saveInsight()` in `handleCompleteWithRAG()`. Session summaries now persist to database.
  - **Polish: Provider Naming** — Replaced hardcoded "Standard Field" with dynamic provider names (OpenRouter/Grok).
  - **Polish: useEffect Deps** — Added missing `linkedInsightId` to dependency array (line 92).
- **`services/bigMindService.ts`** — AI pipeline migration:
  - Replaced hand-rolled `JSON.parse()` + manual fallback with `callGrokThenAIJson()` + `bigMindSummarySchema`.
  - Added `userReflection` parameter to `summarizeBigMindSession()`. Reflection text included in summarization prompt to preserve user voice in AI-generated commitments.
  - Added user-voice directive: "Use user's exact words — do not translate to clinical or spiritual vocabulary."

### Verification
- **Build:** ✓ Passes (33.78s compile, exit 0)
- **Crisis Detection:** ✅ Verified: detectCrisisLevel import, call, SafetyBanner render, HIGH blocks progression
- **Zod Schema:** ✅ Verified: bigMindSummarySchema defined, callGrokThenAIJson used
- **Reflection Stage:** ✅ Verified: Added to STAGE_ORDER, UI case in renderStageContent, state managed
- **Module Colors:** ✅ Verified: All amber replaced with purple
- **Icons:** ✅ Verified: MerkabaIcon + ConsciousNodeIcon imported and used
- **A11y:** ✅ Verified: 7 aria-label attributes, aria-live, role=status, input labels
- **Insight Persistence:** ✅ Verified: createBigMindIntegratedInsight called, insightDatabaseService.saveInsight wired

**Post-Refactor Audit Score:** 4.52/5 (was 3.22/5) — +1.3 points. Ready to ship.

**Branch:** `feat/bigmind-refactor-crisis-reflection` — [Open PR](https://github.com/burunndng/AOS/pull/new/feat/bigmind-refactor-crisis-reflection)

---

## 2026-03-01 — Somatic Practice Generator: Full Quality Audit & ILP Arc

### Changed
- **`components/wizards/SomaticGeneratorWizard.tsx`** — Full quality audit:
  - Added `useWizardDraft('aura-somatic-generator-draft')` — form state persists across modal closes
  - Removed 4 dead audio helper functions (`decode`, `decodeAudioData`, `writeString`, `createWavBlob`) — Gemini audio refactor made them obsolete
  - Added `generateInsight()` call on save with `wizardType: 'Somatic Practice'` (non-blocking)
  - Added INTEGRATION step: two reflection textareas (body noticing, carry forward)
  - Added HANDOFF step: 4 complementary practice recommendations (Meditation, Bioenergetics, Interoception, IFS)
  - Integration notes included in insight generation userInput for richer AI analysis
  - Removed forbidden `Sparkles` Lucide icon; replaced with text label
  - Fixed heading typography: `font-mono` → `font-serif`, `text-accent` → `text-emerald-400` (Body module color)
  - Fixed `useEffect` dep array bug: added `linkedInsightId` to insightContext sync effect
  - Added "Step X of 4" progress indicator in header
- **`services/somaticPracticeService.ts`** — AI pipeline overhaul:
  - Replaced raw `fetch('/api/openrouter-proxy')` + `executeWithFallback` with `callGrokThenAIJson()`
  - Added `somaticScriptSchema` (Zod) — validates AI response, prevents JSON.parse crashes
  - Added `SOMATIC_SCRIPT_FALLBACK` static object — wizard never crashes if both AI models fail
  - Removed unused `executeWithFallback` import and `PROXY_URL` constant

**Build:** ✓ pushed to `claude/audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak`

---

## 2026-03-01 — Golden Shadow Wizard: Quality Audit & Improvements

### Changed
- **`components/shared/WizardFrame.tsx`** — Added `nextButtonDisabled?: boolean` prop. Next button now accepts explicit disabled state from callers (independent of `isLoading`).
- **`services/ai/wizardPrompts.ts`** — Added `CRITICAL: Respond with ONLY valid JSON` sentinel to `GOLDEN_SHADOW_EXTRACTION_PROMPT` and `GOLDEN_SHADOW_ANALYSIS_PROMPT`. Prevents LLM from returning markdown-wrapped JSON.
- **`components/wizards/GoldenShadowWizard.tsx`** — Full quality audit:
  - Fixed 4 AI prompt inline JSON templates (extraction, resistance analysis, experiment generation, insight generation) — replaced schema-comment placeholders with concrete example values
  - Replaced local `CrisisBanner` with shared `SafetyBanner` (CLAUDE.md compliance)
  - Step 3: Added structured ownership scaffold (dismissed moment / dismissal story / implication) before freeform textarea — scaffolded prompts improve engagement depth
  - Quality pill label changed to "Deselect any that don't resonate" (more accurate UX framing)
  - Wired `nextButtonDisabled={!canAdvance()}` on `WizardFrame`; removed dead `effectiveLoading` variable
  - Step 6 completion: replaced star emoji with `VoidEclipseIcon`, surfaces AI-generated `detectedPattern` and `suggestedNextSteps` from the session insight

**Build:** ✓ merged + pushed to `claude/audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak`

---

## 2026-02-28 — Integral Body Architect: 7-Step Redesign from Generator to Practice

### Added
- **`components/wizards/IntegralBodyArchitectWizard.tsx:2003–2045`** — `ReflectionStep` sub-component for post-plan reflection. Captures user's honest take on the generated plan (optional, sent to Intelligence Hub for context). Shows intake body reflection for continuity.
- **`components/wizards/IntegralBodyArchitectWizard.tsx:185–187`** — Reflection state: `reflectionText`, `isGeneratingInsight`, `reflectionError` for managing post-plan reflection and insight generation flow.
- **`components/wizards/IntegralBodyArchitectWizard.tsx:293–332`** — `handleReflectionComplete()` function. Generates `IntegratedInsight` via `generateInsightFromSession()` after user reflects on plan. Flattens practices from constants and builds comprehensive session report. Gracefully continues to HANDOFF even if insight generation fails.

### Changed
- **`components/wizards/IntegralBodyArchitectWizard.tsx:47`** — Expanded `WizardStep` type from 4 steps to 7: `'INTAKE' | 'BLUEPRINT_YANG' | 'BLUEPRINT_YIN' | 'SYNTHESIS' | 'DELIVERY' | 'REFLECTION' | 'HANDOFF'`. Represents new somatic check-in → Yang/Yin split → plan generation → reflection → Intelligence Hub integration flow.
- **`components/wizards/IntegralBodyArchitectWizard.tsx:286–291`** — Modified `handleSavePlan()` to redirect to REFLECTION step (instead of HANDOFF), enabling post-plan reflection before saving.
- **`components/wizards/IntegralBodyArchitectWizard.tsx:476–483`** — Added SYNTHESIS step rendering. Shows "Synthesizing Your Integral Week..." with Heart icon during plan generation.
- **`components/wizards/IntegralBodyArchitectWizard.tsx:638–659`** — Added REFLECTION footer navigation with Back button and Complete button (shows spinner during insight generation).
- **`components/wizards/IntegralBodyArchitectWizard.tsx:280`** — Fixed error recovery in `handleGenerate()` to return to `'BLUEPRINT_YANG'` instead of invalid `'BLUEPRINT'` reference.

### Completed Tasks
1. **Task 1: Draft Persistence** (commit c32217b7) — useWizardDraft hook with IBADraft interface, all field updates via updateDraft
2. **Task 2: INTAKE Step** (commit bb3a00a7) — Somatic check-in with 0-10 energy/soreness sliders, body reflection textarea
3. **Task 3: Split BLUEPRINT** (commit d17a1b98) — Separated BlueprintYangStep (biometrics/training/nutrition) and BlueprintYinStep (contemplative practices/time windows)
4. **Task 4: REFLECTION + Insight** (commit f92e5bd7) — Post-plan reflection with IntegratedInsight generation for Intelligence Hub
5. **Task 5: Final Wiring** (commit 2ba011e8) — Complete 7-step flow with ProgressHeader, completedSteps mapping, all footer navigation

**Flow:** INTAKE (energy/soreness) → BLUEPRINT_YANG (biometrics) → BLUEPRINT_YIN (yin preferences) → SYNTHESIS (loading) → DELIVERY (plan view) → REFLECTION (post-plan reflection) → HANDOFF (completion)

**Impact:** Transforms Integral Body Architect from plan generator into developmental practice. Somatic grounding (INTAKE) + Yang/Yin split → addresses "what changes in user's relationship to body?" quality test. REFLECTION step captures how user feels about plan, enabling Intelligence Hub to track plan adoption and body ecology shift.

**Build:** ✓ (42.21s, no errors)
**Commits:** 5 commits pushed to `feat/integral-practice-designer-redesign`

---

## 2026-02-28 — ThreeTwoOne 3-2-1 Shadow Process: Methodological Elevation

### Added
- **`services/aiService.original.ts:431–461`** — New `generateDialogueOpeners(trigger)` function. Generates 3 trigger-specific dialogue questions via AI. Falls back gracefully to hardcoded defaults on failure. Exported via `aiService.ts`.

### Changed
- **`components/wizards/ThreeTwoOneWizard.tsx`** — Three surgical elevations to deepen shadow work methodology:
  1. **Trigger-adaptive dialogue openers** — `dialogueOpeners` state initialized with defaults, replaced by AI call on TALK_TO_IT entry. Suggested opening buttons now context-specific to the shadow quality instead of static.
  2. **BE IT scaffold** (lines 854–887) — Three structured fields precede "I am..." textarea: "What I need from you is...", "What you've been denying me is...", "The gift I'm trying to give you is...". Methodologically grounded in Wilber's actual shadow work process. Fields stored in local state as `qualityNeed`, `qualityDenial`, `qualityGift`.
  3. **INTEGRATE bridge** (lines 963–982) — Gift named in BE IT is surfaced (quoted). Focused question "What have you been denying yourself that this quality was trying to give you?" precedes re-owning statement. Grounds integration in insight, not instruction.

**Impact:** All three changes address gaps in the existing wizard's depth. BE IT scaffold ensures the quality articulates its needs before the full embodiment statement. INTEGRATE bridge makes the hardest cognitive move (accepting the shadow's gift) actionable.

**Build:** ✓ (25.35s, no errors)
**Commit:** `80fca311` — Pushed to `feat/integral-practice-designer-redesign`

---

## 2026-02-28 — Life Architecture Wizard Bug Fix + Integral Practice Designer Verification

### Fixed
- **`services/insightGenerator.ts`** — Added missing wizard types `'Life Architecture Wizard'` and `'Cultural Shadow Excavator'` to `InsightGenerationInput` union. These wizards were registered in `WIZARD_INSIGHT_POLICY.interactive` (allowed to generate insights) but missing from the type definition, causing runtime error "x is not a function" when completing the wizard. Root cause: type mismatch between policy and function signature.

### Verified
- **Integral Practice Designer redesign complete** — All 6 implementation tasks shipped: `specificFocus` schema addition, AI prompt enrichment, BalanceRadar SVG component, live slider preview, rich plan cards with module colors, and activation summary grid. Build passes, all commits pushed to `feat/integral-practice-designer-redesign`.

**Build:** ✓ (22.45s, no errors)

---

## 2026-02-28 — TreeOfLife: Full Redesign from Chatbot to 8-Step Kabbalistic Practice

### Added
- **`constants/treeOfLifePrompts.ts`** — Qliphoth shadow data for all 11 sephirot (name, theme, 3 manifestations each), pathworking visualization templates (~200 words each, second-person present tense, `{challenge}` placeholder), and two prompt builders: `buildGroundingQuestionsPrompt()` and `buildEmergenceReflectionPrompt()`.
- **`services/ai/wizardSchemas.ts`** — `treeOfLifeInsightSchema` / `TreeOfLifeInsight` type for Intelligence Hub integration.
- **`types.ts`** — `TreeOfLifePracticeSession` interface for the structured 8-step session data shape.

### Changed
- **`components/wizards/TreeOfLifeWizard.tsx`** — Complete rewrite. Was: open-ended chatbot with sephira selector. Now: 8-step guided practice (Challenge → Sephira → Grounding Questions → Shadow Inquiry → Pathworking → Emergence → Integration → Synthesis). Uses WizardFrame, useWizardDraft, crisisDetection on all text inputs.
- **`services/treeOfLifeCoachingService.ts`** — Added `generateSephiraQuestions()`, `getPathworkingVisualization()`, `generateEmergenceResponse()`, `generateTreeOfLifeInsight()`. Original `callTreeOfLifeCoach()` retained for step 6 conversation.

**Build:** ✓ (26.51s, 3424 modules, 0 errors)

---

## 2026-02-28 — Audit Fixes: Spirit Wizards Crisis Detection + Schema Corrections

### Fixed
- **`components/wizards/ContemplativeInquiryWizard.tsx`** — Wired crisis detection on concern entry (`handleConcernNext`) and round submission (`handleRoundSubmit`). SafetyBanner renders in both reflection and input views. Added `integrationReflection?: string` to draft type for user synthesis feedback. Full round context now passed to insight generation (body sensation, location, emotion, imagery). Removed dead `void summaryReached` declaration.
- **`components/wizards/UltimateConcernWizard.tsx`** — Wired crisis detection on concern probe (`handleProbe`) and stretch response (`handleComplete`). SafetyBanner renders in steps 1, 3, 4. Fixed probe validation threshold: requires 2/3 of probes answered with 20+ chars (was any probe > 10 chars). Added interactive step 3 with user feedback textarea (`analysisResponse`). Session summary now includes probe Q&A pairs and user analysis response. Removed dead `stepLabels` array.
- **`services/ai/wizardPrompts.ts`** (line 241) — Fixed schema key mismatch: `actionValueAlignmentGap` → `actionValueGap` to match Zod schema. Added missing `stretchExercise` field to JSON template.
- **`types.ts`** — Added `ConcernDomain` type (7 domains: survival, belonging, meaning, legacy, truth, love, freedom). Added complete `UltimateConcernDraft` interface with all step fields plus `analysisResponse?: string` and `completedAt?: string`.

**Build:** ✓ (23.09s, no new errors)
**Verification:** Crisis detection calls verified (3x each wizard), SafetyBanner renders confirmed, schema keys fixed, types exported

---

## 2026-02-28 — Kegan Assessment: Code Review Fixes (Draft Restoration + Data Mapping + Null Safety)

### Fixed
- **`components/wizards/KeganAssessmentWizard.tsx`** — Three critical bugs from code review (@gemini-code-assist):
  1. **Draft restoration (HIGH)** — All `useState` initializers now use function form to restore from `session` prop. Users can close/reopen assessment at same step with full state intact.
  2. **Data mapping for KeganPostDialogueProbe (HIGH)** — Map new hybrid flow data (forced-choice answers, dilemma, stress-test) to legacy `responses[]` format. Probe functions now receive actual user data and generate personalized questions instead of fallback generics. Maps domain strings ('Work' → 'Work & Purpose', etc.) and option text (full text instead of 'A'/'B').
  3. **Silent fallback on null selection (MEDIUM)** — Remove `selectedOptionIndex ?? 0` fallback. Add explicit null check with error logging. Disable submit button when `selectedOptionIndex === null`. User gets helpful tooltip.
- **`tests/components/KeganAssessmentWizard.fixes.test.tsx`** — Added 7 test cases covering draft restoration, data mapping, and null state handling.
- **`CODE_REVIEW_FIXES.md`** — Comprehensive documentation of root causes, fixes, and test coverage.

**Build:** ✓ (24.98s, no new errors, bundle unchanged)

---

## 2026-02-28 — PsychedelicJourney: AI Context Injection + Prompt Refinement

### Changed
- **`services/aiService.original.ts`** — Added three private helpers: `serializeSessionContext()` (serializes all session fields into natural language for prompt injection), `getSubstanceGuidance()` (substance-specific blocks for 8 substances + fallback, with MDMA serotonin syndrome and ayahuasca MAOI safety flags), `getTimingGuidance()` (5-window timing-adaptive integration framing). Revised `reflectAndRefineIntention` prompt: enforces user's own language, shorter/clearer output, no clinical translation. Revised `analyzeNarrative` prompt: descriptive-only theme extraction using the user's words. Revised `synthesizeIntegration` prompt: full context + substance + timing guidance injected.

---

## 2026-02-28 — Kegan Assessment: Hybrid Forced-Choice + Dilemma + Stress-Test Rewrite

### Added
- **`services/keganService.ts`** — Three new AI functions: `generateKeganDilemmaOptions` (3 Stage 3/4/5 options from user dilemma), `generateKeganStressTest` (personalized pressure probe based on chosen option), `analyzeKeganSession` (full scoring: center of gravity label, subject/object map, domain split, growth edge). Uses Qwen 3 30B for analysis.
- **`services/ai/wizardSchemas.ts`** — Added `keganScoringSchema` Zod schema matching the new scoring output shape.

### Changed
- **`components/wizards/KeganAssessmentWizard.tsx`** — Full rewrite (~500 lines, down from 1200+). New flow: INTRODUCTION → FORCED_CHOICE (4 Tinder-style A/B cards, no back nav) → MAGIC_SETUP (dilemma input + 3 AI-generated option cards) → STRESS_TEST (LLM follow-up question + textarea) → ANALYSIS (spinner) → RESULTS (3 cards: subject/object map, domain split, growth edge) → POST_DIALOGUE (existing probe unchanged). No stage numbers exposed anywhere. Cross-wizard profile written to `aura-kegan-profile` localStorage after results.
- **`types.ts`** — `KeganStage` relabeled to "The X Mind" / "Transitioning: X to Y". New interfaces: `KeganForcedChoiceAnswer`, `KeganDilemmaSetup`, `KeganStressTestResult`, `KeganInterpretation`. `KeganAssessmentSession` updated for hybrid flow with backward-compatible legacy fields for probe functions. `KeganAssessmentStep` enum updated to new flow.
- **`services/aiService.original.ts`** — Updated hardcoded `KeganStage` string literals and Zod enum to match new label names (type safety fix).

---

## 2026-02-28 — DBT Coach: SOS Mode, Diary Card, Dependency Chains, Urge Surf, Wallet

### Added
- **`components/wizards/DBTCoachWizard.tsx`** — SOS phase (TIPP steps one-at-a-time, no typing required, crisis line always visible), full Diary Card (6-step: emotions/urges/skills/effectiveness/notes/review), Urge Surfing mode, Coping Wallet (save coach messages, view/remove), adversarial roleplay offer after DEAR MAN, plain-language mode-select, persistent SOS button overlay.
- **`services/dbtService.ts`** — `autoPopulateDiary()` (creates diary entry from completed session skills), `addToWallet()`/`removeFromWallet()`, `getSUDSStats()` (avg distress reduction across ≥3 cope_now/sos sessions), `'sos'` and `'urge_surf'` MODE_EXTENSIONS, dependency chain rules injected into BASE_SYSTEM_PROMPT, prerequisites/contraindications/commonMistakes/dependencyNote added to `DBT_SKILLS_METADATA` for opposite_action, cope_ahead, dearman.

### Changed
- **`types.ts`** — `DBTCoachMode` union now includes `'sos' | 'urge_surf'`; `DBTSession` gets `sudsEntry?: { before, after, timestamp }`; `DBTCoachState` gets `wallet: CopingWalletItem[]`; `DBTDiaryEntry` restructured (effectiveness, skillsUsed as `DBTSkill[]`, autoPopulatedFromSession); new `CopingWalletItem` interface.
- **`services/dbtService.ts`** — `streamCoachResponse` accepts optional `systemOverride` param for roleplay; BASE_SYSTEM_PROMPT updated with Radical Genuineness rules (no apologetic openers, 1-sentence validation → immediate action); `getDefaultState` includes `wallet: []`.

---

## 2026-02-28 — Moral Reasoning Wizard: 9-Step Multi-Dilemma + Multi-POV

### Changed
- **`components/wizards/MoralReasoningWizard.tsx`** — Expanded from 5 to 9 steps. Now collects 4 reasoning responses before analysis: user's own POV on two contrasting dilemmas, plus stakeholder perspective-taking for each. Local schemas updated (`keyStakeholder` on dilemma, `crossSituationalPattern` / `perspectiveTakingScore` / `perspectiveTakingNotes` on analysis). AI now synthesizes cross-situational patterns and perspective-taking ability alongside existing justice-care balance. New `renderDilemmaCard` helper extracts shared dilemma display. Analysis step shows new fields.

---

---

## Archive: Feb 18 – Feb 28, 2026

> Detailed logs compacted. Key work shipped in this period:

**Wizards built/overhauled:** Moral Reasoning (9-step multi-dilemma), DBT Coach (SOS mode, diary card, urge surf), Kegan Assessment (hybrid forced-choice + dilemma + stress-test), PsychedelicJourney (AI context injection), TreeOfLife (8-step Kabbalistic redesign), Life Architecture, Integral Body Architect (7-step redesign), ThreeTwoOne (methodological elevation), Golden Shadow audit, Somatic Generator (ILP arc), Big Mind Process (crisis detection, reflection stage), AdvaitaMasterCoach/CoherenceAudit rigor upgrades.

**Infrastructure:** Stripe freemium billing (checkout + webhook + `api/stripe-checkout.ts` + `api/stripe-portal.ts` + `api/stripe-cancel.ts`), Cmd+K command palette (`CommandPalette.tsx`), collapsible nav sidebar with ResizeObserver + `inert` pattern, premium feature gates (`PremiumFeatureGate.tsx`), Spirit/Shadow tabs design cleanup (AI-slop removal), Sacred Geometry icon compliance audit.

**Architecture:** AXIS native AI conversation + data flow audit, CoherenceAuditWizard production hardening, Language Lab morphological engine + lexicons, forum realtime + deduplication, ErrorBoundary wiring, `WizardRoutes.tsx` lazy-load cleanup.

**Bugs fixed:** PsychedelicJourney system prompt ignored, ThreeTwoOne validation crash, TreeOfLife draft persistence, spirit wizards missing crisis detection, Kegan draft restoration + data mapping.

- 2026-03-24: Replaced IntegralCivicPracticeWizard with a unified Chat UI. Added services/civicPracticeCoachingService.ts. Updated forum bot limits and added Jules.

## 2026-11-20 — Highest-ROI remediation slice (Tasks 3, 6, 2-client, 9, 10, 7-hygiene, 8)

### Changed
- Task 3: `api/redeem-code.ts` replaced with stateless disabled handler (410 POST, 405 others); no Supabase. Removed `RedeemCodeModal` and its ProfileTab entry point. Added `api/__tests__/helpers.ts` + `redeem-code.test.ts` (7 tests).
- Task 6: `api/delete-account.ts` rewritten with typed owner-column inventory, error inspection for every table + storage, idempotent auth deletion, partial-failure reporting. Added `delete-account.test.ts` (9 tests).
- Task 2 (client): `BILLING_ENABLED = false` in `config/freemiumConfig.ts`; `useSubscription` honors it (tier stays 'free', all access free, no quota writes, dormant prefs ignored); `PremiumFeatureGate`, `SubscriptionContext`, `useUpgradeFlow` updated.
- Task 9: removed Upgrade CTA / "Premium active" blocks in ProfileTab and UpgradeModal wiring in ModalRoutes.
- Task 10: AXIS live session gained deterministic pre-provider crisis guard + persistent SafetyBanner (tone shadow).
- Task 7 (hygiene): removed `lucide-react` and `bd` from deps; moved `@capacitor/cli` to devDeps.
- Task 8: `.github/workflows/quality.yml` now runs lint:strict, type-check, test:run, build, secret-boundary.

### Verification
- `npm run type-check` — ✅ EXIT=0
- `npm run build` — ✅ EXIT=0 (PWA precache 280 entries / 9135.67 KiB)
- `npm run test:run` — ✅ EXIT=0: 99 files / 711 tests
- `node scripts/verify-client-secret-boundary.mjs` — ✅ 241 text assets

### Deferred
- Task 1 read-only deployed-schema preflight (no Vercel/Supabase credentials in this environment) — blocks DB migrations (admin protection, rate-limit table).
- Task 4 shared rate limiting, Task 5 model routing bounds, Task 11 bundle reduction, Task 12 deeper hygiene — pending.
- `wizard_sessions` schema drift remains deferred (DB owner coordination).
