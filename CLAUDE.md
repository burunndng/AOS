# CLAUDE.md — AOS (Aura Operating System)

> Integral Life Practice platform: Body, Mind, Spirit, Shadow development through AI-guided wizards, assessments, and coaching.

## Quick Start

```bash
npm install && cp .env.example .env   # Fill in Supabase + OpenRouter + Gemini keys
npm run dev                            # http://localhost:3000
npm run build                          # Primary validation — MUST pass before commit
npm run test                           # Vitest suite
```

## Critical Rules

**STOP and ask before modifying:** `App.tsx`, `types.ts`, `constants.ts`, `package.json`, `*config.*`, `services/intelligenceHub.ts`, `services/aiService.ts`, `src/lib/storageManager.ts`

**Always:**
- Ship complete code. No placeholders, no stubs, no "add later."
- Run `npm run build` after every change. Do not commit on failure.
- Write a test if none exist. Minimum: happy path + one error case.
- All hooks before any early return (`if (!isOpen) return null` AFTER all `useState`/`useRef`/etc.)
- All types in `types.ts` — single source of truth.
- No DB calls from components — always go through the service layer.
- Read `LEARNINGS.md` before starting. Append new patterns after shipping.

**`npm run type-check` has known pre-existing errors — ignore ONLY these:**
- `forumService.ts` — Supabase type mismatches on forum queries
- `schemaReflectionService.ts` — dynamic schema inference types
- `supabaseClient.ts` — generated type gaps

Any OTHER type error is real and must be fixed.

## Task Tracking (Beads)

```bash
bd create "Task description"    # Create task at session start
bd close <id>                   # Mark complete
bd sync                         # Sync state
```

State in `.beads/export-state/` — committed to git.

## Architecture

**Pure frontend SPA** — no backend server. All LLM and DB calls from browser.

```
Browser (React SPA)
├── Wizards (36 guided practice tools) ──┐
├── AI Coach (Construct) ──┼──▶ Service Layer ──┬──▶ Supabase (insights, sessions, guidance, forum)
├── Intelligence Hub ──────┘    (intelligenceHub.ts)├──▶ localStorage (coach msgs, drafts, cache)
│                                                   └──▶ Web Worker (heavy analysis)
└── OpenRouter API (Grok 4.1 Fast → Qwen 3 30B fallback → static fallback)
```

**Key constraints:**
- No `/api` routes — everything client-side
- AI Coach conversations: localStorage ONLY (privacy requirement — never Supabase)
- Heavy Intelligence Hub analysis runs in Web Worker (`src/workers/intelligenceHubWorker.ts`), falls back to sync
- Both authenticated (Supabase RLS) and anonymous (localStorage fallback) users supported

## Environment Variables

All browser-exposed vars need `VITE_` prefix. Set in `.env` locally, Vercel dashboard for prod.

| Variable | Required | Purpose |
|----------|----------|---------|
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Supabase public anon key (RLS-scoped) |
| `VITE_OPENROUTER_API_KEY` | Yes | LLM calls via OpenRouter |
| `VITE_GEMINI_API_KEY` | Yes | Voice/audio generation |
| `VITE_BOT_USER_ID` | No | AI Coach forum bot UUID |
| `VITE_OPENAI_API_KEY` | No | RAG embeddings only |
| `VITE_SUPABASE_S3_*` | No | RAG document upload |
| `VITE_SENTRY_DSN` | No | Sentry error tracking (production only) |

## Project Structure

**Most code lives at project root, NOT inside `src/`.**

```
/
├── types.ts                    # ALL interfaces — single source of truth
├── constants.ts                # Practice data, module definitions
├── components/
│   ├── wizards/                # 36 guided practice wizards (+ 6 sub/utility wizards)
│   ├── tabs/                   # 24+ tab views
│   ├── shared/                 # WizardFrame, MerkabaCoach, AppOnboarding, WizardErrorBoundary
│   ├── forum/                  # Forum components
│   ├── visualizations/         # D3, Three.js, Sacred Geometry icons
│   ├── coach/                  # AI Coach chat interface
│   └── WizardRoutes.tsx        # Lazy-loaded wizard routing
├── services/                   # 70+ service files
│   ├── supabaseClient.ts       # DB client + auth (never use Prisma)
│   ├── intelligenceHub.ts      # AI orchestration brain
│   ├── aiService.ts            # AI function re-exports
│   ├── ai/aiCore.ts            # callGrokThenAIJson, generateText, fallback chains
│   ├── ai/wizardSchemas.ts     # Zod schemas — single source for all wizards
│   ├── openRouterService.ts    # LLM API calls
│   ├── insightGenerator.ts     # Per-wizard insight generation
│   ├── insightDatabaseService.ts
│   ├── guidanceDatabaseService.ts
│   ├── intelligenceCacheService.ts
│   └── intelligenceHubWorkerClient.ts
├── contexts/                   # React Context providers (AuthContext, InsightsContext, etc.)
├── hooks/                      # useWizardDraft, useResponsive, useStorage, etc.
├── data/                       # Static content (assessments, practices, audio)
├── utils/                      # modelFallback, crisisDetection, etc.
├── config/                     # specialistAgents.ts
├── src/
│   ├── workers/                # Web Workers (intelligence hub analysis)
│   ├── types/                  # Additional type files
│   └── lib/                    # storageManager, systemPrompts, iconMap, theme
├── .claude/agents/             # Specialized Claude agents
├── STATUS.md                   # Recent changes log — check at session start
└── LEARNINGS.md                # Reusable patterns — read before work, append after
```

## Supabase

Hosted Supabase (not local). Access via `supabase` client from `services/supabaseClient.ts`.
Auth via `supabase.auth` + `useAuth()` hook from `contexts/AuthContext.tsx`.

| Table | Purpose |
|-------|---------|
| `integrated_insights` | Wizard outputs, patterns, shadow work suggestions |
| `wizard_sessions` | Session history for all wizards |
| `intelligent_guidance` | Cached Intelligence Hub AI analysis (24hr TTL) |
| `user_profiles` | Display names, preferences |
| `forum_threads` | Community discussion threads |
| `forum_posts` | Thread replies |

## Intelligence Hub Pipeline

### Per-Wizard Insights
Wizard completes → `insightGenerator.ts` → Grok 4.1 Fast → `IntegratedInsight` → Supabase + localStorage fallback

**`IntegratedInsight` key fields:** `mindToolType`, `detectedPattern`, `suggestedShadowWork`, `suggestedNextSteps`, `confidenceScore`, `lineage`

Not all wizards generate insights — only those where pattern detection adds value (shadow work, mind tools, body assessments). Utility wizards (e.g. workout generator) skip this.

**Adding insight-generating wizards requires TWO steps — missing either causes runtime crashes:**
1. Add to `WIZARD_INSIGHT_POLICY.interactive` in `constants.ts`
2. Add to the `wizardType` union in `InsightGenerationInput` in `services/insightGenerator.ts`

### Cross-Wizard Synthesis
```
All IntegratedInsights
  → Main thread engines (patternRecognition, crossModal, predictiveGuidance, confidence, tonalShifter, practiceSequencer, practiceSubstitution)
  → Web Worker (recurringThemes, crossPracticeConnections, contradictions)
  → Grok 4.1 Fast synthesis (3000 tokens)
  → IntelligentGuidance cached 24hr (Supabase + localStorage)
```

**Incremental updates:** < 3 new insights → skip AI, update cache locally. After 5 incremental updates → force full reanalysis.

## AI Service Pattern

All AI functions use `callGrokThenAIJson()` with Zod schemas.
**Model chain:** Grok 4.1 Fast → Qwen 3 30B (`qwen/qwen3-30b-a3b-instruct-2507`) → static fallback (never crashes).

### AI Prompt Rules

1. **Verify prompt is actually used** — grep the wizard file to confirm it imports and calls the prompt. (Real bug: `CONTEMPLATIVE_INQUIRY_PROMPT` was edited for 2 sessions before discovering the wizard uses an inline prompt.)

2. **JSON templates must use concrete example values:**
   - ❌ `"bodyScore": 0.0-1.0` → model returns literal string `0.0-1.0`
   - ❌ `"totalWeeklyMinutes": number` → model returns literal word `number`
   - ✅ `"bodyScore": 0.65`
   - ✅ `"totalWeeklyMinutes": 115`

3. **Optional fields: real example value + instruction outside JSON block:**
   - ❌ `"avoidancePattern": "optional — omit if no clear pattern"` → returned literally
   - ✅ `"avoidancePattern": "Shadow work avoided for 3 weeks"` + note after closing `}`

4. **Field names must exactly match Zod schema** — mismatch causes `ZodError` on every call.

5. **Use `p.id` not `p.name`** for practice references (e.g. `shadow-journaling` not `"Shadow Journaling"`).

6. **Every JSON-expecting prompt must end with:** `CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):`

7. **Prevent AI language elevation** — when reflecting user text back, explicitly say "use the user's OWN words and register — do not translate to clinical or spiritual vocabulary." Without this, LLMs convert "deal with my dad stuff" → "explore intergenerational paternal attachment patterns."

8. **Prevent AI interpretive drift in theme extraction** — require "DESCRIPTIVE labels only — use the user's own words, ban archetypal/mythological/framework labels." Without this, LLMs label themes as "Hero's Journey" or "Shadow Integration" instead of the user's actual language.

### Zod Schema Rules

- Schemas live in `services/ai/wizardSchemas.ts` — import, don't redefine locally.
- Adding a field? Update: schema, type export, AND fallback objects in the wizard.
- Local schema duplicates in wizards must be reconciled — shared schema wins.

## Wizards

**Mind:** SubjectObject, PolarityMapper, KeganAssessment, PerspectiveShifter, AdaptiveCycle, BiasDetective, BiasFinder, Decision, SchemaDetective, ImmunityToChange, EightZones, ExaminingCoreBelief, DBTCoach, MoralReasoning, CoherenceAudit, AXIS, FourQuadrantCatalyst

**Shadow:** IFS, BigMindProcess, ShadowJournaling, ThreeTwoOne, MemoryReconsolidation, RelationalPatternChatbot, GoldenShadow, PsychedelicJourney, RelationalBlueprint

**Body:** Bioenergetics, IntegralBodyArchitect, DynamicWorkoutArchitect, SomaticGenerator, Meditation, JhanaTracker, AttachmentAssessment, AttachmentPractice, Interoception, LifeArchitecture

**Spirit:** RoleAlignment, ContextAIRootCause, StatesTraining, ContemplativeInquiry, UltimateConcern, TreeOfLife, IntegralPracticeDesigner, SexologyCoach, TherapyStyle, ChronobiologyProtocol

**Utility/sub:** ExportData, ForumThread, BioenergeneticsSubWizard

**Crisis detection (P0 — non-negotiable):**
- Every Shadow wizard and every Spirit wizard that handles raw emotional/existential content must call `detectCrisisLevel()` on all user text inputs
- Import: `import { detectCrisisLevel } from '../../utils/crisisDetection'` + `import SafetyBanner from '../shared/SafetyBanner'`
- Render `<SafetyBanner crisisLevel={crisisLevel} />` when `crisisLevel !== 'none'`
- HIGH crisis blocks progression; CONCERN shows banner but allows continuation
- Do not implement custom crisis logic per-wizard — always use the shared pattern

**Shared patterns:**
- `WizardFrame` for consistent header/footer/progress
- `useWizardDraft` hook for localStorage draft persistence
- Responsive: `text-xs sm:text-sm`, `p-2 sm:p-3`
- Lazy-loaded via `WizardRoutes.tsx`
- localStorage keys: `aura-*` prefix

## UI ("Alchemical Void" Theme)

- Dark stone/slate backgrounds (`bg-stone-950`, `bg-slate-950`)
- Module accents: amber (Mind), emerald (Body), purple (Shadow), teal (Spirit), rose (alerts)
- Serif headings (`font-serif` = Cormorant Garamond)
- Icons from `components/visualizations/SacredGeometryIcons/` (not Lucide Sparkles)
- Coach avatar: `AnimatedMerkabaCoach.tsx` with state-responsive effects
- Mobile-first: `dvh` units (not `vh`), 44px min touch targets (WCAG 2.1 AA)
- Lazy load components > 50KB
- Text inputs in isolated sub-components (prevents INP lag)

## localStorage

All keys prefixed `aura-*`. Managed by `src/lib/storageManager.ts`.
- History arrays capped at 75 sessions per wizard type (auto-trims oldest)
- AI Coach conversations (privacy — never Supabase)
- `intelligentGuidanceCache` — 24hr hub cache
- `integratedInsights` — offline fallback

## Decision Authority

| Just Do It | Tell User What You Did | Ask First |
|------------|----------------------|-----------|
| Fix types, null-safety, dead code | Add dependencies, change API call patterns, modify service interfaces | Delete features, change architecture, modify protected files |

## Agent Delegation

| Task | Agent |
|------|-------|
| UI/UX work | `.claude/agents/ui-engineer-pro-modern-frontend-mastery-agent` |
| D3/visualization | `.claude/agents/viz-god` |
| LLM debugging | `.claude/agents/llm-debugger` |
| Psychology content | `.claude/agents/psychology-therapy-devsmi` |
| Design review/audit | `.claude/agents/auraos-design-expert` |
| Icon generation | `.claude/subagents/icon-generator.md` via Task tool |

## Deployment

- **Platform:** Vercel (auto-deploys from GitHub)
- **URL:** https://auraos.space
- **Build:** `vite build`, Node 22.x
- **Env vars:** Vercel dashboard (same keys as `.env`)

## Session Workflow

1. Read `STATUS.md` and `LEARNINGS.md`
2. Create beads tasks: `bd create "description"`
3. Make changes, run `npm run build` after each
4. Close tasks: `bd close <id>`
5. Update `STATUS.md` with what changed
6. Append new patterns to `LEARNINGS.md`

## Failure Modes

| If You Catch Yourself... | Do This Instead |
|--------------------------|-----------------|
| Writing placeholder/stub code | Write real implementation now |
| No tests exist for the change | Write test first |
| Debating approach for 3+ messages | Test both, pick winner |
| Writing vague TODO | Fix now or `// TODO(known): [what] — [why not fixable here]` |
| Reprinting entire files | Use `git diff` |
| Solving same problem twice | Check/update `LEARNINGS.md` |

## Design Context

### Users
Three overlapping archetypes in equal measure:
- **Seekers in growth** — actively working on psychological/spiritual development, curious and motivated
- **Therapy-adjacent users** — processing difficult experiences, needing safety and containment
- **Intellectual explorers** — drawn to Integral Theory as a rigorous framework, cerebral and engaged

Users open AOS in moments of intentional self-examination — not casual browsing. The interface must meet that seriousness.

### Brand Personality
**Sacred · Rigorous · Mysterious · Empowering · Clear**

AOS occupies a rare intersection: intellectually credible AND spiritually alive. It takes shadow work, developmental theory, and contemplative practice seriously — without dumbing them down or softening them into wellness-brand comfort.

### Aesthetic Direction
- **Theme:** "Alchemical Void" — dark stone/slate backgrounds (`bg-stone-950`, `bg-slate-950`)
- **Module accents:** amber (Mind), emerald (Body), purple (Shadow), teal (Spirit), rose (alerts/crisis)
- **Typography:** Cormorant Garamond (`font-serif`) for headings — elegant, antiquarian weight
- **Icons:** Sacred geometry (`components/visualizations/SacredGeometryIcons/`) — never Lucide Sparkles
- **Core emotion to evoke:** Profound depth — *this goes somewhere most apps don't*

**Anti-references (explicitly avoid):**
- Corporate wellness pastels — no Calm, Headspace, or BetterHelp softness
- New-age kitsch — no crystals-and-stars aesthetic; must feel intellectually credible
- Clinical sterility — not a therapy app, not a medical product

### Design Principles
1. **Depth over delight** — every interaction should feel like it matters. Avoid playful or whimsical UI flourishes.
2. **Sacred containment** — dark, bounded spaces create psychological safety for shadow work. Light = exposure; dark = depth.
3. **Credible gravity** — typography, spacing, and copy must signal intellectual seriousness. No fluffy microcopy.
4. **Earned revelation** — information unfolds progressively. Resist showing everything at once; create a sense of layers.
5. **Embodied precision** — WCAG 2.1 AA accessibility is non-negotiable. 44px touch targets. `dvh` not `vh`. Mobile-first always.

---

## LEARNINGS.md Format

```
## [Pattern Name] — [Date]
What: [one line]
Where: [file:lines]
Reuse when: [condition]
```
```
