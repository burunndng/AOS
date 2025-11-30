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
- `/components/` - 75+ React components (wizards, tabs, modals, graph visualizations)
- `/src/pages/` - Minimal page structure (AuthPage only)
- `/services/` - 39+ service files handling AI integration, recommendations, practice logic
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
- `/insights` - Insight generation and explanation
- `/recommendations` - Personalized recommendations
- `/rag` - Prompt templates for LLM generation

**Key Services** (in `/services/`):
- `geminiService.ts` (90KB) - Master LLM service with streaming and fallbacks
- `biasFinderService.ts` - Cognitive bias detection
- `bigMindService.ts` - Big Mind facilitation
- `intelligenceHub.ts` - Insight synthesis across wizards
- `memoryReconsolidationService.ts` - Shadow work processing
- `practiceRecommendationService.ts` - Local DB recommendations (Upstash/Pinecone deprecated)

**Database** (`/prisma/`):
- PostgreSQL via Prisma ORM
- Core models: User, Session, Embedding, Practice
- Sessions track all wizard interactions as JSON
- Singleton database connection with lazy initialization

### AI Integration

**Primary**: Google Gemini API (via `@google/generative-ai`)
**Fallback**: OpenRouter API (supports DeepSeek, GPT-OSS-120B, etc.)
**Secondary**: Groq API (fast inference for chatbots)

All LLM calls support streaming and have graceful degradation between providers.

---

## Key Architectural Decisions

1. **Hybrid Deployment**: Single Express app runnable locally or as Vercel serverless function
2. **Graceful Degradation**: Gemini → OpenRouter fallback for LLM calls
3. **Offline-First Frontend**: Heavy localStorage usage; auth is optional
4. **Session-Based Tracking**: All wizard interactions stored as sessions in database
5. **Lazy Code Splitting**: Strategic bundling of wizards (shadow/practice/modals/tabs) to optimize chunk sizes
6. **Service Abstraction**: Specialist agents defined in config (`specialistAgents.ts`), implementation in services
7. **Type Safety**: Strict TypeScript across codebase (though not all strict flags enabled)

### Build Optimization

Vite is configured with aggressive code splitting for different feature groups:
- `vendor-*` chunks: react, d3, gemini libraries
- `viz-d3` chunk: Graph/visualization components
- `wizards-shadow` chunk: IFS, 3-2-1, Bias Detective, Subject-Object, Perspective Shifter, Polarity Mapper
- `wizards-practice` chunk: Somatic, Meditation, Role Alignment, Kegan Assessment, Relational Pattern, Jhana
- `modals` chunk: Practice modals and customization
- `tabs-*` chunks: Main navigation tabs grouped by feature

---

## Important Notes

### RAG/Vector Search Status
Upstash Vector and Pinecone RAG endpoints have been **removed/disabled**. The system now uses:
- Direct LLM calls for text generation and coaching
- Local database queries for recommendations
- No vector embeddings for semantic search (though Embedding model remains in Prisma schema)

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
OPENROUTER_API_KEY=...      # Fallback LLM provider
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
- Path alias: `@/*` points to `./src/*` (note: sometimes also points to root)

### TypeScript
- Target: ES2020
- Strict mode disabled (`"strict": false`) but individual checks enabled
- No emit mode for build
- Bundler module resolution
- ts-node configured for ESM

---

## Common Development Tasks

### Adding a New Wizard
1. Create component in `/components/` (e.g., `NewWizard.tsx`)
2. Add service logic in `/services/` if LLM interaction needed
3. Register in App.tsx tab handling or modal logic
4. Lazy load with `React.lazy(() => import('./NewWizard'))`
5. Add to Vite's `manualChunks` in vite.config.ts if >50KB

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
- Review `specialistAgents.ts` for prompt templates
- OpenRouter fallback triggers on Gemini errors
- Enable streaming logs by checking component state updates

---

## Project Structure at a Glance

```
├── api/                      # Express backend
│   ├── server.ts            # Main server + route registration
│   ├── middleware/          # Auth, CORS
│   ├── auth/, coach/, practices/, ...  # Feature routes
│   └── tsconfig.json        # Server TypeScript config
├── components/              # 75+ React components
├── services/                # 39+ service files (AI, recommendations, etc.)
├── src/pages/              # Minimal page structure
├── hooks/                  # Custom React hooks
├── lib/                    # Core utilities (db, auth, types)
├── utils/                  # Helper functions
├── data/                   # Static practice/framework data
├── config/                 # Configuration (specialistAgents.ts)
├── prisma/                 # Database schema and ORM
├── public/                 # Static assets and PWA icons
├── scripts/                # Seed and validation scripts
├── vite.config.ts          # Bundler configuration
├── tsconfig.json           # TypeScript configuration
└── App.tsx                 # Main app component (93KB)
```

---

## Useful Resources

- **Types**: `/types.ts` (comprehensive) and `/lib/types.ts` (database-related)
- **Constants**: `/constants.ts` (50KB+ of static data and framework definitions)
- **Theme**: `/theme.ts` (design tokens)
- **Specialist Agents**: `/config/specialistAgents.ts` (LLM prompt configs)

---

## Known Issues & Workarounds

- RAG/vector search functionality has been removed; text generation relies on LLM-only approach
- Recommendations feature still exists but uses local DB queries instead of semantic search
- Some documentation files in root directory are outdated; prefer reading source code
- TypeScript strict mode not fully enabled; use `npm run type-check` before committing to catch issues

