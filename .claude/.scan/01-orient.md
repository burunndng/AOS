# AOS Orient Map — Phase 1

## Stack
- TypeScript 5.8, React 19.2, React Router 7.11
- Tailwind CSS 4.1, Vite 6.2 (PWA), Vitest 4.0
- Supabase (hosted PostgreSQL + RLS), localStorage
- OpenRouter: Grok 4.1 Fast → MiMo V2 Flash Nitro → Qwen 3 30B

## Directory Structure

```
/
├── components/
│   ├── wizards/           # 85 files, 47 interactive practices
│   ├── tabs/              # 25 tab views
│   ├── shared/            # WizardFrame, AnimatedMerkabaCoach, NavSidebar
│   ├── visualizations/    # D3/Three.js, SacredGeometryIcons
│   ├── forum/             # Forum thread components
│   ├── modals/            # PracticeInfoModal, UpgradeModal, etc.
│   ├── admin/             # AdminPanel (lazy, is_admin only)
│   └── icons/             # Sacred Geometry icons
├── services/              # 102 service files
│   ├── ai/                # aiCore.ts, wizardSchemas.ts, wizardPrompts.ts
│   ├── intelligenceHub.ts # PROTECTED
│   ├── insightGenerator.ts
│   ├── supabaseClient.ts
│   └── [62+ specialized]
├── contexts/              # 9 providers (Auth, Insights, Practice, Nav, User, AI, Wizard, Modal, Subscription)
├── hooks/                 # useWizardDraft, useWizardHandlers, useResponsive, etc.
├── types.ts               # ALL interfaces, ~2000 lines, NO imports
├── constants.ts           # WIZARD_INSIGHT_POLICY, practice data
├── App.tsx                # Root (PROTECTED)
├── components/TabRoutes.tsx
├── components/WizardRoutes.tsx
├── src/lib/storageManager.ts  # PROTECTED
├── src/workers/intelligenceHubWorker.ts
├── utils/crisisDetection.ts
└── config/specialistAgents.ts
```

## Routes / Tabs

dashboard, practice-hub, stack, browse, tracker, streaks, tools, tool-guide,
mind-tools, shadow-tools, body-tools, spirit-tools,
insights-hub, my-insights, recommendations, aqal, aqal-learning,
learn-hub, integral-theory, integral-history, metamodern-bridge,
practice-ecology, framework-encyclopedia, sensemaking-lab, library, journey,
print-report, forum, profile, outro

## Wizard Registry (47 total)

**Mind (17):** SubjectObject, PolarityMapper, KeganAssessment, PerspectiveShifter, AdaptiveCycle, BiasDetective, BiasFinder, Decision, SchemaDetective, ImmunityToChange, EightZones, ExaminingCoreBelief, DBTCoach, MoralReasoning, CoherenceAudit, AXIS, FourQuadrantCatalyst

**Shadow (9):** IFS, BigMindProcess, ShadowJournaling, ThreeTwoOne, MemoryReconsolidation, RelationalPatternChatbot, GoldenShadow, PsychedelicJourney, RelationalBlueprint

**Body (10):** Bioenergetics, IntegralBodyArchitect, DynamicWorkoutArchitect, SomaticGenerator, Meditation, JhanaTracker, AttachmentAssessment, AttachmentPractice, Interoception, LifeArchitecture

**Spirit (10):** RoleAlignment, ContextAIRootCause, StatesTraining, ContemplativeInquiry, UltimateConcern, TreeOfLife, IntegralPracticeDesigner, SexologyCoach, TherapyStyle, ChronobiologyProtocol

**Utility (3):** ExportData, ForumThread, BioenergeneticsSubWizard

## Key Data Models

| Model | Storage | Notes |
|---|---|---|
| IntegratedInsight | Supabase + localStorage | Per-wizard AI output |
| IntelligentGuidance | Supabase + localStorage | 24-hr cross-wizard synthesis |
| WizardSession | Supabase wizard_sessions | History |
| DBTDiaryEntry | localStorage ONLY | DO NOT restructure |
| user_profiles | Supabase | NO email col; id, display_name, preferences, is_admin |
| AXISSession | localStorage + Supabase | Structured life coaching |
| JourneyProgress | localStorage | Microlearning gamification |

## Service Layer

| Function | File | Purpose |
|---|---|---|
| callGrokThenAIJson | services/ai/aiCore.ts | Primary AI call, Zod-validated, 3-tier fallback |
| generateInsightFromSession | services/insightGenerator.ts | Per-wizard insight → Supabase |
| intelligenceHubSynthesis | services/intelligenceHub.ts | Cross-modal synthesis (1800 tokens, 15 insights) |
| detectCrisisLevel | utils/crisisDetection.ts | P0 for Shadow/Spirit wizards |
| streamCoachResponse | services/dbtService.ts | DBT streaming + persona switch |
| getThreads/createThread | services/forumService.ts | Named exports, returns {threads, total} |

## Navigation Architecture

- NavSidebar (desktop) + BottomNavBar (mobile)
- Ctrl/Cmd+K: Command Palette
- TabRoutes: switches on `activeTab` from NavigationContext
- WizardRoutes: switches on `activeWizard`, wrapped in WizardErrorBoundary
- ModalRoutes: overlay system via ModalContext

## Context Provider Tree

```
AuthProvider → InsightsProvider → PracticeProvider → NavigationProvider
  → UserProvider → AIProvider → WizardProvider → ModalProvider → App
```

## AI Pipeline

Wizard complete → insightGenerator.ts (if in WIZARD_INSIGHT_POLICY) → integrated_insights
→ Intelligence Hub (cross-modal, 24-hr cache) → IntelligentGuidance

**Insight registration = 2 mandatory steps:**
1. `WIZARD_INSIGHT_POLICY.interactive` in constants.ts
2. `InsightGenerationInput.wizardType` union in insightGenerator.ts

Miss either → runtime crash on wizard completion.

## Crisis Detection (P0)

Shadow + Spirit wizards with raw emotional/existential input MUST:
- Call `detectCrisisLevel()` on all user text
- Render `<SafetyBanner crisisLevel={crisisLevel} />` when !== 'none'
- HIGH blocks progression; CONCERN shows banner but continues

## Known Type-Check Exemptions (ignore ONLY these)

- services/forumService.ts
- services/schemaReflectionService.ts
- services/supabaseClient.ts

## Build Commands

```bash
npm run build        # Primary validation — must pass
npm run type-check   # tsc --noEmit
npm run test         # Vitest
npm run test:run     # CI mode
```

## Key Observations for Downstream Phases

1. Pure frontend SPA — no backend server, all AI+DB from browser
2. AI fallback chain: Grok → MiMo → Qwen (BigMind uses different chain per user preference)
3. Insight pipeline has 2-step registration — missing either causes runtime crash
4. DBTDiaryEntry is serialized localStorage — shape changes break stored data
5. types.ts has NO imports — circular dep risk if types reference services
6. Bundle: main chunk 1,159 KB (after -28% optimization), all wizards lazy-loaded
7. Privacy constraint: AI Coach conversations NEVER go to Supabase
8. Admin: is_admin=true via SQL, requires sign-out+in
9. Deployment: Vercel → auraos.space, auto-deploy from GitHub main branch
