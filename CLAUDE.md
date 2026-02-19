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
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (React SPA)                      │
│                                                                 │
│  ┌──────────────┐   ┌──────────────┐   ┌────────────────────┐  │
│  │   Wizards    │   │  AI Coach    │   │  Intelligence Hub  │  │
│  │  (27+ tools) │   │ (Construct)  │   │  (insights brain)  │  │
│  └──────┬───────┘   └──────┬───────┘   └────────┬───────────┘  │
│         │                  │                     │              │
│         └──────────────────┴─────────────────────┘             │
│                            ▼                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │         Service Layer (intelligenceHub.ts + others)       │   │
│  │  (Orchestrates AI, DB, localStorage, Web Worker calls)   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                    │
│          ┌─────────────────┼──────────────────┐                │
│          ▼                 ▼                  ▼                 │
│  ┌─────────────┐  ┌────────────────┐  ┌──────────────────────┐  │
│  │  Supabase   │  │  localStorage  │  │    Web Worker        │  │
│  │ (insights,  │  │ (coach msgs,   │  │ (heavy hub analysis  │  │
│  │  sessions,  │  │  drafts,       │  │  off main thread)    │  │
│  │  guidance,  │  │  hub cache,    │  └──────────────────────┘  │
│  │  forum)     │  │  insights)     │                            │
│  └─────────────┘  └────────────────┘                           │
└─────────────────────────────────────────────────────────────────┘
```

**Key constraints:**
- No `/api` routes — all LLM and DB calls go directly from browser
- AI Coach conversations stay in localStorage only (never Supabase — privacy requirement)
- Heavy Intelligence Hub analysis runs in a Web Worker (falls back to sync on error)
- Both authenticated and anonymous users supported (Supabase RLS + localStorage fallback)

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

### Insight Generation (per-wizard)

Only wizards that produce meaningful psychological/practice data generate insights. Not all wizards do this — only those where pattern detection adds value (shadow work, mind tools, body assessments, etc.). Simple utility wizards (e.g. workout generator) do not generate insights.

**Flow:** Wizard completes → `insightGenerator.ts` → Grok 4.1 Fast (pattern detection) → `IntegratedInsight` saved to Supabase (`integrated_insights` table) + `aura-integratedInsights` (localStorage fallback)

**`IntegratedInsight` core fields:**
- `mindToolType` — which wizard generated it
- `detectedPattern` — AI-detected behavioral/psychological pattern
- `suggestedShadowWork` — recommended shadow practices
- `suggestedNextSteps` — follow-up actions
- `confidenceScore` — data-volume-based reliability score
- `lineage` — trace of which sessions contributed (via `synthesisLineageService.ts`)

### Intelligence Hub (cross-wizard synthesis)

`services/intelligenceHub.ts` aggregates all insights and produces holistic guidance. Pipeline:

```
All IntegratedInsights
        │
        ▼
Main thread engines (called from intelligenceHub.ts):
        ├── patternRecognitionEngine.ts   → cluster insights, detect pattern families
        ├── crossModalAnalyzer.ts         → find connections across Body/Mind/Spirit/Shadow
        ├── predictiveGuidanceEngine.ts   → forecast challenges, recommend proactive actions
        ├── confidenceValidator.ts        → score guidance reliability by data volume
        ├── tonalShifter.ts               → adapt language to user's Kegan stage
        ├── practiceSequencer.ts          → order practices by phase/priority
        └── practiceSubstitutionEngine.ts → suggest alternatives for struggling practices
        │
        ▼
Web Worker (src/workers/intelligenceHubWorker.ts via intelligenceHubWorkerClient.ts)
        ├── analyzeRecurringThemes()           → find patterns appearing 2+ times
        ├── analyzeCrossPracticeConnections()  → links between different wizard types
        └── analyzeContradictions()            → opposing patterns held simultaneously
        │   TODO: move O(n²) main-thread engines above into this worker
        │
        ▼
Grok 4.1 Fast synthesis (3000 tokens)
        │
        ▼
IntelligentGuidance cached 24h
  ├── Supabase: intelligent_guidance table
  └── localStorage: intelligentGuidanceCache key
```

**Incremental updates:** If < 3 new insights since last run, skip AI and update cache locally. After 5 incremental updates, force full reanalysis.

**Key services:**
- `insightDatabaseService.ts` — CRUD for insights in Supabase
- `insightGenerator.ts` — per-wizard insight generation via Grok
- `guidanceDatabaseService.ts` — CRUD for cached hub guidance
- `intelligenceCacheService.ts` — cache read/write/invalidation logic
- `intelligenceHubWorkerClient.ts` — dispatches analysis to Web Worker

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

## Validation Protocols

Run these checks whenever adding or modifying AI prompts, schemas, or wizard components.

### AI Prompt Checklist

Before committing any wizard AI function:

1. **Prompt is not dead code** — grep the wizard file to confirm it imports and calls the prompt constant. `CONTEMPLATIVE_INQUIRY_PROMPT` was edited for 2 sessions before discovering the wizard builds its own inline prompt.

2. **JSON template uses concrete example values, not type annotations**
   - ❌ `"bodyScore": 0.0-1.0` — model returns the literal string `0.0-1.0`
   - ❌ `"totalWeeklyMinutes": number` — model returns the literal word `number`
   - ✅ `"bodyScore": 0.65` — model substitutes a real value
   - ✅ `"totalWeeklyMinutes": 115`

3. **Optional fields: real example + note outside the JSON block**
   - ❌ `"avoidancePattern": "optional — omit if no clear pattern"` — model returns this literal string
   - ✅ `"avoidancePattern": "Shadow work avoided for 3 consecutive weeks"` + `Note: omit avoidancePattern if no clear pattern.` after the closing `}`

4. **Field names in the JSON template exactly match the Zod schema field names** — mismatch causes `ZodError: Invalid input` on every call

5. **IDs not display names** — when wizardType references a practice, use `p.id` (e.g. `shadow-journaling`), not `p.name` (e.g. `"Shadow Journaling"`)

6. **Include the CRITICAL instruction** — every AI prompt that expects JSON must end with: `CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):`

### Zod Schema Checklist

1. **Single source of truth**: schemas live in `services/ai/wizardSchemas.ts`. Don't redefine locally in wizard files — import instead.

2. **Adding a field?** Search for all places the schema is used: the wizard, the type export, any fallback objects. The fallback object in the wizard must include the new field.

3. **Shared vs local mismatch**: if a wizard has a local schema duplicate, reconcile it before shipping. The shared schema wins.

### React Hooks Checklist

**Early returns MUST come after all hooks.** This crashes silently on toggle.

```tsx
// ❌ WRONG — crashes when isOpen toggles
if (!isOpen) return null;
const [step, setStep] = useState(0);

// ✅ CORRECT
const [step, setStep] = useState(0);
const chatRef = useRef<HTMLDivElement>(null);
if (!isOpen) return null;  // after ALL hooks
```

Affected wizards caught in audit: `InteroceptionWizard`, `IFSWizard`. Check any wizard that has `if (!isOpen) return null` or similar guards.

### Pre-Commit Checklist

```bash
npm run build          # MUST pass — catches TS errors and bundle issues
```

- [ ] AI prompts have JSON templates with concrete values
- [ ] JSON field names match the Zod schema
- [ ] No early returns before hooks
- [ ] Schemas imported from `wizardSchemas.ts`, not redefined locally
- [ ] `npm run build` passes

---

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

