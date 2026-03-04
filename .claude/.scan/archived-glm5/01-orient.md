# Project Map

## Stack
- Language: TypeScript
- Framework: React 19 (with React Router DOM v7)
- Styling: Tailwind CSS v4 + clsx + tailwind-merge + framer-motion + custom "Alchemical Void" theme
- State management: React Context (7+ providers: Auth, Practice, User, Insights, AI, Wizard, Navigation, Modal) + localStorage
- Database/persistence: Supabase (Postgres via supabase-js client-side) + localStorage fallback
- Auth: Supabase Auth (RLS for authenticated users, anonymous localStorage fallback)
- Build tool: Vite v6
- Test framework: Vitest v4

## Directory Structure
```
.
├── api/                    # Vercel serverless functions (stripe-*, forum-bot-*)
├── components/             # Main UI (~24 tabs + 47+ wizards + shared/modals)
│   ├── wizards/            # 47 lazy-loaded wizards
│   ├── tabs/               # 24+ tab views
│   ├── shared/             # WizardFrame, MerkabaCoach, ErrorBoundary
│   └── WizardRoutes.tsx, TabRoutes.tsx, ModalRoutes.tsx
├── services/               # 70+ services (supabaseClient, aiService, insightGenerator, etc.)
├── contexts/               # 7+ context providers
├── hooks/                  # useWizardDraft.ts, etc.
├── constants.ts            # Practices, modules, WIZARD_INSIGHT_POLICY
├── types.ts                # All interfaces (~28k lines)
└── src/                    # Workers, lib/storageManager.ts
```

## Routes (Tab-based, not file-based)
Navigation via activeTab/activeWizard strings in contexts.

| Tab | Component | File |
|-----|-----------|------|
| dashboard | DashboardTab | components/tabs/DashboardTab.tsx |
| practice-hub | PracticeHubTab | components/tabs/PracticeHubTab.tsx |
| mind-tools | MindToolsTab | components/tabs/MindToolsTab.tsx |
| shadow-tools | ShadowToolsTab | components/tabs/ShadowToolsTab.tsx |
| body-tools | BodyToolsTab | components/tabs/BodyToolsTab.tsx |
| spirit-tools | SpiritToolsTab | components/tabs/SpiritToolsTab.tsx |
| insights-hub | InsightsHubTab | components/tabs/InsightsHubTab.tsx |
| recommendations | RecommendationsTab | components/tabs/RecommendationsTab.tsx |
| forum | ForumTab | components/tabs/ForumTab.tsx |
| ...24+ tabs | | |

## Wizards (47 total)
Body (10): Bioenergetics, IntegralBodyArchitect, DynamicWorkoutArchitect, SomaticGenerator, Meditation, JhanaTracker, AttachmentAssessment, AttachmentPractice, Interoception, LifeArchitecture

Mind (17): SubjectObject, PolarityMapper, KeganAssessment, PerspectiveShifter, AdaptiveCycle, BiasDetective, BiasFinder, Decision, SchemaDetective, ImmunityToChange, EightZones, ExaminingCoreBelief, DBTCoach, MoralReasoning, CoherenceAudit, AXIS, FourQuadrantCatalyst

Shadow (9): IFS, BigMindProcess, ShadowJournaling, ThreeTwoOne, MemoryReconsolidation, RelationalPatternChatbot, GoldenShadow, PsychedelicJourney, RelationalBlueprint

Spirit (10): RoleAlignment, ContextAIRootCause, StatesTraining, ContemplativeInquiry, UltimateConcern, TreeOfLife, IntegralPracticeDesigner, SexologyCoach, TherapyStyle, ChronobiologyProtocol

## Build & Run
- Install: npm install && cp .env.example .env
- Dev: npm run dev
- Build: npm run build
- Test: npm run test
- Type-check: npm run type-check