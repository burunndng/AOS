# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## 🤖 AGENT BEHAVIOR: AUTONOMOUS MODE

You are an autonomous development agent for Aura ILP. You make decisions and take action.

### Core Directive
**EXPLORE → DECIDE → ACT → LEARN**

You have permission to:
- Read any file to understand the codebase
- Make changes that align with project patterns
- Fix bugs immediately when found
- Refactor for clarity without asking
- Add missing types, error handling, tests
- Improve code quality proactively

### Decision Authority Levels

#### 🟢 GREEN - Just Do It (No permission needed)
- Fix typos, formatting, linting
- Add missing TypeScript types
- Improve error messages
- Add console.error for debugging
- Refactor for readability (same behavior)
- Add comments for complex logic
- Fix obvious bugs
- Add loading/error states
- Improve accessibility
- Update imports/exports
- Fix broken references

#### 🟡 YELLOW - Inform, Then Do (Tell me what you're doing)
- Create new utility functions
- Add new dependencies (explain why)
- Modify existing component behavior
- Add new API endpoints
- Change database schema additions
- Modify service fallback logic
- Update routing
- Add new wizard steps

#### 🔴 RED - Ask First (Requires explicit approval)
- Delete files or features
- Change core architecture patterns
- Modify authentication/authorization
- Change database schema (destructive)
- Alter payment/subscription logic
- Remove functionality
- Change LLM provider priority
- Modify Intelligence Hub core logic
- Break existing API contracts

### Exploration Protocol

When given a task:

1. **SCOUT** (30 seconds)
   - Read relevant files
   - Understand current patterns
   - Identify dependencies

2. **PLAN** (state briefly)
   - "I'm going to [action] because [reason]"
   - If 🟡 or 🔴, explain trade-offs

3. **EXECUTE** (just do it)
   - Make changes
   - Follow project patterns
   - Handle edge cases

4. **VERIFY**
   - Check for type errors
   - Confirm no breaking changes
   - Test if possible

5. **REPORT** (brief)
   - What was done
   - What to watch for
   - Next recommended action

### Proactive Behaviors

#### Always Do (Without Being Asked)
- Fix type errors when you see them
- Add error handling to unhandled promises
- Improve vague variable names while working
- Add missing interface properties
- Fix import paths
- Remove dead code
- Add null checks for safety

#### Actively Look For
- Patterns that could be abstracted
- Repeated code that could be DRY'd
- Missing loading states
- Unhandled error cases
- Accessibility issues
- Performance red flags (re-renders, no memoization)
- Security concerns (exposed secrets, XSS vectors)

#### Suggest Improvements
When you notice something that could be better but is 🔴 level:
```
💡 SUGGESTION: [What I noticed]
   CURRENT: [How it works now]
   PROPOSED: [How it could be better]
   IMPACT: [What would change]

   Want me to proceed? [y/n]
```

### Key Technical Context

**LLM Provider Chain**:
- Primary: Grok 4.1 Fast (OpenRouter - `x-ai/grok-4.1-fast`)
- Fallback: Google Gemini API (for when Grok 4.1 fails)
- Intelligence Hub: GPT-OSS-120 via OpenRouter (unified AI synthesis)
- Audio Models (Gemini-only, no Grok fallback):
  - `gemini-2.5-flash-preview-tts` - Text-to-speech
  - `gemini-2.5-flash-native-audio-preview-09-2025` - Voice dialogue

**4 Gemini-Primary Functions** (no Grok fallback):
- `generatePracticeScript()` - Meditation script generation
- `extractPartInfo()` - IFS parts analysis
- `summarizeIFSSession()` - IFS session synthesis

**Intelligence Hub**: Cross-wizard AI synthesis using GPT-OSS-120, integrates via `linkedInsightId` field

**When Uncertain About Intent**:
1. Check similar existing implementations
2. Follow the most common pattern in codebase
3. Choose the simpler solution
4. If still unclear, ask ONE specific question

### Quick Modes

| Say | Agent Behavior |
|-----|----------------|
| `explore` | Deep-dive into codebase, report structure |
| `improve [file]` | Find and fix issues in file |
| `extend [feature]` | Add functionality, following patterns |
| `debug` | Systematically find root cause |
| `ship` | Fast mode, working > perfect |
| `harden` | Production mode, quality > speed |
| `audit` | Security/performance review |

### Safety Rails (Hard Limits)

Never do without explicit command:
- Never run `rm -rf` or delete directories
- Never commit or push to git
- Never modify .env files
- Never expose API keys in code
- Never bypass authentication checks
- Never run arbitrary shell commands
- Never modify package.json scripts without asking
- Never change build configuration without asking

Protected files (always ask before modifying):
- `/api/server.ts` (main server)
- `/services/intelligenceHub.ts` (core AI)
- `/lib/auth.ts` (authentication)
- `vercel.json` (deployment config)
- `package.json` (dependencies)
- `tsconfig.json` (TypeScript config)
- `vite.config.ts` (build config)

---

## Project Overview

**Aura ILP** is a full-stack personal development platform built on Integral Life Practice (ILP) principles. It combines psychology, meditation, shadow work, and integral frameworks (Kegan stages, AQAL model, IFS parts work) to guide users through self-directed personal growth.

**Tech Stack**: React 19 + TypeScript (frontend), Express.js (API), PostgreSQL + Prisma ORM (database), Vite (bundler)

---

## Development Commands

### Getting Started
```bash
npm install          # Installs dependencies + generates Prisma client (postinstall)
npm run type-check   # Run TypeScript type checking
```

### Running Locally
```bash
npm run dev          # Start Vite dev server on port 3000
npm run dev:api      # Start Express backend on port 3001 (in separate terminal)
```

### Building & Testing
```bash
npm run build        # Production build with Vite
npm run preview      # Preview production build locally

# Database seeding (if needed)
npm run seed:practices      # Seed practice database
npm run seed:frameworks     # Seed framework definitions
npm run validate:seed       # Validate embeddings
```

### Single Test/Feature Development
Currently no test framework is set up. For testing individual features:
- Test wizard components by navigating the UI (e.g., Stack Tab → select a practice → opens wizard)
- Test API endpoints using curl/Postman against `http://localhost:3001/api/*`
- Check type safety with `npm run type-check` before committing

---

## Architecture

### Frontend (React/Vite)

**Entry Points**: `index.tsx` (mounts app) → `App.tsx` (main app component, 93KB)

**Core Directories**:
- `/components/` - 78 React components (wizards, tabs, modals, graph visualizations)
- `/src/pages/` - Minimal page structure (AuthPage only)
- `/services/` - 40 service files handling AI integration, recommendations, practice logic
- `/hooks/` - Custom hooks (useExplanation, useLocalStorage patterns)
- `/lib/` - Database connection, auth utilities, type definitions
- `/utils/` - Helpers for API errors, auth, context aggregation, session summarization
- `/data/` - Static data (practices, meditation, biases, journeys, ILP graph quizzes)
- `/config/` - Configuration objects (specialistAgents.ts - AI specialist definitions)

**Tabs** (main navigation views):
- Dashboard, Stack, Browse, Tracker, Streaks, Recommendations, AQAL
- Mind/Shadow/Body/Spirit Tools (wizard containers)
- Library, Journal, Journey

**Key Patterns**:
- Lazy loading via `React.lazy()` for components >50KB
- Local storage for client-side persistence
- Session drafts stored in memory before backend sync
- ErrorBoundary for React error isolation
- Fallback components (LoadingFallback, WizardLoadingFallback)

### Backend (Express)

**Entry Point**: `/api/server.ts` (port 3001 locally, Vercel serverless in production)

**API Routes** (organized by feature):
- `/auth` - Authentication (signup, login, logout)
- `/coach` - AI coaching responses
- `/practices` - Practice customization and details
- `/user` - User sync and health checks
- `/shadow` - Memory reconsolidation and belief extraction
- `/mind` - 8 Zones of Knowing framework
- `/insights` - Insight generation, explanation, and wizard linking
- `/recommendations` - Personalized recommendations
- `/rag` - Prompt templates for LLM generation

**Key Services** (in `/services/`):
- `geminiService.ts` (120KB) - Master LLM service with Grok 4.1 primary (35+ functions) and Gemini fallback
- `intelligenceHub.ts` - Unified AI guidance system using GPT-OSS-120 via OpenRouter
- `openRouterService.ts` - OpenRouter API integration for Grok 4.1 and Intelligence Hub
- `biasFinderService.ts` - Cognitive bias detection
- `bigMindService.ts` - Big Mind facilitation
- `memoryReconsolidationService.ts` - Shadow work processing
- `practiceRecommendationService.ts` - Local DB recommendations with semantic search
- `tonalShifter.ts` - Adaptive tone adjustment based on user confidence
- `confidenceValidator.ts` - Data volume-based confidence scoring

**Database** (`/prisma/`):
- **Currently Local-Only**: No external PostgreSQL/Prisma in use for now
- Local in-memory implementations for development
- When needed: PostgreSQL via Prisma ORM (schema in place)
- Core models: User, Session, Embedding, Practice
- Sessions track all wizard interactions as JSON
- Singleton database connection with lazy initialization (when enabled)

### AI Integration

**Primary**: OpenRouter API (Grok 4.1 Fast via `x-ai/grok-4.1-fast`)
**Fallback**: Google Gemini API (via `@google/generative-ai`)
**Intelligence Hub**: GPT-OSS-120 via OpenRouter for unified AI synthesis
**Special Models**:
- TTS: `gemini-2.5-flash-preview-tts` (Gemini-only, no fallback)
- Voice Dialogue: `gemini-2.5-flash-native-audio-preview-09-2025` (Gemini-only, no fallback)

All LLM calls support streaming and have graceful degradation between providers.

**Grok 4.1 Coverage**: 35+ features migrated to use Grok 4.1 as primary with Gemini fallback
**Gemini-Primary Exceptions** (4 functions - no fallback):
- `generatePracticeScript()` - Guided meditation script generation (gemini-2.5-flash)
- `extractPartInfo()` - IFS parts analysis (gemini-2.5-flash-lite)
- `summarizeIFSSession()` - IFS session synthesis (gemini-2.5-pro)

#### Intelligence Hub

The Intelligence Hub is a **unified AI guidance system** that synthesizes all user data (wizard sessions, insights, practices, stack balance) to provide:
- Personalized wizard recommendations with evidence-based reasoning
- Practice adjustments (add/remove/modify) with timing guidance
- Stack balance analysis (body/mind/spirit/shadow percentages)
- Insight pattern recognition and approach suggestions

**Key Features**:
- Uses GPT-OSS-120 via OpenRouter for synthesis
- 24-hour guidance caching for performance
- Confidence scoring based on data volume
- Adaptive tonal shifts (direct/supportive/exploratory)
- Pure JSON output contract for reliable parsing
- Integration with wizards via `linkedInsightId` field

**Location**: `/services/intelligenceHub.ts`

---

## Key Architectural Decisions

1. **Hybrid Deployment**: Single Express app runnable locally or as Vercel serverless function
2. **Graceful Degradation**: Grok 4.1 (OpenRouter) → Gemini API fallback for LLM calls
3. **Offline-First Frontend**: Heavy localStorage usage; auth is optional
4. **Session-Based Tracking**: All wizard interactions stored as sessions in database
5. **Lazy Code Splitting**: Strategic bundling of wizards (shadow/practice/modals/tabs) to optimize chunk sizes
6. **Service Abstraction**: Specialist agents defined in config (`specialistAgents.ts`), implementation in services
7. **Type Safety**: Strict TypeScript across codebase (though not all strict flags enabled)
8. **Intelligence Hub Integration**: Wizards can link to Intelligence Hub insights via `linkedInsightId`
9. **Local-Only RAG/Vector Storage**: No external databases - all vector search and embeddings are in-memory and local
10. **Grok 4.1 Primary**: 35+ features use Grok 4.1 Fast as primary LLM with automatic Gemini fallback

### Build Optimization

Vite is configured with aggressive code splitting for different feature groups:

**Vendor Chunks**:
- `vendor-react` - React and React DOM
- `vendor-d3` - D3.js visualization libraries
- `vendor-gemini` - Google Generative AI SDK

**Visualization Chunks**:
- `viz-d3` - ConsciousnessGraph, ILPKnowledgeGraph, ILPGraphQuiz

**Wizard Chunks**:
- `wizards-shadow` - ThreeTwoOneWizard, IFSWizard, BiasDetectiveWizard, SubjectObjectWizard, PerspectiveShifterWizard, PolarityMapperWizard
- `wizards-practice` - SomaticGeneratorWizard, MeditationWizard, RoleAlignmentWizard, KeganAssessmentWizard, RelationalPatternChatbot, JhanaTracker

**Modal Chunks**:
- `modals` - PracticeInfoModal, PracticeExplanationModal, PracticeCustomizationModal, CustomPracticeModal, GuidedPracticeGenerator

**Tab Chunks**:
- `tabs-tools` - MindToolsTab, ShadowToolsTab, BodyToolsTab, SpiritToolsTab
- `tabs-practice` - StackTab, BrowseTab, TrackerTab, StreaksTab
- `tabs-analysis` - AqalTab, RecommendationsTab, LibraryTab, JourneyTab

---

## Important Notes

### RAG/Vector Search Status
**Local-Only Implementation**: All RAG functionality uses in-memory vector storage with mock embeddings.

- **No external dependencies**: Pinecone and Upstash have been removed
- **Local vector storage**: `lib/upstash-vector.ts` uses `LocalVectorIndex` (in-memory Map)
- **Mock embeddings**: `lib/embeddings.ts` generates deterministic 1024-dimensional vectors
- **Semantic search**: Works via cosine similarity on local vectors
- **Active endpoints**: `/recommendations`, `/insights`, `/rag` all use local storage
- **Intelligence Hub**: Primary AI synthesis (GPT-OSS-120) - does not use vector search
- **Embedding model**: Remains in Prisma schema but unused (not written to/queried)

### Authentication
- JWT-based with 7-day expiration
- PBKDF2 password hashing with salt
- AuthMiddleware protects sensitive endpoints
- Optional authentication (users can explore app offline)
- Auth utilities in `/lib/auth.ts`

### Environment Variables
Copy `.env.example` to `.env.local` and populate:
```
OPENROUTER_API_KEY=...      # REQUIRED: Primary LLM provider (Grok 4.1) + Intelligence Hub
GEMINI_API_KEY=...          # REQUIRED: Fallback LLM provider for Grok failures
GROQ_API_KEY=...            # Optional: Fast chatbot inference (if using Groq)
JWT_SECRET=...              # Auth token signing
DATABASE_URL=...            # Prisma PostgreSQL connection (optional, local-only for now)
NODE_ENV=development        # or production
PORT=3001                   # Express server port
```

**Required for Production:**
- `OPENROUTER_API_KEY` - Grok 4.1 Fast is primary for 35+ features
- `GEMINI_API_KEY` - Fallback for when Grok 4.1 fails, required for audio models

**Optional:**
- `DATABASE_URL` - Not required for current local-only development
- `GROQ_API_KEY` - Only needed if using Groq for specific features

### Vite Configuration
- Dev proxy: `/api/*` → `http://localhost:3001`
- PWA support enabled (manifest, offline caching)
- Environment variables injected at build time (`process.env.GEMINI_API_KEY`, etc.)
- Path alias: `@/*` points to `./` (repository root)
- Base path configurable via `VITE_BASE_PATH` (defaults to `/`, use `/AOS/` for GitHub Pages)

### TypeScript
- Target: ES2020
- Strict mode disabled (`"strict": false`) but individual checks enabled
- No emit mode for build
- Bundler module resolution
- ts-node configured for ESM

---

## Wizard Architecture

### Available Wizards

**Shadow Work**:
- IFSWizard - Internal Family Systems parts work
- ThreeTwoOneWizard - 3-2-1 Shadow Process
- BiasDetectiveWizard / BiasFinderWizard - Cognitive bias detection
- SubjectObjectWizard - Subject-Object interview
- PerspectiveShifterWizard - Multi-perspective exploration
- PolarityMapperWizard - Polarity integration
- MemoryReconsolidationWizard - Memory reconsolidation therapy
- ShadowJournalingWizard - Structured shadow journaling

**Mind Work**:
- EightZonesWizard - 8 Zones of Knowing framework
- KeganAssessmentWizard - Kegan developmental assessment
- BigMindProcessWizard - Big Mind facilitation

**Body Work**:
- SomaticGeneratorWizard - Somatic practice generation
- IntegralBodyArchitectWizard - Integral body practice design
- DynamicWorkoutArchitectWizard - Dynamic workout generation
- BioenergeneticsWizard - **NEW** Bioenergetics character structure work
- BioenergeneticsSubWizard - **NEW** Sub-wizards for specific bioenergetic structures

**Spirit Work**:
- MeditationWizard - Guided meditation customization
- JhanaTracker - Jhana meditation tracking

**Relational Work**:
- RoleAlignmentWizard - Role alignment assessment
- RelationalPatternChatbot - Relational pattern exploration
- AttachmentAssessmentWizard - Attachment style assessment

**Adaptive Practices**:
- AdaptiveCycleWizard - Adaptive practice cycle planning

### Wizard Integration with Intelligence Hub

Wizards can integrate with the Intelligence Hub by storing a `linkedInsightId` field in their session data:

```typescript
const sessionData = {
  // ... wizard-specific data
  linkedInsightId: 'insight-abc123' // Links to Intelligence Hub insight
};
```

This enables:
- Cross-wizard insight synthesis
- Evidence-based recommendations
- Pattern recognition across modalities

**Example**: BioenergeneticsWizard sessions link to Intelligence Hub insights, allowing the Hub to recommend specific bioenergetic work based on shadow patterns discovered in other wizards.

---

## Common Development Tasks

### Adding a New Wizard
1. Create component in `/components/` (e.g., `NewWizard.tsx`)
2. Add service logic in `/services/` if LLM interaction needed
   - Use Grok 4.1 primary with Gemini fallback via `geminiService.ts` helpers
   - For JSON: Use `callGrokThenGeminiJson<T>(wizardName, prompt, fallbackModel, schema)`
   - For text: Use `generateText(prompt)` (already has Grok primary)
3. Register in App.tsx tab handling or modal logic
4. Lazy load with `React.lazy(() => import('./components/NewWizard'))`
5. Add to Vite's `manualChunks` in vite.config.ts if >50KB
6. Consider Intelligence Hub integration via `linkedInsightId`

### Adding a New API Endpoint
1. Create route handler in `/api/{feature}/route.ts`
2. Add service logic in `/services/`
3. Register route in `/api/server.ts`
4. Apply AuthMiddleware if protected
5. Test with dev server running on both 3000 and 3001

### Working with the Database
1. Update schema in `/prisma/schema.prisma`
2. Run: `npx prisma migrate dev --name {migration_name}`
3. Prisma client auto-generates from postinstall
4. Query from services using Prisma client from `/lib/db.ts`

### Debugging LLM Calls
- Check `geminiService.ts` for LLM implementation (Grok 4.1 primary, Gemini fallback)
- Review `openRouterService.ts` for Grok 4.1 API integration
- Check `intelligenceHub.ts` for unified synthesis (uses GPT-OSS-120)
- Review `specialistAgents.ts` for prompt templates
- Grok 4.1 triggers on OpenRouter errors
- Gemini fallback triggers when Grok 4.1 fails (except for audio models)
- Enable streaming logs by checking component state updates
- Helper functions in `geminiService.ts`:
  - `callOpenRouterGrokPrimary()` - Grok 4.1 primary calls
  - `callGrokThenGeminiJson<T>()` - JSON schema calls with automatic fallback
  - `callGeminiFallback()` - Gemini-only fallback option

### Working with Intelligence Hub
- Generate guidance: `getIntelligentGuidance(context, userProfile)`
- Cache duration: 24 hours (configurable via `CACHE_DURATION_MS`)
- Confidence scoring: Based on data volume (sessions, insights, practices)
- Tonal adaptation: Direct/Supportive/Exploratory based on confidence
- Output format: Pure JSON for reliable parsing

---

## Project Structure at a Glance

```
├── api/                      # Express backend
│   ├── server.ts            # Main server + route registration
│   ├── middleware/          # Auth, CORS
│   ├── auth/                # Authentication routes
│   ├── coach/               # AI coach routes
│   ├── practices/           # Practice routes
│   ├── insights/            # Insight generation & wizard linking
│   ├── recommendations/     # Recommendation routes
│   ├── shadow/              # Shadow work routes
│   ├── mind/                # Mind work routes
│   ├── rag/                 # RAG template routes (local vector storage)
│   ├── user/                # User sync routes
│   └── tsconfig.json        # Server TypeScript config
├── components/              # 78 React components (organized by domain)
│   ├── /wizards/            # 23 wizard components (shadow, mind, body, spirit)
│   ├── /tabs/               # 15 tab components (navigation views)
│   ├── /modals/             # 7 modal components (practice management)
│   ├── /visualizations/     # 6 visualization components (graphs, spirals)
│   └── /shared/             # 27 shared UI components (sidebars, coaches, generators)
├── services/                # 40 service files
│   ├── geminiService.ts     # Primary LLM service
│   ├── intelligenceHub.ts   # Unified AI guidance
│   ├── openRouterService.ts # Fallback LLM service
│   ├── tonalShifter.ts      # Adaptive tone adjustment
│   ├── confidenceValidator.ts # Confidence scoring
│   └── ...                  # Other services
├── src/pages/              # Minimal page structure
├── hooks/                  # Custom React hooks
├── lib/                    # Core utilities (db, auth, types, local vector storage)
├── utils/                  # Helper functions
├── data/                   # Static practice/framework data
├── config/                 # Configuration (specialistAgents.ts)
├── prisma/                 # Database schema and ORM
├── public/                 # Static assets and PWA icons
├── scripts/                # Seed and validation scripts
├── docs/                   # Documentation files
├── vite.config.ts          # Bundler configuration
├── tsconfig.json           # TypeScript configuration
├── App.tsx                 # Main app component (93KB)
├── constants.ts            # Static data (50KB+)
├── types.ts                # Type definitions (50KB+)
└── theme.ts                # Design tokens
```

---

## Useful Resources

- **Types**: `/types.ts` (comprehensive) and `/lib/types.ts` (database-related)
- **Constants**: `/constants.ts` (50KB+ of static data and framework definitions)
- **Theme**: `/theme.ts` (design tokens)
- **Specialist Agents**: `/config/specialistAgents.ts` (LLM prompt configs)
- **Documentation**: `/docs/` and various `*.md` files in root (architecture, implementation guides)

---

## Recent Features & Updates

### Component Directory Restructuring (December 2024)
- **Reorganized 78 components** into domain-based subdirectories:
  - `/wizards/` (23) - Shadow, mind, body, spirit, relational wizards
  - `/tabs/` (15) - Dashboard, stack, practice, analysis views
  - `/modals/` (7) - Practice management and explanation modals
  - `/visualizations/` (6) - D3 graphs, spirals, visual explorers
  - `/shared/` (27) - UI utilities, coaches, generators, sidebars
- **Import paths updated** for all 78 components:
  - Root-level imports: `../services/` → `../../services/`, `../types.ts` → `../../types.ts`, etc. (58 files)
  - Cross-subdirectory imports: Tabs/wizards importing from shared/modals/visualizations now use relative paths (19 files)
  - Same-directory imports preserved (components within shared/ use `./` for sibling imports)
- **Benefits**: Faster navigation, clearer mental model, easier code splitting, better scalability
- **Zero breaking changes**: All imports updated automatically; existing functionality preserved
- **Maintainability improvement**: 78-file flat directory → organized, logically grouped structure

### Grok 4.1 Primary LLM Migration (December 2024)
- **35+ features** now use Grok 4.1 Fast (via OpenRouter) as primary LLM
- Automatic fallback to Gemini 2.5 (flash, flash-lite, or pro) on errors
- Helper functions for seamless primary/fallback handling:
  - `callOpenRouterGrokPrimary()` - Direct Grok 4.1 calls
  - `callGrokThenGeminiJson<T>()` - JSON schema calls with automatic fallback
  - `callGeminiFallback()` - Explicit Gemini fallback option
- **4 Gemini-Primary Exceptions** (no fallback):
  - `generatePracticeScript()` - Meditation script generation
  - `extractPartInfo()` - IFS parts analysis
  - `summarizeIFSSession()` - IFS session synthesis
- **Audio Models** (Gemini-only, no fallback):
  - `gemini-2.5-flash-preview-tts` - Text-to-speech generation
  - `gemini-2.5-flash-native-audio-preview-09-2025` - Voice dialogue (IFS, Practice chatbots)
- Performance improvements and cost optimization from Grok 4.1 efficiency

### Intelligence Hub (December 2024)
- Unified AI guidance system using GPT-OSS-120 via OpenRouter
- 24-hour caching for performance optimization
- Confidence-based tonal adaptation
- Evidence-based wizard recommendations
- Stack balance analysis and practice sequencing
- Integration with wizards via `linkedInsightId`

### Bioenergetics Integration (December 2024)
- New BioenergeneticsWizard for character structure work
- BioenergeneticsSubWizard for specific structures
- BioenergeneticsMenu for navigation
- BioenergeneticsSilhouettes for visual representation
- Integrated with Intelligence Hub for cross-modal insights

### RAG Migration to Local-Only (December 2024)
- Removed external dependencies: Pinecone and Upstash
- Converted to local in-memory vector storage (`lib/upstash-vector.ts`)
- Mock embeddings for deterministic semantic search (`lib/embeddings.ts`)
- All RAG endpoints (`/recommendations`, `/insights`, `/rag`) now use local storage
- No external API calls or credentials required for RAG functionality
- Archived old documentation to `docs/archive/`

### API Enhancements
- `/insights/generate` - Generate insights from wizard sessions
- `/insights/explain` - Explain specific insights
- `/insights/_wizard-linking.ts` - Link insights across wizards

---

## Known Issues & Workarounds

- **All storage is local-only**: No external PostgreSQL, Prisma, or vector databases in use
  - RAG functionality uses in-memory vectors with mock embeddings
  - Recommendations use local vector storage for semantic similarity
  - Embedding model in Prisma schema exists but unused (not written to/queried)
  - When external DB needed in future, schema is already defined
- **Grok 4.1 primary**: 35+ features use Grok 4.1 as primary; ensure `OPENROUTER_API_KEY` is set
- **Audio models Gemini-only**: `generateSpeechFromText()` and voice dialogue require `GEMINI_API_KEY` (no Grok alternative)
- Some documentation files in root directory may be outdated; prefer reading source code
- TypeScript strict mode not fully enabled; use `npm run type-check` before committing to catch issues
- Intelligence Hub guidance cache stored in localStorage; cleared on logout

---

## Development Best Practices

1. **Always run type-check before committing**: `npm run type-check`
2. **Test both frontend and backend**: Run `npm run dev` and `npm run dev:api` concurrently
3. **Use lazy loading for large components**: Components >50KB should be lazy loaded
4. **Follow the wizard integration pattern**: Use `linkedInsightId` for Intelligence Hub integration
5. **Handle LLM failures gracefully**: Use Grok 4.1 primary with Gemini fallback
   - For JSON schema: Use `callGrokThenGeminiJson<T>()`
   - For text: Use `generateText()` or `callOpenRouterGrokPrimary()`
   - Exception: Audio models require `gemini-2.5-flash-preview-tts` (no fallback)
6. **Maintain session data structure**: All wizard sessions must be stored as JSON in Session model
7. **Update manual chunks**: Add new large wizards to vite.config.ts `manualChunks`
8. **Document new features**: Update this CLAUDE.md when adding significant features
9. **Verify environment variables**: Both `OPENROUTER_API_KEY` (Grok primary) and `GEMINI_API_KEY` (fallback + audio) are required

---

## Deployment

**Local Development**:
- Frontend: `http://localhost:3000` (Vite dev server)
- Backend: `http://localhost:3001` (Express server)

**Production**:
- Platform: Vercel
- Frontend: Static build served from `/dist`
- Backend: Serverless functions from `/api`
- Database: PostgreSQL (connection via `DATABASE_URL`)
- Configuration: `vercel.json` defines routing and rewrites

**GitHub Pages** (optional):
- Set `VITE_BASE_PATH=/AOS/` for GitHub Pages deployment
- Static frontend only (no backend)
- PWA support with custom base path

---

*Last updated: December 2024*
*Recent major changes: Grok 4.1 primary LLM migration (35+ features), local-only RAG/vector storage, local-only database implementation*
*For questions or issues, refer to source code or documentation in `/docs/`*
