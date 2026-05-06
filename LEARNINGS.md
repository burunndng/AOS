# LEARNINGS.md Index

## Image & Media Handling

### [File format mismatches cause silent failures in browsers — 2026-04-01]
What: Files saved with wrong extension (.png containing AVIF/JPEG data) load silently in browsers but break in PWA service workers. Always verify actual format with `file` command, not just extension. AVIF compression delivers 90%+ size reduction vs PNG for large tarot/art images.
Where: `public/tarot-gateway-*.avif`, `components/wizards/ArchetypalContemplationWizard.tsx`
Reuse when: Converting large images for performance or optimizing PWA cache. Always check `file public/image.png` output before committing. Use AVIF for art/photos (preserve fidelity at small size), PNG/WebP for UI (compatibility).

---

## Wizard State Management

### [Multi-step wizards with progressive disclosure need draft persistence — 2026-03-23]
What: Wizards with >1 discrete phase (onboarding → drilling → reflection → review) must persist intermediate state to localStorage, or users closing mid-session lose progress and restart at intro. `useWizardDraft` hook + draft interface pattern.
Where: `components/wizards/InterpretationLensWizard.tsx`, `hooks/useWizardDraft.ts`
Reuse when: Building multi-phase wizards (assessment → training → reflection pattern). Always add a draft interface and useWizardDraft hook at component start. Sync state changes to draft in useEffect. Clear draft on successful completion, not on mount.

---

## Color & Design

### [OKLCH perceptual uniformity required for multi-module cohesion — 2026-03-10]
What: AOS module colors (Mind cyan/Shadow purple/Body orange/Spirit yellow) must use consistent lightness (L) values in OKLCH space, not hand-picked Tailwind hex steps. Equal L = equal perceived brightness despite different hues. Hand-picked hex (#facc15 vs #22d3ee at same step level) causes yellow to appear 30% brighter.
Where: `theme.ts` (colors.modules, theme.modules), `index.css` (CSS variables, gradients)
Reuse when: Designing multi-color semantic systems (especially spiritual/developmental frameworks) where hierarchy must be visually equal. Apply OKLCH seed values to all module primaries; derive 12-step Radix-style scales with algorithmic L stepping. Test with color-system skill.

### [RGB gradients cause muddy midtones; use OKLCH interpolation — 2026-03-10]
What: CSS `linear-gradient(135deg, #0a0a0f 0%, #14141f 50%, #0f0a14 100%)` interpolates in RGB space by default, causing gray washout in midtones. Use `linear-gradient(135deg in oklch, oklch(...) 0%, ...)` syntax for clean transitions.
Where: `index.css` .bg-cosmic gradient
Reuse when: Creating atmospheric/cosmic backgrounds with multiple color stops — always specify `in oklch` to prevent color muddy.

### [Pure gray (#737373) disconnects from saturated module colors — 2026-03-10]
What: Neutrals must be hue-tinted toward the primary module hue (e.g., cyan-tinted grays for Mind-first systems). Pure gray (C=0) alongside saturated hues creates visual tension and looks "cold". Tinting toward primary H harmonizes UI depth.
Where: `theme.ts` neutral palette (now #737385 with cyan tint instead of #737373)
Reuse when: Pairing neutral text/borders with saturated accent colors — adjust gray H to match primary module by ~5-10° tint.

## AI & Insight Generation

### [Async insight generation: fire during prior screen, reflection is enrichment not blocker — 2026-03-11]
What: In AXIS wizard, `generateAXISInsight()` fires the moment synthesis brief resolves while user is still reading synthesis screen. Insight is *typically* resolved by the time user reaches reflection — but requires a loading/pending state on reflection screen for the slow case (synthesis or insight call delayed). Reflection fields become optional enrichment: if filled, merged; if skipped, insight saves as-is.
Where: `services/AXISService.ts` (generateAXISInsight), `components/wizards/AXIS/AXISWizard.tsx` (handleSynthesisComplete + handleReflectionComplete), `components/wizards/AXIS/views/AXISReflection.tsx`
Reuse when: Multi-stage async pipelines where final output depends on an intermediate result but user attention is elsewhere. Fire second-stage during user's first-stage interaction. Always implement loading state on the receiving screen — "typically resolved" ≠ "always resolved."

### [Null-brief AI fallback needs a separate degraded prompt, not an afterthought — 2026-03-11]
What: When synthesis brief is null (crash/timeout), insight generation degrades to conversation-history-only prompt (last 10 messages + intention + anchor) — materially different from the full brief-based prompt. Mark result `generatedBy: 'ai-fallback'`, `confidenceScore: 0.5`, show user toast. Hard failure (AI call itself fails) → save with `generatedBy: 'fallback'` + empty arrays + user toast + retry button.
Where: `services/AXISService.ts` generateAXISInsight fallback branches
Reuse when: Any AI call where input data may be partially unavailable. Null input ≠ no call — write a degraded prompt for the degraded input, flag the output accordingly, and tell the user.

### [persistentCoreTruths accumulation requires post-generation validation — 2026-03-11]
What: LLM prompt says "MUST carry all prior truths forward — only add, never remove", but LLM can violate this if context is tight or token limit is hit. Post-validation (comparing prior truths case-insensitively against new truths) detects missing truths; auto-restore with warning log prevents silent data loss across sessions.
Where: `services/AXISService.ts` generateSynthesisBrief (lines 288-300)
Reuse when: Any accumulating state in AI-generated output (knowledge bases, confirmed facts, user preferences) — always post-validate against prior state even if prompt says "never remove."

### [localStorage conversation persistence: cap at last N messages to prevent size blowup — 2026-03-11]
What: Saving the full messages array for a long AXIS session (50+ turns, substantial AI responses) can hit 200-400KB per localStorage key. Recovery needs orientation, not full history. Cap at last 30 messages (`messages.slice(-30)`) before saving; full history is in React state for synthesis and only needs to survive browser crashes, not be stored indefinitely.
Where: `components/wizards/AXIS/views/AXISLiveSession.tsx` auto-save useEffect
Reuse when: Persisting any unbounded array (messages, log entries, history items) to localStorage. Set a hard cap before writing; choose the cap based on recovery purpose, not completeness.

### [useEffect + stale closure causes silent data loss in wizard completion — 2026-03-15]
What: Triggering `handleCompletion()` from a `useEffect` watching `step` changes causes the function to close over stale `draft` state. `updateDraft()` calls made just before `setStep('COMPLETION')` haven't propagated through React's state batching by the time the effect fires. Result: insight saves with default/empty values — no error thrown, silent failure.
Where: `components/wizards/EnneagramCompassWizard.tsx` (was lines 438-444)
Reuse when: Any wizard where the completion save depends on values computed in the final step. Fix: make the last async function (e.g. `generateRecommendation`) return the final value directly, then call `handleCompletion(value)` explicitly in the same async chain before navigating. Never rely on `useEffect` + state to coordinate multi-step async writes.

### [insightDatabaseService.saveInsight vs direct supabase.insert — 2026-03-15]
What: Direct `supabase.from('integrated_insights').insert()` bypasses the service layer, losing: (1) localStorage fallback for anonymous users, (2) field mapping validation, (3) consistency with how the Intelligence Hub reads insights. Also risks field name mismatches (e.g. `lineage` instead of `lineage_id`).
Where: `services/insightDatabaseService.ts` saveInsight(), `components/wizards/EnneagramCompassWizard.tsx`
Reuse when: Any wizard writing an integrated insight. Always use `insightDatabaseService.saveInsight(userId, insight)` — never raw supabase insert. Check `suggestedShadowWork` is array (not string) to match Hub schema.

### [100dvh vs 100vh: always use dvh for full-height containers on mobile — 2026-03-11]
What: `height: calc(100vh - 64px)` causes layout shift on mobile when the soft keyboard appears — the keyboard reduces viewport height but `vh` doesn't update, causing content to overflow or shift. `dvh` (dynamic viewport height) accounts for the keyboard and adjusts correctly.
Where: `components/wizards/AXIS/views/AXISLiveSession.tsx` line 401 (and any chat/full-screen component)
Reuse when: Any full-screen component with a text input on mobile (chat interfaces, wizard full-screen views). Grep for `100vh` in chat/wizard components before shipping.

## Database Patterns

### [Use database triggers for atomic counter maintenance — 2026-03-08]
What: When a junction table tracks relationships (e.g., post_likes) and you need to maintain a denormalized counter (likes_count on posts), use a trigger on INSERT/DELETE instead of app-level updates. Eliminates race conditions where insert succeeds but count update fails.
Where: `supabase/migrations/20260309_add_post_likes_table.sql`, `forum_posts_update_likes_count()` trigger function
Reuse when: Denormalizing counts for performance (querying count is faster than SELECT COUNT(*) join). Triggers guarantee atomicity; RLS policies prevent unauthorized manipulation. Use GREATEST() to prevent negative counts.

### [Migration column additions need atomic ordering — 2026-03-08]
What: When adding a UNIQUE column, first add without constraint, populate values, then add UNIQUE. Adding UNIQUE to an empty column fails or causes 500 errors in Supabase (NULL uniqueness ambiguity). Also: use `public.table_name` schema prefix for clarity, and `IF NOT EXISTS` clauses to make migrations idempotent.
Where: `supabase/migrations/20260308_add_username_field.sql` (corrected version)
Reuse when: Adding UNIQUE/NOT NULL columns to existing tables — order matters; plan ALTER stages carefully.

## UI Patterns

### [Profile stat sections need semantic grouping — 2026-03-08]
What: A single `grid-cols-4` mixing practice stats (Sessions, Insights) with community stats (Threads, Posts) is visually ambiguous. Users can't tell which numbers relate to their practice vs. forum activity.
Where: `components/tabs/ProfileTab.tsx` stats section
Reuse when: Any profile/dashboard with counts from different data domains — always group with a labeled divider.

### [Practice stack from preferences vs. session history are different things — 2026-03-08]
What: `preferences.practice_stack` is the user's *configured* stack (what they intend to do). `getTopPractices()` from `wizard_sessions` is *session history* (what they've actually done). Conflating these under "Your Practice Stack" misleads users.
Where: `components/tabs/ProfileTab.tsx`, `services/wizardSessionService.ts`
Reuse when: Showing "your practices" — decide which signal you mean and label accordingly.

### [ReactMarkdown in forum posts: use arbitrary-variant Tailwind for styling — 2026-03-08]
What: `prose prose-invert` classes work but override too much. `[&_blockquote]:...` arbitrary-variant selectors give precise control over specific markdown elements without fighting prose defaults.
Where: `components/forum/PostCard.tsx`
Reuse when: Rendering markdown in dark-themed components where prose defaults conflict with stone/slate backgrounds.

### [Quote-reply: prepend to state, don't replace — 2026-03-08]
What: `setReplyContent((prev) => quoted + prev)` preserves any text the user already typed. `setReplyContent(quoted)` would delete their draft.
Where: `components/forum/ThreadView.tsx:handleQuote`
Reuse when: Any "insert at top" pattern for text areas with existing content.

### [Linter silently modifies files after commit — 2026-03-08]
What: The auto-linter/formatter runs on file save and can modify files (imports, service functions) that weren't part of the staged changes. If you commit specific files by name and push, linter-modified files that weren't staged are left behind — causing Vercel build failures on exports that exist locally but not on GitHub.
Where: Any session where linter is active (this project always has one running)
Reuse when: Before every push — run `git status` to see unstaged modifications and stage them before pushing.

## Security

### [aiCore.ts bypass of openrouter-proxy — 2026-03-07]
What: The proxy (`api/openrouter-proxy.ts`) existed with model whitelist + rate limiting, but `aiCore.ts` still called OpenRouter directly with `VITE_OPENROUTER_API_KEY`. The proxy was never wired up.
Where: `services/ai/aiCore.ts`, `services/openRouterService.ts`
Reuse when: Auditing any service file that mentions a proxy — grep for direct external URL calls to confirm the proxy is actually used.

### [VITE_ prefix bakes value into bundle via vite.config define — 2026-03-07]
What: `vite.config.ts` `define` block with `process.env.OPENROUTER_API_KEY` compiled the raw key as a string literal into the JS bundle, independent of whether `VITE_` prefix was used in source files.
Where: `vite.config.ts:144` (now removed)
Reuse when: Checking for key exposure — always audit vite.config `define` block in addition to `import.meta.env.VITE_*` grep.

### [CDN import map was vestigial — 2026-03-07]
What: `index.html` had a `<script type="importmap">` loading React/d3/lucide from `aistudiocdn.com`. These were also in `package.json` and bundled by Vite. The import map was dead code from a prior architecture but forced `unsafe-eval` in CSP and created a supply chain risk.
Where: `index.html` (now removed), `vercel.json` CSP
Reuse when: Seeing `unsafe-eval` in CSP — first check if an import map or dynamic import is actually needed before assuming it's unavoidable.

# LEARNINGS.md Index

## By Category

### Testing
- [AuthContext mock required for all wizard tests](#authcontext-mock) — WizardFrame calls useAuth(); all wizard tests fail without vi.mock AuthContext
- [vi.mock export must be imported to use in JSX](#vimock-import) — Mock factories define exports but JSX still needs import statement
- [mockReset:true wipes mock implementations between tests](#mockreset) — Use mockReturnValue in beforeEach or simplify tests

### AI Service Integration
- [callGrokThenAIJson arg order](#callgrok-args) — 3rd arg is string (geminiModel, ignored), schema is 4th — easy to pass schema as 3rd by mistake
- [types.ts has no imports — inline AI response types](#types-no-imports) — Define matching interfaces manually; no imports in types.ts

### React Patterns
- [useState inside JSX IIFE violates Rules of Hooks](#usestate-iife) — Never use hooks inside IIFE in JSX; lift to component top
- [Collapsible Nav — inert + ResizeObserver](#collapsible-nav) — Use `inert` for collapsed focusable elements; ResizeObserver for height:auto transitions
- [Prop Drilling → Context Migration Pattern](#prop-drilling) — When to migrate 70+ props to Context hooks (4-step checklist)

### AI Prompts & LLM Integration
- [JSON schema template keys must match Zod schema exactly](#json-zod-match) — Field name mismatches cause silent failures
- [AI prompt over-elevation — user language vs. clinical translation](#ai-elevation) — Constrain LLM to user's vocabulary
- [AI theme extraction — descriptive vs. interpretive drift](#ai-drift) — Ban archetypal/framework labels
- [Pre-written templates beat AI generation for consistency-critical prose](#prewritten-templates) — Use `{placeholder}` templates for guided visualization; AI for personalized/analytical output
- [Some wizards bypass callGrokThenAIJson — raw fetch with no Zod or fallback](#raw-fetch) — Grep for `fetch(PROXY_URL)` or `JSON.parse(responseText)` patterns when auditing
- [Reflection text fed to AI preserves user voice in integration commitments](#reflection-voice) — Feed reflection verbatim + "use OWN words" directive

### Wizard Implementation
- [7-Step Practice Wizard Structure](#wizard-7step) — INTAKE → BLUEPRINT_YANG/YIN → SYNTHESIS → DELIVERY → REFLECTION → HANDOFF
- [Post-plan reflection captures user relationship changes](#post-plan-reflection) — REFLECTION step after plan delivery is what passes "what changes?" quality test
- [Insight generation graceful degradation](#insight-degradation) — Never block completion on AI failures; try-catch + continue to HANDOFF
- [Wizard policy registration must match type union](#wizard-policy) — Update BOTH policy array AND InsightGenerationInput type union
- [Probe/question validation thresholds](#probe-threshold) — Require 2/3 probes at 20+ chars, not just any answer
- [Wizard Multi-Step AI Schemas — three places to update](#wizard-schema-3) — Zod schema + JSON template + fallback object
- [Wizard Local Schemas vs wizardSchemas.ts](#wizard-local-schema) — Check wizard file before editing shared schemas
- [DBT streamCoachResponse — systemOverride pattern](#dbt-override) — Mid-session AI persona switching via 6th arg
- [DBTDiaryEntry type broke existing storage](#dbt-storage) — Breaking changes to localStorage-persisted types need migration
- [WizardFrame nextButtonDisabled prop](#wizard-next-disabled) — Use `nextButtonDisabled={!canAdvance()}` to gate step advancement
- [Ownership scaffold before freeform](#ownership-scaffold) — 3 structured prompts (dismissed moment / story / implication) before freeform textarea

### Design & Icons
- [Sacred Geometry Icon Replacement Pattern](#icon-replacement) — Replace thematic Lucide icons; retain semantic ones (AlertTriangle)
- [Stat-chip grids are AI-slop tells](#stat-chips) — Remove `grid-cols-2 md:grid-cols-4` stat chips unless genuinely decision-relevant
- [4-in-3-col grid produces orphaned item](#grid-orphan) — Use col count that divides evenly into item count
- [Session-aware practice recommendations deepen handoff](#session-aware) — Conditional + personalized copy transforms HANDOFF from generic to meaningful
- [Module accent colors must be replaced globally](#module-colors) — Use `replace_all=true`; verify amber/emerald/purple/teal per module
- [External images need heading + figcaption](#image-context) — Wrap in `<figure>` with heading, description, figcaption, `loading="lazy"`
- [BigMind model chain — no Gemini](#bigmind-chain) — Grok → MiMo V2 Flash Nitro (`xiaomi/mimo-v2-flash:nitro`) → Minimax M2.5 (`minimax/minimax-m2.5`) → Qwen 3 30B
- [callGrokThenAIJson fallback chain](#callgrok-fallback) — Grok → MiMo (`FALLBACK_MODELS.MIMO_V2_FLASH_NITRO`) → Qwen. MiMo already defined in FALLBACK_MODELS in `services/ai/aiCore.ts`.

### TypeScript & Type System
- [Renaming a TS union type breaks legacy string literals](#ts-rename) — Grep for literal values, not just type names
- [Backward-compatible session type evolution](#backward-compat) — Keep old fields optional when replacing session shapes

### Supabase & Database
- [user_profiles has no email column](#no-email) — Email in auth.users only; JOIN required
- [forumService named exports pattern](#forum-exports) — Use `mod.getThreads()` not `mod.forumService.fetchThreads()`
- [Admin panel activation](#admin-activation) — Manual is_admin flag + sign out/in required

### Intelligence Hub & Insight Quality
- [MINIMAL handler reports produce generic AI insights](#minimal-reports) — If sessionReport is a 1-line stub, AI generates boilerplate. Always include key session fields (question, phases, user entries, beliefs).
- [priorInsightContext missing keywords = silent synthesis blind spots](#modality-keywords) — Wizards not in the 4 `is*Modality()` keyword lists are silently excluded from cross-modal synthesis. Audit when adding new wizard types.
- [Intelligence Hub output bloat — token cap + parser caps](#hub-caps) — LLMs fill whatever token budget they're given. Enforce caps both in the prompt instructions AND in the parser (slice arrays after parsing). Neither alone is sufficient.
- [dataContext calibrates confidence — missing it = always 0.65](#datacontext) — Without dataContext.totalSessions, confidenceValidator defaults to 0.65 for every user. Pass history array length to enable calibrated confidence.

### Red-Teaming & Safety
- [Crisis detection gap — closing phase inputs](#crisis-closing) — `detectCrisisLevel()` called only on exercise submission in ShadowJournaling; closing phase fields (wordToCarry, selfCompassionStatement) were never scanned. Check ALL free-text inputs in Shadow/Spirit wizards, not just the primary submit.
- [Silent crisis suppression is broken UX](#crisis-silent) — Returning early without an AI response on high crisis leaves a dead chat with only a SafetyBanner. Always inject a bot message explaining the pause + crisis resources before returning.
- [Content-matched mode switching is fragile + invisible](#mode-switch) — Detecting session intensity from prior `mindToolReport` string content (e.g. hardcoded keywords) silently changes AI behavior without user awareness. Use one prompt path; inject context only via the `detectedPattern` field.
- [ragService stubs called in prod save path](#rag-stubs) — `services/ragService.ts` is a stub file (console.warn + return null). IFSWizard called it on every session save. Disable stub calls in prod paths until implemented.
- [isSaving shared across summarize + close = race condition](#issaving-race) — Auto-triggered `summarizeSession()` and user-initiated `handleSaveAndClose()` shared `isSaving` flag. Separate flags (`isSummarizing` vs `isSaving`) prevent close being blocked by in-progress summary.

### Git
- [Large Binary Files in Git](#large-binary) — 100MB GitHub limit; add *.AppImage etc to .gitignore

---

## Quick Reference: Common Tasks

### Adding a New Wizard
1. Check: [Wizard policy registration](#wizard-policy) — update BOTH constants.ts AND insightGenerator.ts type union
2. Check: [Wizard Local Schemas vs wizardSchemas.ts](#wizard-local-schema)

### Adding AI-Generated Fields
1. Check: [JSON schema template keys](#json-zod-match)
2. Check: [Wizard Multi-Step AI Schemas](#wizard-schema-3) — 3 places to update

### Writing AI Prompts
1. Check: [AI prompt over-elevation](#ai-elevation)
2. Check: [AI theme extraction drift](#ai-drift)
3. Check: [Pre-written templates](#prewritten-templates) — for consistency-critical prose

### Modifying Types
1. Check: [Renaming TS union type](#ts-rename) — grep literal values
2. Check: [Backward-compatible session type evolution](#backward-compat)
3. Check: [DBTDiaryEntry type broke existing storage](#dbt-storage) — migration needed for localStorage types

### Writing Tests
1. Check: [AuthContext mock required](#authcontext-mock)
2. Check: [vi.mock export must be imported](#vimock-import)

---

## Full Entries

### <a id="bloom-tuning"></a>Post-processing Bloom tuning — 2026-03-10
What: When using Bloom with CSS-layered backgrounds, use `luminanceThreshold: 0.25` and low `intensity` (0.2-0.4) to only bloom highlights like rotating SVG geometries, without blowing out dark gradients and noise. Omit \`disableNormalPass\` if type errors occur on newer \`@react-three/postprocessing\` versions.
Where: `components/viz/VoidWebGL.tsx`
Reuse when: Building subtle ambient WebGL backgrounds behind React CSS UI where you don't want the Bloom pass ruining CSS composition layers.

### <a id="wizard-policy"></a>Wizard policy registration must match type union — 2026-02-28
New wizards in `WIZARD_INSIGHT_POLICY.interactive` (constants.ts) but NOT in `InsightGenerationInput.wizardType` union (insightGenerator.ts) cause runtime errors on completion. Always update BOTH.

### <a id="usestate-iife"></a>useState inside JSX IIFE violates Rules of Hooks — 2026-02-28
`(() => { const [x, setX] = useState(''); return <div/>; })()` crashes React. Lift all useState to component top; use useEffect to reset on step change. Example: TreeOfLifeWizard initial draft.

### <a id="prewritten-templates"></a>Pre-written templates beat AI generation for consistency-critical prose — 2026-02-28
For guided visualization/pathworking, use `{placeholder}` templates (treeOfLifePrompts.ts:PATHWORKING_TEMPLATES). AI varies wildly in length/register. Use AI only for personalized/analytical output.

### <a id="json-zod-match"></a>JSON schema template keys must match Zod schema exactly — 2026-02-28
UltimateConcern used `actionValueAlignmentGap` in prompt but Zod expected `actionValueGap` → silent failures. Always grep wizardSchemas.ts for exact field names before writing prompt templates. Use concrete example values (`0.65` not `0.0-1.0`).

### <a id="probe-threshold"></a>Probe/question validation thresholds — 2026-02-28
Require 2/3 probes at 20+ chars: `filter(a => a.trim().length > 20).length >= Math.ceil(questions.length * 0.66)`. Not just presence of any answer.

### <a id="ai-elevation"></a>AI prompt over-elevation — user language — 2026-02-28
LLMs translate "deal with my dad stuff" → "intergenerational paternal attachment patterns". Add: "use the user's OWN language — do not translate" and "shorter and clearer, not longer." File: aiService.original.ts:reflectAndRefineIntention.

### <a id="ai-drift"></a>AI theme extraction — descriptive vs. interpretive drift — 2026-02-28
Without constraints, LLMs label themes "Hero's Journey", "Shadow Integration". Require DESCRIPTIVE labels, cite user's own words, ban archetypal/mythological/framework labels. File: aiService.original.ts:analyzeNarrative.

### <a id="ts-rename"></a>Renaming a TS union type breaks legacy string literals — 2026-02-28
Grep for old literal values, not just the type name. Hardcoded strings appear in Zod enums, AI prompts, fallback objects, localStorage keys. Example: KeganStage rename broke aiService.original.ts:1662-1670.

### <a id="backward-compat"></a>Backward-compatible session type evolution — 2026-02-28
Keep old fields optional when replacing session shapes. KeganAssessmentSession keeps `centerOfGravity`, `developmentalEdge`, `recommendations`, `responses` as optional — KeganPostDialogueProbe still reads them.

### <a id="dbt-override"></a>DBT streamCoachResponse — systemOverride pattern — 2026-02-28
Pass `systemOverride` string as 6th arg to `streamCoachResponse()`. Detect by checking if starts with "You are now roleplaying". File: services/dbtService.ts.

### <a id="dbt-storage"></a>DBTDiaryEntry type broke existing storage — 2026-02-28
Restructuring `DBTDiaryEntry` is a breaking change to localStorage. Add optional fields or write a migration. File: types.ts:DBTDiaryEntry, services/dbtService.ts:getDiaryEntries.

### <a id="wizard-schema-3"></a>Wizard Multi-Step AI Schemas — Add Fields to Both Schema + Fallback — 2026-02-28
Three places: (1) Zod schema, (2) JSON template in prompt (concrete example values), (3) fallback object. Missing any one breaks silently. Example: MoralReasoningWizard.tsx:moralAnalysisSchema.

### <a id="wizard-local-schema"></a>Wizard Local Schemas vs wizardSchemas.ts — 2026-02-28
Some wizards (MoralReasoning) define local Zod schemas. Always check the wizard file first before editing wizardSchemas.ts. File: MoralReasoningWizard.tsx:55-71.

### <a id="collapsible-nav"></a>Collapsible Nav — inert + ResizeObserver — 2026-02-25
`aria-hidden` alone doesn't prevent keyboard focus. Use `inert` attribute for collapsed focusable elements. ResizeObserver (not items.length effect) for `height: auto` transitions. File: components/shared/NavSidebar.tsx.

### <a id="no-email"></a>user_profiles has no email column — 2026-02-25
Email lives in auth.users only. JOIN via `WHERE id = (SELECT id FROM auth.users WHERE email = '...')`. Files: adminService.ts, AuthContext.tsx.

### <a id="forum-exports"></a>forumService named exports pattern — 2026-02-25
Named exports only. Returns `{ threads, total }` from getThreads. Use `mod.getThreads()` not `mod.forumService.fetchThreads()` on dynamic import.

### <a id="admin-activation"></a>Admin panel activation — 2026-02-25
Set `is_admin = true` manually in Supabase SQL. Gear icon only appears when true. Sign out + back in required after update.

### <a id="prop-drilling"></a>Prop Drilling → Context Migration Pattern — 2026-02-23
TabRoutes had 70+ props from App.tsx. Migrated to 7 context hooks. Move handler logic into consuming component. When >~10 props all trace to top-level App state, use Context.

### <a id="types-drift"></a>Types.ts Drift Prevention — 2026-02-23
Never use `types.ts.orig` as a safety net. Commit types.ts changes atomically with wizard changes. Delete `.orig` files immediately.

### <a id="large-binary"></a>Large Binary Files in Git — 2026-02-23
Add `*.AppImage`, `*.dmg`, `*.zip` to .gitignore. If already committed: `git rm --cached <file> && git commit --amend`.

### <a id="post-plan-reflection"></a>Post-plan reflection captures user relationship changes — 2026-02-28
REFLECTION step AFTER plan delivery captures emotional resonance (excitement vs. dread). Users must see plan first, then reflect. This data goes to Intelligence Hub. File: IntegralBodyArchitectWizard.tsx:494-502.

### <a id="wizard-7step"></a>7-Step Practice Wizard Structure — 2026-02-28
INTAKE (somatic check-in) → BLUEPRINT_YANG (physical/action) → BLUEPRINT_YIN (contemplative/receptive) → SYNTHESIS (loading) → DELIVERY (plan) → REFLECTION (post-delivery feelings) → HANDOFF (next actions). File: IntegralBodyArchitectWizard.tsx.

### <a id="insight-degradation"></a>Insight Generation Graceful Degradation — 2026-02-28
Always continue to next step even if insight generation fails. Pattern: `try { await generateInsightFromSession(...); } catch(e) { console.error(...); } finally { setStep('HANDOFF'); }`

### <a id="wizard-next-disabled"></a>WizardFrame nextButtonDisabled prop — 2026-03-01
Use `nextButtonDisabled={!canAdvance()}` to gate step advancement. Never hack `isLoading` as a workaround. File: components/shared/WizardFrame.tsx:24.

### <a id="ownership-scaffold"></a>Ownership scaffold before freeform — 2026-03-01
3 structured prompts (dismissed moment / dismissal story / implication) before freeform textarea increases engagement depth. Pattern validated in ThreeTwoOne and GoldenShadowWizard Step 3.

### <a id="raw-fetch"></a>Some wizards bypass callGrokThenAIJson — 2026-03-01
Grep new services for `fetch(PROXY_URL)` or `JSON.parse(responseText)`. Correct pattern: `callGrokThenAIJson(name, prompt, undefined, zodSchema)` wrapped in try-catch returning static fallback. Example fixed: somaticPracticeService.ts.

### <a id="icon-replacement"></a>Sacred Geometry Icon Replacement Pattern — 2026-03-01
Replace Lucide **thematic** icons (Activity, Lightbulb, Sparkles) with Sacred Geometry equivalents. **Retain** Lucide **semantic** icons (AlertTriangle). Grep `lucide-react` imports when auditing. Examples: SomaticGeneratorWizard (8 replacements), BigMindProcessWizard.

### <a id="session-aware"></a>Session-aware practice recommendations — 2026-03-01
HANDOFF conditional on session data (e.g., pacing choice) feels personalized. Pattern: base recommendations + conditional suggestions + user's choice in copy. File: SomaticGeneratorWizard case 'HANDOFF'.

### <a id="reflection-voice"></a>Reflection text fed to AI preserves user voice — 2026-03-01
Include user's reflection verbatim in summary prompt + add "use the user's OWN words — do not translate to clinical or spiritual vocabulary." Without it, AI elevates to clinical register. File: bigMindService.ts:374-378.

### <a id="module-colors"></a>Module accent colors must be replaced globally — 2026-03-01
Use `replace_all=true` in Edit to catch all usages. Verify: Mind=amber, Body=emerald, Shadow=purple, Spirit=teal. Example: BigMind had 42 amber→purple replacements.

### <a id="stat-chips"></a>Stat-chip grids are AI-slop tells — 2026-03-01
`grid grid-cols-2 md:grid-cols-4` chips showing numbers/symbols with tiny labels = AI-generated filler. Delete unless stats are genuinely decision-relevant. File: SpiritToolsTab.tsx (6 instances).

### <a id="grid-orphan"></a>4-in-3-col grid produces orphaned item — 2026-03-01
`lg:grid-cols-3` with 4 items → awkward 3+1. Use `lg:grid-cols-2` for clean 2×2. Only use 3-col if you have 3n items.

### <a id="image-context"></a>External images need heading + figcaption — 2026-03-01
Wrap in `<figure>` with section heading, one-sentence description, `<figcaption>`, `loading="lazy"`. File: SpiritToolsTab.tsx.

### <a id="authcontext-mock"></a>AuthContext mock required for all wizard tests — 2026-03-01
WizardFrame calls useAuth() internally. Add `vi.mock('@/contexts/AuthContext', ...)` as boilerplate to all wizard tests.

### <a id="vimock-import"></a>vi.mock export must be imported to use in JSX — 2026-03-01
vi.mock() defines module exports but JSX still needs an import statement. `<AuthProvider>` in JSX is ReferenceError without the import.

### <a id="mockreset"></a>mockReset:true wipes mock implementations between tests — 2026-03-01
Use mockReturnValue in beforeEach when mock implementations must survive between tests.

### <a id="callgrok-args"></a>callGrokThenAIJson arg order — 2026-03-01
Signature: `(wizardName, prompt, geminiModel?, schema?)`. Pass `undefined` as 3rd arg if no legacy model needed. Schema is 4th. Files: bigMindService.ts, CulturalShadowExcavator.tsx, LifeArchitectureWizard.tsx.

### <a id="types-no-imports"></a>types.ts has no imports — 2026-03-01
types.ts is a pure type file with zero imports. Session interfaces referencing AI response types must have those types defined inline — not imported. Files: RelationalFieldSession, LifeArchSession, CulturalShadowSession.

### <a id="bigmind-chain"></a>BigMind model chain — no Gemini — 2026-03-01
Grok 4.1 Fast → Minimax M2.5 (`minimax/minimax-m2.5`) → Qwen 3 30B. Never Gemini. User requirement. File: services/bigMindService.ts:generateGoogleResponse().

### <a id="external-specs"></a>External Ideation Specs — 2026-02-20
ILP ideation AI assumes DB fields and service patterns that may not match real codebase. Always verify assumed field names and service call patterns before coding.

### <a id="supabase-upsert"></a>Supabase upsert requires UNIQUE constraint — 2026-03-01
`.upsert(..., { onConflict: 'column_name' })` fails with `42P10` if column lacks UNIQUE constraint — only indexed columns won't work. Must have `ALTER TABLE ... ADD CONSTRAINT ... UNIQUE (column_name)` for conflict target. File: services/wizardSessionService.ts:37.

### <a id="setstate-in-usememo"></a>setState in useMemo is an anti-pattern — 2026-03-02
Calling `setError()` inside `useMemo(() => { setError(...) })` breaks React's memoization contract and causes stale closure bugs. Solution: Extract pure validation logic into `getValidationError()` callback returning error/null, use memo only for boolean check, sync display with useEffect. File: RelationalBlueprintWizard.tsx:367-426.

### <a id="isolated-textarea-sync"></a>IsolatedTextarea must sync value prop changes — 2026-03-02
`useState(value)` only initializes on first render. If parent updates value prop, textarea shows stale data. Fix: Add `useEffect(() => setLocal(value), [value])` to sync. File: RelationalBlueprintWizard.tsx:191-197.

### <a id="textarea-batching"></a>Textarea batching pattern — onBlur over onChange — 2026-03-02
Direct `onChange` on textareas calling `saveDraft()` causes 3-5x more re-renders per keystroke. Better pattern: local state + `onBlur` callback to commit changes. Applies to RelationshipCard inputs and CAST screen textareas. File: RelationalBlueprintWizard.tsx:233-330 (RelationshipCard), 691-723 (CAST screen using IsolatedTextarea).

### <a id="validation-separation"></a>Separate validation logic from state management — 2026-03-02
Don't mix validation checks with error setState. Pattern: (1) `getValidationError(): string | null` — pure function returning error message or null, (2) `canAdvance useMemo` — boolean check if no error, (3) `useEffect` — sync display. Prevents undefined crashes and makes validation testable. File: RelationalBlueprintWizard.tsx.

### <a id="wizard-insight-policy-registration"></a>Wizards in WIZARD_INSIGHT_POLICY must call generateInsightFromSession — 2026-03-02
What: Wizards registered in `WIZARD_INSIGHT_POLICY.interactive` MUST call `generateInsightFromSession()` from `insightGenerator.ts` on completion, or insights silently fail to reach Intelligence Hub.
Where: ShadowJournalingWizard (was missing call), ContextAIRootCauseWizard (was missing call). Correct pattern: ContemplativeInquiryWizard, AttachmentPracticeWizard.
Reuse when: Adding new insight-generating wizard or auditing existing wizard completion flow. Check: (1) wizard is in `WIZARD_INSIGHT_POLICY.interactive`, (2) wizard imports and calls `generateInsightFromSession`, (3) session data passed includes wizardType, sessionId, sessionReport, userId.

### <a id="zod-schema-required-in-callgrok"></a>callGrokThenAIJson MUST include Zod schema as 4th arg — 2026-03-02
What: Calling `callGrokThenAIJson(name, prompt)` with only 2 args leaves AI response completely unvalidated. Missing schema = zero runtime checks on response shape. ContextAIRootCauseWizard was calling with 2 args, causing ZodError on every completion.
Where: ContextAIRootCauseWizard:159-162 (was missing schema). Correct pattern: `callGrokThenAIJson(name, prompt, undefined, zodSchema)`.
Reuse when: Reviewing AI service calls or adding new `callGrokThenAIJson` usage. Always verify 4th arg is a valid Zod schema. See wizardSchemas.ts for shared schemas.

### <a id="setcooldown-in-usememo"></a>I/O side effects must never be in useMemo — 2026-03-04
What: `setCooldown()` (writing to localStorage) called inside `useMemo(() => { setCooldown(...) })` causes React StrictMode double-firing in development, resetting cooldowns unexpectedly. useMemo must be pure computation only.
Where: useAXISRPL.ts (was calling setCooldown on every trigger detection). Fix: Compute trigger in useMemo, return trigger + cooldown metadata, apply cooldown in useEffect when trigger changes.
Reuse when: Adding new cooldown patterns or any memoized logic that needs side effects. Pattern: (1) useMemo returns pure data, (2) useEffect watches result and applies side effects.

### <a id="message-truncation-continuity"></a>Smart message truncation preserves session context — 2026-03-04
What: Naive `.slice(-10)` loses early session framing. For long AXIS sessions, AI loses anchor + opening context. Better: keep first 2 messages (anchor + opening) + last 8 (recent exchange). Preserves session continuity within token limits.
Where: AXISLiveSession.tsx:338 (was `.slice(-10)`). New pattern: `if (msgs.length > 10) { [...msgs.slice(0, 2), ...msgs.slice(-8)] }`.
Reuse when: Building multi-turn AI conversations. Always preserve first messages (session framing) + recent context (immediate state).

### <a id="jaccard-threshold-paraphrase"></a>Jaccard similarity 0.5 catches paraphrased patterns — 2026-03-04
What: 0.7 threshold is too strict for real-world session title variations. "fear of failure at work" vs "workplace failure anxiety" scores below 0.7 and registers as different topics, missing true thematic repetition.
Where: useAXISRPL.ts:123 (was `jaccard(...) > 0.7`). Changed to `> 0.5` to detect semantic similarity even in paraphrased form.
Reuse when: Implementing pattern detection on user text. 0.5 threshold balances semantic matching with avoiding false positives.

### <a id="practices-flatten-pattern"></a>Building practicesList: flatten module arrays, not iterate keys — 2026-03-02
When you have `practices: { body: Practice[], mind: Practice[], ... }` and need a flat list:
- ❌ `Object.entries(practices).map(([id, p]) => ...)` — iterates over keys (body, mind, etc.), not individual practices
- ✅ `[...practices.body.map(p => ({id: p.id, name: p.name})), ...practices.mind.map(...), ...]` — flattens all modules
This pattern appears in insight generation when passing `availablePractices` to AI. Broken version causes practice recommendations to fail silently. Files: RelationalBlueprintWizard.tsx:517-520, FourQuadrantCatalystWizard.tsx:199-204.

### <a id="rag-service-stubs"></a>ragService is entirely unimplemented stubs — 2026-03-03
What: `services/ragService.ts` exports stubs that log warnings and return null. Calling `.metadata` on the null return throws TypeError, silently caught. The REAL insight pipeline runs via `handleSaveIFSSession` → `generateInsightAndRefreshGuidance` — not through ragService.
Where: `components/wizards/IFSWizard.tsx:handleCompleteWithRAG`, `services/ragService.ts`
Reuse when: Debugging IFS insight failures or any wizard using ragService. Don't rely on ragService for actual functionality.

### <a id="git-ls-files-glob-scope"></a>git ls-files glob matches entire repo, not just current dir — 2026-03-03
What: `git ls-files "*.txt"` matches ALL tracked .txt files in the repo (including nested dirs like .claude/plugins). Use `git ls-files --full-name '*.txt' | grep -v '/'` to target root-only files, or specify explicit paths.
Where: Any bulk git mv/rm operation using glob patterns.
Reuse when: Doing bulk file operations — always scope globs explicitly to avoid touching files in subdirectories.

### <a id="audit-agent-false-positives"></a>QA scan agents over-report — verify before fixing — 2026-03-03
What: Automated scan agents (Explore/general-purpose) frequently flag false positives — crisis detection "missing" when fully implemented, insight generation "missing" when wired via handlers, "undefined" exports that are optional props safely checked before use.
Where: `.claude/.scan/` outputs from pre-launch scan. Confirmed false positives: B3 (GoldenShadow crisis), B4 (4-wizard insight gen), B5 (8 wizard handlers), M6 (100vh), M8/M9 (stripe/aws-sdk), M10 (SubjectObject crisis).
Reuse when: Acting on any automated scan report. Always grep the actual source before fixing a "missing" pattern.

### <a id="admin-user-profiles-no-email"></a>user_profiles has no email column — 2026-03-03
What: The Supabase `user_profiles` table has no `email` column. Email lives in `auth.users`. `AdminUserRow.email` should be optional. Selecting `email` from `user_profiles` returns a Supabase error.
Where: `services/adminService.ts`, `types.ts:AdminUserRow`.
Reuse when: Any query against `user_profiles` — never select `email` from it.

### <a id="sacred-geometry-icon-props"></a>SacredGeometryIcons only accept size/className/color — 2026-03-03
What: Custom SacredGeometryIcon components do NOT accept `style`, `strokeWidth`, or other SVG props. Passing them causes TypeScript errors. Only `size`, `className`, and `color` are valid.
Where: `src/components/mastery/ModulePod.tsx`, all SacredGeometryIcons usage.
Reuse when: Rendering any icon from `components/visualizations/SacredGeometryIcons/`.

### <a id="state-traversal-constraint"></a>Polyvagal state-traversal: no skipping nervous system levels — 2026-03-05
What: Polyvagal Theory requires users to be regulated at one level before ascending to the next. A Dorsal (shutdown) user must first discharge via Dorsal intervention, then move to Sympathetic, then Ventral. Never skip from Dorsal → Ventral directly. Implemented via conditional `traversalLevel` state in PolyvagalWizard that gates available interventions.
Where: `components/wizards/PolyvagalWizard.tsx` lines 76-82 (availableInterventions logic), `onRegulationCheck` callback line 135-146 (routes back to INTERVENTION_SELECT if not yet regulated, or ascends one level if dorsal→sympathetic).
Reuse when: Building somatic/nervous-system-aware wizards — always validate that intervention progression respects the user's current state, not their goal state.

### <a id="tailwind-dynamic-classes"></a>Tailwind dynamic class names must be static in template literals — 2026-03-05
What: Tailwind CSS cannot detect class names constructed via template literals (e.g., `` focus:${ring} ``). Classes are purged at build time; dynamic construction fails silently in production (styles vanish). Use static property mapping instead: define all variant strings in objects (e.g., `focusRing: 'focus:ring-emerald-400'`) and spread them into the className.
Where: `components/visualizations/AutonomicLadder.tsx` — STATES array now includes static `focusRing` property for each state instead of interpolating `focus:${ring}` in className.
Reuse when: Any Tailwind utility that varies by condition or prop — always use object mapping with static string values, never template interpolation.

### <a id="insight-context-registration"></a>New wizards must register in priorInsightContext.ts isModality() functions — 2026-03-05
What: The Intelligence Hub classifies insights by modality (Body/Mind/Shadow/Spirit) using `isBodyModality()`, `isMindModality()`, etc. in `priorInsightContext.ts`. New wizards must add their keyword to the appropriate modality function, or cross-modal synthesis won't recognize insights from that wizard. Checked during code review; no compile-time error.
Where: `services/priorInsightContext.ts` lines 57-71 (isBodyModality checks for keywords like 'Bioenergetics', 'Somatic', etc.). Wizard type checked against `mindToolType` field in IntegratedInsight.
Reuse when: Registering a new insight-generating wizard — always add two places: `WIZARD_INSIGHT_POLICY` (constants.ts) + `InsightGenerationInput.wizardType` (insightGenerator.ts) + keyword in priorInsightContext.ts isModality() function (third place, easy to forget).

### <a id="async-effect-early-return"></a>Async useEffect early returns must dispatch cleanup state — 2026-03-05
What: When an async effect early-returns before cleanup dispatches (e.g., `if (!user) return;`), state gets stuck. Component shows infinite loading spinner if the cleanup dispatch is in a finally block. Pattern: always dispatch cleanup state before early return.
Where: `components/wizards/InterpretationLensWizard.tsx` lines 150-168. Bug: `if (!user) return;` skipped `SET_LOADING(false)` in finally block. Fix: `if (!user) { dispatch({type: 'SET_LOADING', isLoading: false}); return; }`.
Reuse when: Writing async initialization effects with conditional auth/data checks. Structure: try { if (!condition) { dispatch(cleanup); return; } load data; } catch { error handling; } finally { dispatch(cleanup); } — ensures cleanup always runs.

### [Canonical Zod schema and local wizard schema can silently diverge — 2026-03-08]
What: Wizards that override `wizardSchemas.ts` with a local schema create two sources of truth. The canonical schema and the local schema can silently drift (different field names, ranges, extra fields). The local override masks the mismatch at runtime but nothing warns you.
Where: `services/ai/wizardSchemas.ts` vs `components/wizards/InteroceptionWizard.tsx:30-36` and `MoralReasoningWizard.tsx:69-80`.
Reuse when: Any wizard with a local `z.object(...)` — reconcile it against `wizardSchemas.ts` or delete the local copy and import the canonical one.

### [Parallel session file corruption: escaped backticks in JSX — 2026-03-08]
What: A parallel Claude session wrote JSX files with escaped backtick/dollar sequences (`\`` and `\$` literally) inside template literals, causing build-time syntax errors. `grep` for `\\`` won't find them — must use `od -c` to see actual bytes, then fix with python3 binary replace.
Where: `RoleAlignmentWizard.tsx`, `SchemaDetectiveWizard.tsx`, `RelationalPatternTracker.tsx`.
Reuse when: Build fails with "Syntax error \`" in a file you didn't touch — check for literal backslash-backtick bytes from a parallel session write. Fix: `python3 -c "content.replace(b'\\\\\`', b'\`').replace(b'\\\\\$', b'\$')"` on the raw bytes.

### [Conflicting LLM instructions silently fail JSON parsing — 2026-03-16]
What: DBT Skills Coach had systemPrompt ending with "Do NOT use JSON formatting" but then dbtAIStream appended "Respond with a JSON object: { ... }". Model followed first instruction (no JSON), returned plain text, JSON parsing failed on all 3 fallbacks. Appears as user-facing error "I'm having trouble processing right now" with no indication of root cause. The contradiction means the instruction nearest to the system prompt takes precedence.
Where: `services/dbtService.ts:471` (systemPrompt), `services/dbtAIAdapter.ts:35` (dbtAIStream request).
Reuse when: Debugging wizard AI failures with generic error messages. Check if systemPrompt and the AI request function have conflicting instructions (e.g., "never return JSON" vs. "return JSON object"). Also applies to any multi-stage prompt building where later appends override earlier text.

### [OpenRouter proxy hard-caps max_tokens at 4000 — 2026-03-16]
What: `/api/openrouter-proxy` rejects requests with `max_tokens > 4000` with a 400 error. AI calls silently fail with no user-friendly message when this is exceeded.
Where: `services/AXISService.ts` (was 8000, fixed to 4000). Proxy validation in `/api/openrouter-proxy`.
Reuse when: Adding or auditing any service that calls the openrouter proxy. Always set `max_tokens ≤ 4000`. If a wizard needs long responses, split into multiple calls or summarize.

### [AppOnboarding full-screen overlay covers app content — 2026-03-16]
What: `fixed inset-0 z-[100]` placed as first child of App.tsx covered the entire viewport including the hero AOS symbol. Changed to `fixed bottom-0` bottom sheet so hero remains visible. Render position in JSX tree also matters — placing it before background divs caused z-stacking conflicts.
Where: `components/shared/AppOnboarding.tsx`, `App.tsx`.
Reuse when: Adding any global overlay/modal that must coexist with key brand elements. Use bottom-sheet pattern or ensure z-index + DOM order don't bury critical content. Place late in JSX tree.
