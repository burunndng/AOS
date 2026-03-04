# Project Map

## Stack
- Language: TypeScript
- Framework: React (v19)
- Router: react-router-dom (v7)
- Styling: Tailwind CSS (v4)
- State management: React Context (Practice, User, Insights, AI, Wizard, Navigation, Modal, Auth, Subscription)
- Database/persistence: Supabase + localStorage
- Auth: Supabase Auth
- Build tool: Vite (v6)
- Test framework: Vitest

## Directory Structure
- `components/`: React components
  - `wizards/`: 36+ guided practice wizards
  - `tabs/`: Main navigation views (Dashboard, Body, Mind, Spirit, Shadow, etc.)
  - `shared/`: Common UI elements (WizardFrame, NavSidebar, etc.)
  - `forum/`: Community discussion components
  - `visualizations/`: D3, Three.js visualizations
- `services/`: Business logic and API integration
  - `ai/`: Core AI orchestration (Grok, Qwen, Gemini)
  - `supabaseClient.ts`: Database and Auth client
  - `intelligenceHub.ts`: AI synthesis brain
- `contexts/`: React Context providers for global state
- `hooks/`: Custom React hooks
- `data/`: Static content and assessment definitions
- `types.ts`: Central source of truth for all TypeScript interfaces

## Every Route
| Route (Tab/Wizard) | Component | File | Auth Required? | Notes |
|-------|-----------|------|---------------|-------|
| dashboard | DashboardTab | components/tabs/DashboardTab.tsx | no | Main entry point |
| body-tools | BodyToolsTab | components/tabs/BodyToolsTab.tsx | no | Body module hub |
| mind-tools | MindToolsTab | components/tabs/MindToolsTab.tsx | no | Mind module hub |
| spirit-tools | SpiritToolsTab | components/tabs/SpiritToolsTab.tsx | no | Spirit module hub |
| shadow-tools | ShadowToolsTab | components/tabs/ShadowToolsTab.tsx | no | Shadow module hub |
| practice-hub | PracticeHubTab | components/tabs/PracticeHubTab.tsx | no | Central practice menu |
| stack | StackTab | components/tabs/StackTab.tsx | no | Current user practice stack |
| browse | BrowseTab | components/tabs/BrowseTab.tsx | no | All available practices |
| tracker | TrackerTab | components/tabs/TrackerTab.tsx | no | Daily completion tracking |
| streaks | StreaksTab | components/tabs/StreaksTab.tsx | no | Practice consistency |
| insights-hub | InsightsHubTab | components/tabs/InsightsHubTab.tsx | no | AI patterns hub |
| my-insights | MyInsightsTab | components/tabs/MyInsightsTab.tsx | no | Personal insight history |
| recommendations | RecommendationsTab | components/tabs/RecommendationsTab.tsx | no | AI-driven suggestions |
| aqal | AqalTab | components/tabs/AqalTab.tsx | no | Four-quadrant report |
| forum | ForumTab | components/tabs/ForumTab.tsx | yes | Community discussions |
| profile | ProfileTab | components/tabs/ProfileTab.tsx | yes | User settings |
| wizard: axis | AXISWizard | components/wizards/AXIS/AXISWizard.tsx | no | Integral reflection |
| wizard: 321 | ThreeTwoOneWizard | components/wizards/ThreeTwoOneWizard.tsx | no | 3-2-1 Shadow process |
| wizard: ifs | IFSWizard | components/wizards/IFSWizard.tsx | no | Parts work |
| wizard: bias | BiasDetectiveWizard | components/wizards/BiasDetectiveWizard.tsx | no | Cognitive bias |
| wizard: kegan | KeganAssessmentWizard | components/wizards/KeganAssessmentWizard.tsx | no | Developmental stage |
| wizard: somatic | SomaticGeneratorWizard | components/wizards/SomaticGeneratorWizard.tsx | no | Body awareness |
| wizard: bioenergetics | BioenergeneticsWizard | components/wizards/BioenergeneticsWizard.tsx | no | Energy work |
| ... and 25+ more wizards | See WizardRoutes.tsx | components/wizards/ | mixed | ... |

## Data Models
| Model | File | Fields | Used By |
|-------|------|--------|---------|
| Practice | types.ts | id, name, description, module, timePerWeek, roi, difficulty, etc. | BrowseTab, StackTab |
| IntegratedInsight | types.ts | id, mindToolType, mindToolName, detectedPattern, suggestedWork, suggestedNextSteps, status | InsightsHubTab, IntelligenceHub |
| AXISSession | types.ts | id, activityType, title, intention, status, synthesisBrief | AXISWizard |
| ThreeTwoOneSession | types.ts | id, date, trigger, faceItAnalysis, dialogueTranscript, embodimentAnalysis, integrationPlan | ThreeTwoOneWizard |
| IFSSession | types.ts | id, date, partId, transcript, integrationNote, currentPhase | IFSWizard |
| UserProfile | types.ts | id, email, display_name, preferences, created_at | ProfileTab, AuthContext |
| ForumThread | types.ts | id, title, category, reply_count, view_count, is_pinned | ForumTab |
| IntelligentGuidance | types.ts | synthesis, primaryFocus, recommendations, reasoning, cautions | RecommendationsTab |

## API / Service Layer
| Endpoint/Function | Method | File | Called From | Notes |
|-------------------|--------|------|------------|-------|
| supabase.auth.* | various | services/supabaseClient.ts | AuthContext, ProfileTab | Supabase Auth |
| supabase.from('...').* | various | services/supabaseClient.ts | various services | Supabase DB access |
| generateOpenRouterResponse | POST | services/openRouterService.ts | aiCore.ts, intelligenceHub.ts | LLM orchestration |
| getIntelligentGuidance | internal | services/intelligenceHub.ts | AIContext | Main AI brain |
| detectPatternsAndSuggestShadowWork | internal | services/insightGenerator.ts | various wizards | Per-session insight |

## Navigation Structure
- **Desktop:** NavSidebar (left) providing access to Dashboard, Hub, Stack, Browse, Tracker, Insights, Community, and more.
- **Mobile:** BottomNavBar with core tabs (Dashboard, Hub, Stack, Insights, Profile).
- **Global:** AnimatedMerkabaCoach (bottom right) for AI interaction and navigation to wizards.
- **Command Palette:** Cmd+K for quick navigation across all tabs.

## Key Files
- `App.tsx`: Root component with routing and providers.
- `types.ts`: Central type definitions.
- `constants.ts`: Core practice and module data.
- `WizardRoutes.tsx`: Lazy-loaded wizard routes.
- `TabRoutes.tsx`: Lazy-loaded tab routes.
- `services/intelligenceHub.ts`: Central AI logic.
- `services/supabaseClient.ts`: DB/Auth client.
- `contexts/AuthContext.tsx`: User session management.
- `contexts/InsightsContext.tsx`: AI insights management.

## Build & Run
- Install: `npm install`
- Dev: `npm run dev`
- Build: `npm run build`
- Test: `npm run test`
- Lint: `npm run type-check` (tsc)

## Initial Observations
The AOS platform is a massive, near-complete Integral Life Practice SPA. It features a sophisticated AI orchestration system (Intelligence Hub) that synthesizes data from 36+ specialized wizards into unified guidance. The architecture is purely client-side, leveraging Supabase for persistence and OpenRouter for LLM access. The project is well-structured but highly complex, with a strong emphasis on type safety (types.ts) and modularity.
