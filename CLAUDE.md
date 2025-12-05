# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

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
- `geminiService.ts` (90KB) - Master LLM service with streaming and fallbacks
- `intelligenceHub.ts` - **NEW** Unified AI guidance system using GPT-OSS-120
- `biasFinderService.ts` - Cognitive bias detection
- `bigMindService.ts` - Big Mind facilitation
- `memoryReconsolidationService.ts` - Shadow work processing
- `practiceRecommendationService.ts` - Local DB recommendations with semantic search
- `openRouterService.ts` - OpenRouter API integration for fallback LLM calls
- `tonalShifter.ts` - Adaptive tone adjustment based on user confidence
- `confidenceValidator.ts` - Data volume-based confidence scoring

**Database** (`/prisma/`):
- PostgreSQL via Prisma ORM
- Core models: User, Session, Embedding, Practice
- Sessions track all wizard interactions as JSON
- Singleton database connection with lazy initialization

### AI Integration

**Primary**: Google Gemini API (via `@google/generative-ai`)
**Fallback**: OpenRouter API (supports DeepSeek, GPT-OSS-120B, etc.)
**Secondary**: Groq API (fast inference for chatbots)
**Intelligence Hub**: GPT-OSS-120 via OpenRouter for unified AI synthesis

All LLM calls support streaming and have graceful degradation between providers.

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
2. **Graceful Degradation**: Gemini → OpenRouter fallback for LLM calls
3. **Offline-First Frontend**: Heavy localStorage usage; auth is optional
4. **Session-Based Tracking**: All wizard interactions stored as sessions in database
5. **Lazy Code Splitting**: Strategic bundling of wizards (shadow/practice/modals/tabs) to optimize chunk sizes
6. **Service Abstraction**: Specialist agents defined in config (`specialistAgents.ts`), implementation in services
7. **Type Safety**: Strict TypeScript across codebase (though not all strict flags enabled)
8. **Intelligence Hub Integration**: Wizards can link to Intelligence Hub insights via `linkedInsightId`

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
GEMINI_API_KEY=...          # Google Generative AI
OPENROUTER_API_KEY=...      # Fallback LLM provider + Intelligence Hub
GROQ_API_KEY=...            # Fast chatbot inference
JWT_SECRET=...              # Auth token signing
DATABASE_URL=...            # Prisma PostgreSQL connection
NODE_ENV=development        # or production
PORT=3001                   # Express server port
```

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
- Check `geminiService.ts` for primary implementation
- Review `openRouterService.ts` for fallback logic
- Check `intelligenceHub.ts` for unified synthesis
- Review `specialistAgents.ts` for prompt templates
- OpenRouter fallback triggers on Gemini errors
- Enable streaming logs by checking component state updates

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
├── components/              # 78 React components
│   ├── *Wizard.tsx          # 20+ wizard components
│   ├── *Tab.tsx             # Tab navigation components
│   ├── *Modal.tsx           # Modal components
│   └── ...                  # Other UI components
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

- **RAG functionality is local-only**: All semantic search uses in-memory vectors with mock embeddings (no external services)
- **Recommendations**: Use local vector storage for semantic similarity matching
- **Embedding model in Prisma**: Exists in schema but unused (not written to or queried)
- Some documentation files in root directory may be outdated; prefer reading source code
- TypeScript strict mode not fully enabled; use `npm run type-check` before committing to catch issues
- Intelligence Hub guidance cache stored in localStorage; cleared on logout

---

## Development Best Practices

1. **Always run type-check before committing**: `npm run type-check`
2. **Test both frontend and backend**: Run `npm run dev` and `npm run dev:api` concurrently
3. **Use lazy loading for large components**: Components >50KB should be lazy loaded
4. **Follow the wizard integration pattern**: Use `linkedInsightId` for Intelligence Hub integration
5. **Handle LLM failures gracefully**: Always implement fallback logic for AI calls
6. **Maintain session data structure**: All wizard sessions must be stored as JSON in Session model
7. **Update manual chunks**: Add new large wizards to vite.config.ts `manualChunks`
8. **Document new features**: Update this CLAUDE.md when adding significant features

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
*For questions or issues, refer to source code or documentation in `/docs/`*
