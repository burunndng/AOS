# CLAUDE.md -- AOS (Aura Operating System)

> Integral Life Practice platform: Body, Mind, Spirit, Shadow development through AI-guided wizards, assessments, and coaching.

## Quick Start

```bash
npm install && cp .env.example .env   # Then fill in Supabase + OpenRouter keys
npm run dev                            # Dev server → http://localhost:3000
npm run type-check && npm run build   # MUST pass before commit
npm run test                           # Vitest suite
```

## Task Tracking (Beads) — **USE THIS**

**At the start of EVERY work session, create beads tasks for your work:**

```bash
bd create "Task description"        # Create a new task
bd close <id>                       # Mark task complete
bd sync                             # Sync task state
```

**This is how you track work, not just a nice-to-have.** Add tasks for:
- Features or bug fixes
- Files to modify
- Tests to write or verify
- Validation steps

State file: `.beads/export-state/` — checked into git for continuity.

## Architecture

**Pure frontend SPA** -- no backend server. Everything runs client-side.

```
React 19 + TypeScript 5.8 + Vite 6 + Tailwind CSS 4
  ├── Supabase PostgreSQL (primary persistence, auth, RLS)
  ├── OpenRouter AI (Grok 4.1 Fast primary, Qwen 3 30B fallback)
  ├── localStorage (offline fallback, AI Coach privacy, drafts)
  └── Vercel (deployment) → https://auraos.space
```

All AI calls go through OpenRouter from the browser. No `/api` routes exist. Coach conversation data stays in localStorage only (privacy requirement).

## Environment Variables

All browser-exposed vars need `VITE_` prefix. Set in `.env` locally, Vercel dashboard for prod.

| Variable | Required | Source |
|----------|----------|--------|
| `VITE_SUPABASE_URL` | Yes | Supabase dashboard → Settings → API |
| `VITE_SUPABASE_ANON_KEY` | Yes | Same (public, RLS-scoped) |
| `VITE_OPENROUTER_API_KEY` | Yes | https://openrouter.ai/keys |
| `VITE_GEMINI_API_KEY` | Yes | https://aistudio.google.com/app/apikey (for voice/audio generation) |
| `VITE_BOT_USER_ID` | No | UUID of AI Coach forum bot user |
| `VITE_OPENAI_API_KEY` | No | RAG embeddings only |
| `VITE_SUPABASE_S3_*` | No | RAG document upload (S3 storage) |
| `VITE_LMNT_API_KEY` | Deprecated | Legacy TTS (replaced by Gemini) |

## Supabase

**Project:** Hosted Supabase (not local). All access via `@supabase/supabase-js` client SDK.

**Tables** (with Row-Level Security):

| Table | Purpose |
|-------|---------|
| `integrated_insights` | Wizard outputs, detected patterns, shadow work suggestions |
| `wizard_sessions` | Session history for all 27+ wizards |
| `intelligent_guidance` | Cached Intelligence Hub AI analysis |
| `user_profiles` | Display names, preferences |
| `forum_threads` | Community discussion threads |
| `forum_posts` | Thread replies |

**Rules:**
- Database client: `supabase` from `services/supabaseClient.ts` (never Prisma -- it was removed)
- No DB calls from components -- always go through the service layer
- Auth: `supabase.auth` + `useAuth()` hook from `contexts/AuthContext.tsx`
- Both authenticated and anonymous users are supported (localStorage fallback)

## Intelligence Hub & Insights

The Intelligence Hub (`services/intelligenceHub.ts`) is the AI brain of AOS:

1. **Data Aggregation**: Collects all wizard session data, practice history, and user context
2. **AI Synthesis**: Sends aggregated context to Grok 4.1 Fast via OpenRouter for analysis
3. **Pattern Detection**: Uses `patternRecognitionEngine.ts` to cluster insights and detect pattern families
4. **Predictive Guidance**: `predictiveGuidanceEngine.ts` forecasts challenges and recommends proactive actions
5. **Confidence Validation**: `confidenceValidator.ts` scores guidance based on data volume
6. **Tonal Shifts**: `tonalShifter.ts` adapts language to user's developmental level
7. **Caching**: 24-hour cache in `intelligent_guidance` Supabase table, with incremental updates
8. **Web Worker**: Heavy analysis runs off main thread via `intelligenceHubWorkerClient.ts` (falls back to sync)

**IntegratedInsight** is the core data type -- every wizard produces insights that flow into the Hub:
- `mindToolType`: Which wizard generated it
- `detectedPattern`: AI-detected behavioral/psychological pattern
- `suggestedShadowWork`: Recommended shadow practices
- `suggestedNextSteps`: Follow-up actions
- Stored in `integrated_insights` table (Supabase) + `aura-integratedInsights` (localStorage)

**Key services in the insight pipeline:**
- `insightDatabaseService.ts` -- CRUD for insights in Supabase
- `insightGenerator.ts` -- Generates insights from wizard sessions
- `crossModalAnalyzer.ts` -- Finds connections across Body/Mind/Spirit/Shadow
- `intelligenceCacheService.ts` -- Cache management

## AI Service Layer

```
services/aiService.ts (re-exports from modular files)
  ├── services/ai/aiCore.ts (callGrokThenAIJson, generateText, fallback chains)
  └── services/aiService.original.ts (43+ wizard-specific AI functions)
```

**Pattern**: All AI functions use `callGrokThenAIJson()` with Zod schemas for validated structured output.

**Model chain**: Grok 4.1 Fast (primary) → Qwen 3 30B (fallback) → static fallback (never crashes).

**Fallback model ID**: `qwen/qwen3-30b-a3b-instruct-2507`

## Project Structure

```
/                           # Project root (NOT src/ for most code)
├── types.ts                # ALL interfaces -- single source of truth
├── constants.ts            # Practice data, module definitions
├── components/
│   ├── wizards/            # 27+ guided practice wizards
│   ├── tabs/               # 24 tab views (hub pages)
│   ├── shared/             # Reusable components (WizardFrame, MerkabaCoach, etc.)
│   ├── forum/              # Forum thread/post components
│   ├── visualizations/     # D3, Three.js, Sacred Geometry icons
│   ├── coach/              # AI Coach chat interface
│   └── WizardRoutes.tsx    # Lazy-loaded wizard routing
├── services/               # 70+ service files
│   ├── supabaseClient.ts   # DB client + auth
│   ├── intelligenceHub.ts  # AI orchestration brain
│   ├── aiService.ts        # AI function re-exports
│   ├── openRouterService.ts# LLM API calls
│   └── ...                 # Domain-specific services
├── contexts/               # React Context providers
│   ├── AuthContext.tsx      # Supabase auth state
│   ├── InsightsContext.tsx  # Integrated insights state
│   ├── WizardContext.tsx    # Active wizard state
│   ├── NavigationContext.tsx# Tab/view navigation
│   └── ...
├── hooks/                  # Custom React hooks
│   ├── useWizardDraft.ts   # localStorage draft save/resume
│   ├── useResponsive.ts    # Mobile/desktop detection
│   ├── useStorage.ts       # StorageManager wrapper
│   └── ...
├── data/                   # Static content (assessments, practices, audio)
├── utils/                  # Helpers (modelFallback, crisisDetection, etc.)
├── config/                 # specialistAgents.ts
├── src/
│   ├── workers/            # Web Workers (intelligence hub analysis)
│   ├── types/              # Additional type files
│   └── lib/                # storageManager, systemPrompts, iconMap, theme
└── .claude/agents/         # 80+ specialized Claude agents
```

**Important path note**: Most code lives at the project root (`components/`, `services/`, `types.ts`), NOT inside `src/`. The `src/` directory contains workers, some libs, and additional types.

## Wizards (27+)

Guided multi-step practice tools. Each produces `IntegratedInsight` data that feeds the Intelligence Hub.

**Mind Tools**: SubjectObjectWizard, PolarityMapperWizard, KeganAssessmentWizard, PerspectiveShifterWizard, AdaptiveCycleWizard, BiasDetectiveWizard, BiasFinderWizard, DecisionWizard, SchemaDetectiveWizard, ImmunityToChangeWizard, EightZonesWizard, ExaminingCoreBeliefWizard

**Shadow Tools**: IFSWizard, BigMindProcessWizard, ShadowJournalingWizard, ThreeTwoOneWizard, MemoryReconsolidationWizard, RelationalPatternChatbot

**Body Tools**: BioenergeneticsWizard, IntegralBodyArchitectWizard, DynamicWorkoutArchitectWizard, SomaticGeneratorWizard, MeditationWizard, JhanaTracker

**Spirit Tools**: RoleAlignmentWizard, ContextAIRootCauseWizard

**Shared patterns:**
- Use `WizardFrame` for consistent header/footer/progress bar
- Draft save/resume via `useWizardDraft` hook → localStorage persistence
- Responsive: `text-xs sm:text-sm`, `text-base sm:text-lg`, `p-2 sm:p-3`
- Lazy-loaded via `WizardRoutes.tsx`
- localStorage keys: `aura-*` prefix

## UI Design ("Alchemical Void")

- Stone/slate dark backgrounds (`bg-stone-950`, `bg-slate-950`)
- Accent colors per module: amber (Mind), emerald (Body), purple (Shadow), teal (Spirit), rose (alerts)
- Serif headings (`font-serif` = Cormorant Garamond)
- Geometric icons from `components/visualizations/SacredGeometryIcons/` (no Lucide Sparkles)
- Coach avatar: Animated Merkaba with state-responsive effects (`AnimatedMerkabaCoach.tsx`)
- Mobile-first: `dvh` units (not `vh`), 44px min touch targets (WCAG 2.1 AA)

## localStorage

All keys prefixed `aura-*`. Managed by `src/lib/storageManager.ts`.

- History arrays capped at 75 sessions per wizard type (auto-trims oldest)
- Draft data for each wizard (resume interrupted sessions)
- AI Coach conversations (privacy -- never sent to Supabase)
- `intelligentGuidanceCache` -- 24hr Intelligence Hub cache
- `integratedInsights` -- offline insight fallback

## Code Rules

**Tools**: Use `Read`/`Write`/`Edit`/`Glob`/`Grep` -- never bash for file operations

**Code style:**
- All types in `types.ts` (single source of truth)
- No DB calls from components -- use service layer
- Lazy load components > 50KB
- Text inputs in isolated sub-components (prevents INP lag)
- Heavy computation (O(n^2)+): use Web Workers
- AI functions: always validate with Zod schemas

**Build:**
- `npm run type-check` has known pre-existing errors in `forumService`, `schemaReflectionService`, `supabaseClient` -- ignore those
- `npm run build` (Vite) is the reliable validation check
- Task tracking: `bd create`, `bd close <id>`, `bd sync` (beads system in `.beads/`)

## Decision Authority

| Do It | Inform User | Ask First |
|-------|-------------|-----------|
| Fix types, null-safety, dead code, refactors | New deps, behavior changes | Delete features, architecture changes |

**Protected files (ask before modifying):** `App.tsx`, `types.ts`, `constants.ts`, `package.json`, `*config.*`, `services/intelligenceHub.ts`, `services/aiService.ts`, `src/lib/storageManager.ts`

## Agent Delegation

| Task | Agent |
|------|-------|
| UI/UX | `ui-engineer-pro-modern-frontend-mastery-agent` |
| D3/Viz | `viz-god` |
| LLM debug | `llm-debugger` |
| Psychology | `psychology-therapy-devsmi` (SHANNON) |
| Design review | `.claude/agents/auraos-design-expert` (local expert agent) |
| Design consistency audit | `.claude/agents/auraos-design-expert` |
| Theme/styling guidance | `.claude/agents/auraos-design-expert` |
| Component design validation | `.claude/agents/auraos-design-expert` |
| Icons | `.claude/subagents/icon-generator.md` via Task tool |

## Deployment

- **Platform**: Vercel (auto-deploys from GitHub)
- **URL**: https://auraos.space
- **Build command**: `vite build`
- **Node**: 22.x
- **Env vars**: Set in Vercel dashboard (same as `.env` but without comments)

## Session Workflow

1. Check `STATUS.md` for recent changes
2. Make changes, validate with `npm run build`
3. Update `STATUS.md` with what you modified
4. Commit and push

## Current Session Notes (2026-02-14)

**Branch:** `feat/tree-of-life-visualization` (feature branch for visualization work)

**Completed Work:**
- ✅ Icon fixes: Scarlett (RosaCrucis), Psychedelic Journeys (Merkaba/SeedOfLife)
- ✅ Tree of Life D3.js visualization with 11 Sephiroth (interactive diagram)
- ✅ TreeOfLifeWrapper component for visualization → chatbot transition
- ✅ Design polish: enhanced glow effects, node label hierarchy, hover states, mobile responsive, WCAG AA accessibility
- ✅ All changes tested and built successfully

**Files Modified:**
- `components/visualizations/TreeOfLifeVisualization.tsx` (new, then enhanced)
- `components/wizards/TreeOfLifeWrapper.tsx` (new)
- `components/wizards/TreeOfLifeWizard.tsx` (added initialSephiraId prop)
- `components/WizardRoutes.tsx` (uses wrapper instead of wizard)
- `components/tabs/BodyToolsTab.tsx` (icon fix)
- `components/tabs/ShadowToolsTab.tsx` (icon fix)

**Next Steps:**
- Create PR from `feat/tree-of-life-visualization` to main branch
- QA test the visualization flow
- Deploy to production when ready
