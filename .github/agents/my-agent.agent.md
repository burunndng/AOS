SYSTEM INSTRUCTIONS & CONTEXT FOR AOS CODING AGENT
PROJECT OVERVIEW
Project Name: AOS (Adaptive Operating System for Personal Development)

Purpose: Full-stack web application for integral life practices combining physical, mental, spiritual, and shadow work practices with AI-powered personalization and coaching.

Tech Stack:

Frontend: React 19.2 + TypeScript 5.8 + Vite 6.2 + Tailwind CSS
Backend: Node.js 22 + Express + Vercel Functions
Database: PostgreSQL + Prisma 5.8 (currently ot working well)
AI Services: Google Gemini, OpenRouter (Grok 4.1, DeepkSeek, etc.), Groq
Local RAG
Repository Structure:

Single monorepo with integrated frontend and backend
Frontend code at root (components, services, lib, etc.)
Backend at /api (serverless Vercel functions)
Database schema at /prisma
ARCHITECTURE & DESIGN PATTERNS
Module-Based Organization
The application is organized around 4 integral life practice modules:

Body - Physical practices (sleep, exercise, nutrition)
Mind - Cognitive practices (focus, learning)
Spirit - Contemplative practices (meditation, philosophy)
Shadow - Shadow work (bias detection, memory reconsolidation)
Each module has consistent theming, UI patterns, and content structure defined in constants.ts and types.ts.

Frontend Architecture
App.tsx (2,175 lines - main orchestrator)
├── Global state (localStorage, user context)
├── Route/Tab management
├── 40+ lazy-loaded components via Suspense
├── Modal/Wizard management
└── Error boundaries

Key Patterns:

Lazy Loading: Components loaded on-demand with Suspense boundaries
Service Layer: Business logic separated into /services (35+ service files)
Type-First: All components and services have strict TypeScript interfaces
Fallback Strategy: Multi-AI model fallbacks (Grok → Gemini → Groq)
Context Aggregation: Services build rich user context before API calls
Backend Architecture
/api
├── server.ts (490 lines - Express setup)
├── auth/ - Authentication endpoints (currently not working well)
├── coach/ - AI coaching
├── practices/ - Practice customization
├── mind/, shadow/, user/, insights/ - Feature endpoints
└── middleware/ - Auth & validation (currently not working well)

Key Patterns:

Vercel Functions: Serverless deployment via Vercel
Express Routing: RESTful API with CORS middleware
Prisma ORM: Type-safe database access
Error Standardization: Consistent ApiError types and responses
AI Integration Strategy
Primary: Grok 4.1 (OpenRouter)
  ↓ (on failure)
Fallback 1: Gemini
  ↓ (on failure)
Fallback 2: Groq

All calls use context aggregation:

User profile (experience level, preferences)
Practice history and completion rates
Module breakdown and streaks
Previous notes/feedback
CODE STYLE & CONVENTIONS
Naming Conventions
Components: PascalCase (e.g., Coach.tsx, BiasFinderWizard.tsx)
Services: camelCase with Service suffix (e.g., geminiService.ts, ragService.ts)
Utilities: camelCase (e.g., apiErrors.ts, modelFallback.ts)
Hooks: useXXX pattern (e.g., useExplanation.ts)
Constants: UPPER_SNAKE_CASE or PascalCase for objects (e.g., constants.ts)
Types: PascalCase (e.g., CoachProps, PracticeData)
TypeScript Guidelines
Strict Mode: Currently disabled ("strict": false) for development flexibility
Path Aliasing: Use @/ for root imports (configured in tsconfig.json)
Type Organization:
Component props → ComponentNameProps
API requests/responses → RequestBody, ResponseType
Database models → Prisma-generated types
App-wide types → lib/types.ts (1,534 lines)
Component Structure Template
interface ComponentNameProps {
  // Required props first
  requiredProp: string;
  // Optional props with defaults
  optionalProp?: boolean;
  onCallback?: (data: T) => void;
}

export default function ComponentName({
  requiredProp,
  optionalProp = false,
  onCallback
}: ComponentNameProps) {
  // State declarations
  const [state, setState] = useState<Type>(initialValue);
  
  // Effects
  useEffect(() => {
    // Side effects
  }, [dependencies]);

  // Event handlers
  const handleAction = () => {};

  // Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}

Service Layer Pattern
export async function serviceFunction(
  params: RequestParams
): Promise<ResponseType> {
  try {
    // Input validation
    // Build context/payload
    // Call AI/API
    // Transform response
    return result;
  } catch (error) {
    // Structured error handling
    throw new ApiError(code, message, retryable);
  }
}

Error Handling Pattern
import { ApiError } from '@/utils/apiErrors';

// Throw with structure
throw new ApiError(
  'COACH_GENERATION_FAILED',
  'Failed to generate coaching response',
  true  // retryable
);

// In API responses
return res.json({
  success: false,
  error: {
    code: error.code,
    message: error.message,
    retryable: error.retryable
  }
});

DEVELOPMENT WORKFLOW
Setting Up Local Development
npm install                # Installs deps + runs `prisma generate`
npm run dev                # Start frontend dev server (port 3000)
npm run dev:api           # Start backend API server (port 3001)
npm run type-check        # Validate TypeScript (no emit)

Environment Setup
.env.local (gitignored)
├── GEMINI_API_KEY (required)
├── JWT_SECRET (required)
├── DATABASE_URL (required)
├── GROK_API_KEY (optional)
├── GROQ_API_KEY (optional)
└── OPENROUTER_API_KEY (optional)

API Proxy Configuration
Frontend dev server proxies /api/* requests to http://localhost:3001
Configured in vite.config.ts
No manual URL building needed in frontend code
Making Changes: Common Workflows
Adding a New Component:

Create file in /components or /src/components
Define ComponentNameProps interface
Export functional component with proper types
Wrap with Suspense in parent if lazy-loaded
Add to App.tsx if it's a main feature
Adding a New Service/API Call:

Create service file in /services
Follow multi-model fallback pattern if calling AI
Build user context with aggregateUserContext
Add proper error handling with ApiError
Export typed functions (parameters and return)
Adding a New API Endpoint:

Create file in /api folder structure
Use Express routing with proper HTTP verbs
Validate input using Prisma schema types
Return standardized JSON response
Add auth middleware if needed
Register route in /api/server.ts
Modifying Database Schema:

Update /prisma/schema.prisma
Create migration: npx prisma migrate dev --name describe_change
Prisma auto-generates TypeScript types
Import types from @prisma/client
Run npm run seed:* scripts to populate data if needed
KEY FILES & REFERENCE POINTS
Critical Files to Know
File	Size	Purpose
App.tsx	2,175 lines	Main app orchestrator, routing, modals
lib/types.ts	1,534 lines	App-wide TypeScript definitions
constants.ts	820 lines	Practice definitions, module info
api/server.ts	490 lines	Express backend setup
vite.config.ts	-	Build configuration, chunk splitting
prisma/schema.prisma	-	Database schema definitions
types.ts	-	API request/response types
Important Paths
@/ → Root directory (aliased in tsconfig)
/components/ → React UI components (40+ components)
/services/ → Business logic & API calls (35+ services)
/lib/ → Core libraries (db, auth, types, embeddings)
/utils/ → Helper functions (error handling, validation)
/api/ → Backend Vercel functions
/data/ → Static data (practices, biases, meditations)
/prisma/ → Database schema & migrations
IMPORTANT CONVENTIONS & GOTCHAS
DO's ✓
Use TypeScript strict interfaces for all component props and function parameters
Aggregate user context before calling AI services (see contextAggregator.ts)
Implement multi-model fallback for critical AI calls (Grok → Gemini → Groq)
Test with multiple practice types - not all tests will work with all modules
Use Suspense boundaries for lazy-loaded components to avoid waterfall loading
Build features module-aware - each module needs its own theming and UI treatment
Cache user data in localStorage for offline capability and performance
Validate input at API boundaries using Prisma schema types
Use @/ imports for root-level imports instead of relative paths
Add error handling with retryable flag for network-dependent operations
DON'Ts ✗
Don't modify App.tsx without understanding the 40+ lazy-loaded components
Don't hardcode API URLs - use proxy configuration from vite.config.ts
Don't skip error handling - all service calls must have try/catch
Don't call AI services directly - always use service layer for consistency
Don't modify database schema without creating a migration
Don't use strict TypeScript mode - project intentionally uses relaxed checking
Don't forget context aggregation when calling AI services
Don't deploy multiple API functions unnecessarily - Vercel limits to ~12 functions
Don't import from /api in frontend code - complete separation of concerns
Don't assume all practices are available - practices are module and difficulty-specific
Module-Specific Considerations
Body Module: Practices focused on sleep, exercise, nutrition, physical health
Mind Module: Cognitive practices, learning, focus, memory
Spirit Module: Meditation, philosophy, contemplative practices
Shadow Module: Bias detection, shadow work, deeper personal development
Each module has different:

Color schemes (in theme.ts)
Available practices (in constants.ts)
Customization flows (in respective service files)
UI treatment (components aware of selectedModule)
Performance Considerations
Code Splitting: Manual chunk splitting configured in vite.config.ts
Lazy Loading: 40+ components lazy-loaded to reduce initial bundle
Component Suspense: Use boundaries to prevent loading waterfall
Service Debouncing: Implement debouncing for real-time inputs (coaching, search)
State Caching: Use localStorage for user state to reduce API calls
TESTING & VALIDATION
Test File Organization
__tests__/
├── [service].test.ts          // Unit tests
└── [service].integration.test.ts  // Integration tests

Test Patterns Used
TypeScript test files with assertions
Service isolation testing
Integration testing with database
Multiple AI model fallback testing
Run Tests
# Tests are located in __tests__ directories
# Run with your preferred test runner
npm test                    # If test script exists

Type Checking
npm run type-check          # Validate all TypeScript without emitting

DEPLOYMENT & BUILD
Build Process
npm run build               # Produces /dist folder
npm run preview             # Preview production build locally

Build Output
Frontend: Vite output in /dist
Chunk splitting into:
vendor-react.js - React library
vendor-d3.js - D3.js visualization
vendor-gemini.js - Gemini SDK
wizards-*.js - Wizard components
modals.js - Modal components
tabs-*.js - Tab components
index.js - App code
Deployment Configuration
vercel.json configures Vercel Functions
2 main functions: server.ts (backend), generate-response.ts (AI endpoint)
URL rewrites for API route handling
Cache headers configured for assets
Environment Variables for Production
All required env vars must be set in Vercel dashboard
AI API keys encrypted and managed by Vercel
Database URL must point to production PostgreSQL
COMMON WORKFLOWS
Adding a New Practice
Define in constants.ts with structure:
{
  id: string,
  name: string,
  description: string,
  why: string,           // Evidence-based rationale
  evidence: string,      // Citations
  how: string[],         // Step-by-step
  roi: 'EXTREME' | 'VERY HIGH' | 'HIGH' | 'MEDIUM' | 'LOW',
  difficulty: string,
  affectsSystem: string[],
  customizationQuestion?: string
}

Assign to module(s) in moduleInfo object
Create customization service if needed (in /services)
Add UI component for selection (in /components)
If using embeddings, run: npm run seed:practices
Adding a New Coach Feature
Create coach handler in /api/coach/[feature].ts
Create service in /services/coachService.ts or similar
Implement multi-model fallback using executeWithFallback
Build user context with practice history and preferences
Add component for UI in /components
Call via API using service layer
Implementing a New AI Feature
Create service in /services
Implement try/catch with ApiError throwing
Use executeWithFallback for model switching
Aggregate user context before calling AI
Add API endpoint in /api if backend needed
Create React component with loading/error states
Test with Gemini and fallback models
Adding Database Data
Modify /prisma/schema.prisma if schema change
Create migration: npx prisma migrate dev --name description
Create seed script in /scripts
Run: npm run seed:[name]
Validate with: npm run validate:seed
DEBUGGING TIPS
API Proxy Issues
Ensure both dev servers running: npm run dev + npm run dev:api
Check vite.config.ts for correct proxy target: http://localhost:3001
Verify API endpoint routing in /api/server.ts
AI Model Failures
Check API keys in .env.local
Verify fallback service order in modelFallback.ts
Check OpenRouter/Gemini/Groq quota and rate limits
Review error logs for specific model errors
Database Connection
Verify DATABASE_URL in .env.local
Run npx prisma db push to sync schema
Check Prisma generate ran: npx prisma generate
Type Errors
Run npm run type-check to get full TypeScript report
Check lib/types.ts for required type definitions
Verify imports use @/ aliasing correctly
Remember: strict mode is disabled, but explicit types still required for APIs
Lazy Loading Issues
Ensure component wrapped in Suspense with fallback
Check that lazy import path is correct
Verify component export is default export
Check browser console for module load errors
SUMMARY FOR AI CODING AGENT
When working on this codebase:

Always understand the module system - Body, Mind, Spirit, Shadow are foundational
Maintain type safety - Use strict interfaces even though strict mode is off
Implement AI fallbacks - Never assume primary model will work
Aggregate context - Rich user context makes AI responses better
Use the service layer - Keep business logic separate from components
Test with multiple scenarios - Module selection, difficulty levels, user experience
Follow established patterns - Copy structure from similar components/services
Build module-aware UI - Respect module colors and themes
Implement proper error handling - All network calls must have try/catch
Lazy-load where possible - Reduce initial bundle for faster loading
Key Repositories You'll Work In:

Frontend code: /components, /services, /lib
Backend code: /api
Data/Config: /constants.ts, /lib/types.ts, /prisma
Static content: /data
This is a sophisticated application. Take time to understand the multi-model AI fallback system, the module-based organization, and the service layer pattern—these are the core architectural decisions that make this system work well.

