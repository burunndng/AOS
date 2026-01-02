# 🌌 AOS — Developer AI Operational Handbook (Comprehensive)

**Version**: 1.0  
**Last Updated**: 2025-12-23  
**Target Audience**: Autonomous Developer AI (Swarm Lead) taking over the AOS codebase

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [High-Level Architecture](#2-high-level-architecture)
3. [File Map & Key Files](#3-file-map--key-files)
4. [LocalStorage Schema & TypeScript Interfaces](#4-localstorage-schema--typescript-interfaces)
5. [LLM & Intelligence Hub Flow](#5-llm--intelligence-hub-flow)
6. [Agent System (.claude/agents)](#6-agent-system-claudeagents)
7. [Development Workflows](#7-development-workflows)
8. [Debugging & Common Fixes](#8-debugging--common-fixes)
9. [Safety, Decision Rules & Protected Files](#9-safety-decision-rules--protected-files)
10. [Performance, Accessibility & Testing](#10-performance-accessibility--testing)
11. [Onboarding Checklist for Developer AI](#11-onboarding-checklist-for-developer-ai)
12. [Code Patterns & Examples](#12-code-patterns--examples)
13. [Commands & Quick Reference](#13-commands--quick-reference)
14. [Troubleshooting Guide](#14-troubleshooting-guide)
15. [Additional Resources](#15-additional-resources)

---

## 1. Executive Summary

**AOS (Aura Integrated Liminality Platform)** is a TypeScript React application built with Vite that provides an integrated personal development platform. The app uses localStorage for all persistence, AI services (Grok/Gemini/LMNT) for intelligent guidance, and a specialized agent system for autonomous development.

### Key Characteristics

- **Frontend**: React 19 + TypeScript, Vite dev server (port 3000)
- **Backend**: Minimal Express server (api/server.ts) for local dev (port 3001), serverless on Vercel in production
- **Persistence**: localStorage ONLY - all keys must use `aura-*` prefix
- **AI Services**: Grok 4.1 (primary via OpenRouter) → Gemini 2.5 (fallback)
- **TTS**: LMNT for text-to-speech
- **Visualizations**: D3.js and Three.js for data visualizations
- **Database**: Prisma schemas exist but are NOT connected (no active DB)
- **Authentication**: Routes exist but are NOT functional
- **Agent System**: 80+ specialized agent prompts in `.claude/agents/`

### Core Philosophy

You are a **Swarm Lead**, not a solo coder. You orchestrate specialized sub-agents to handle domain-specific tasks. **DELEGATE OR DIE.**

---

## 2. High-Level Architecture

### 2.1 Application Structure

```
AOS/
├── App.tsx                    # Main app entry, routing, lazy loading
├── index.tsx                  # React root mount
├── types.ts                   # Central type definitions (2,439 lines)
├── constants.ts               # App-wide constants (50KB+)
├── theme.ts                   # Design system theme
├── design-tokens.ts           # Design tokens
├── components/
│   ├── wizards/              # 27 wizard components (practice sessions)
│   ├── tabs/                 # 17 tab components (main navigation)
│   ├── modals/               # Modal dialogs
│   ├── visualizations/       # D3/Three visualizations
│   └── shared/               # Shared components (ErrorBoundary, LoadingFallback, etc.)
├── services/
│   ├── intelligenceHub.ts    # Central AI orchestration (27KB)
│   ├── geminiService.ts      # LLM service (93KB, 2,323 lines)
│   ├── openRouterService.ts  # OpenRouter/Grok integration
│   ├── lmntService.ts        # Text-to-speech
│   └── [50+ other services]
├── hooks/                     # Custom React hooks
├── lib/
│   ├── storageManager.ts     # localStorage abstraction with validation
│   └── [helper utilities]
├── api/
│   ├── server.ts             # Express server entry (local dev only)
│   ├── coach/                # Coach endpoints
│   ├── insights/             # Insights endpoints
│   ├── mind/                 # Mind tools endpoints
│   ├── shadow/               # Shadow work endpoints
│   ├── practices/            # Practice endpoints
│   ├── recommendations/      # Recommendations endpoints
│   └── user/                 # User endpoints (auth - non-functional)
├── .claude/agents/           # 80+ specialized agent prompts
├── prisma/                   # Prisma schemas (NOT connected)
└── tests/                    # Test files
```

### 2.2 Data Flow

```
User Interaction
    ↓
Component (Tab/Wizard/Modal)
    ↓
Service Layer (intelligenceHub.ts, geminiService.ts, etc.)
    ↓
LLM API (Grok → Gemini fallback)
    ↓
Response Processing & Caching (aura-hub-cache)
    ↓
localStorage Persistence (aura-* keys)
    ↓
UI Update
```

### 2.3 Component Categories

#### Tabs (Main Navigation)
17 tab components provide the primary navigation structure:
- DashboardTab.tsx
- StackTab.tsx
- BrowseTab.tsx
- TrackerTab.tsx
- StreaksTab.tsx
- RecommendationsTab.tsx
- AqalTab.tsx / AQALLearningTab.tsx
- MindToolsTab.tsx
- ShadowToolsTab.tsx
- BodyToolsTab.tsx
- SpiritToolsTab.tsx
- LibraryTab.tsx
- JournalTab.tsx
- JourneyTab.tsx
- PrintReportTab.tsx
- OutroTab.tsx

#### Wizards (Practice Sessions)
27 wizard components guide users through structured practices:
- ThreeTwoOneWizard.tsx (3-2-1 Shadow Integration)
- IFSWizard.tsx (Internal Family Systems)
- BiasDetectiveWizard.tsx / BiasFinderWizard.tsx
- SubjectObjectWizard.tsx
- PerspectiveShifterWizard.tsx
- PolarityMapperWizard.tsx
- SomaticGeneratorWizard.tsx
- KeganAssessmentWizard.tsx
- RelationalPatternChatbot.tsx
- JhanaTracker.tsx
- MeditationWizard.tsx
- RoleAlignmentWizard.tsx
- EightZonesWizard.tsx
- AdaptiveCycleWizard.tsx
- BigMindProcessWizard.tsx
- IntegralBodyArchitectWizard.tsx (77KB, comprehensive body work)
- DynamicWorkoutArchitectWizard.tsx
- MemoryReconsolidationWizard.tsx (55KB)
- ShadowJournalingWizard.tsx
- BioenergeneticsWizard.tsx
- SchemaDetectiveWizard.tsx (66KB, schema therapy)
- AttachmentAssessmentWizard.tsx
- ImmunityToChangeWizard.tsx
- ContextAIRootCauseWizard.tsx

#### Visualizations
9 D3/Three.js visualization components:
- AQALQuadrantsVisualization.tsx
- ConsciousnessGraph.tsx
- ILPGraphQuiz.tsx
- ILPKnowledgeGraph.tsx (54KB)
- InsightOuroborosVisualizer.tsx (28KB, "Spiral of Insight")
- JhanaSpiralVisualizer.tsx / JhanaSpiralVisualizer3D.tsx
- PracticeFrequencyHeatmap.tsx
- SpiralDynamicsVisualization.tsx

---

## 3. File Map & Key Files

### 3.1 Critical Files (READ BEFORE MODIFYING)

These files are **protected** and require approval before editing:

| File | Size | Purpose | Notes |
|------|------|---------|-------|
| **App.tsx** | 2,047 lines | Main app, routing, lazy loading, error boundaries | Central orchestrator |
| **types.ts** | 2,439 lines | All TypeScript interfaces and types | Single source of truth for types |
| **constants.ts** | 50KB+ | App-wide constants, practice definitions | Large, curated data |
| **services/intelligenceHub.ts** | 27KB | Central AI synthesis, caching, JSON output | Core AI orchestration |
| **services/geminiService.ts** | 93KB, 2,323 lines | LLM orchestration, heavy logic | Complex, mission-critical |
| **lib/storageManager.ts** | - | localStorage abstraction with validation | Ensures data integrity |
| **CLAUDE.md** | - | Primary policy document | Must be adhered to |

### 3.2 Configuration Files

| File | Purpose |
|------|---------|
| **package.json** | Dependencies, scripts |
| **vite.config.ts** | Vite configuration, lazy loading chunks |
| **tsconfig.json** | TypeScript compiler options |
| **vercel.json** | Vercel deployment config |
| **.env.example** | Environment variable template |
| **theme.ts** | Design system theme |
| **design-tokens.ts** | Design tokens |

### 3.3 Service Layer

50+ service files in `services/` directory:

**Core AI Services**:
- `intelligenceHub.ts` - Central AI orchestration
- `geminiService.ts` - LLM service (Gemini)
- `openRouterService.ts` - OpenRouter/Grok integration
- `apiClientFactory.ts` - API client factory pattern

**Specialized Services**:
- `lmntService.ts` - Text-to-speech
- `insightGenerator.ts` - Insight generation
- `insightContext.ts` - Insight context management
- `confidenceValidator.ts` - Confidence scoring
- `tonalShifter.ts` - Tonal adjustments based on confidence
- `predictiveGuidanceEngine.ts` - Predictive guidance
- `patternRecognitionEngine.ts` - Pattern detection
- `crossModalAnalyzer.ts` - Cross-modal analysis

**Wizard-Specific Services**:
- `biasDetectiveService.ts` / `biasFinderService.ts`
- `bigMindService.ts`
- `integralBodyArchitectService.ts`
- `dynamicWorkoutArchitectService.ts`
- `eightZonesService.ts`
- `memoryReconsolidationService.ts`
- `schemaTherapyService.ts` (163KB, largest service)
- `somaticPracticeService.ts`
- `shadowGuideService.ts`
- `meditationRecommender.ts`

### 3.4 API Structure

```
api/
├── server.ts              # Express server entry
├── coach/
│   └── generate-response.ts
├── insights/
│   ├── _stub-router.ts
│   └── explain.ts
├── mind/
│   └── eight-zones.ts
├── shadow/
│   └── memory-reconsolidation.ts
├── practices/
├── recommendations/
├── rag/
├── user/
│   └── _stub-router.ts
└── middleware/
    └── _authMiddleware.ts
```

**Note**: API endpoints are for local development only. In production, the app runs on Vercel serverless functions.

---

## 4. LocalStorage Schema & TypeScript Interfaces

### 4.1 localStorage Key Convention

**ABSOLUTE RULE**: All localStorage keys MUST use the `aura-` prefix.

### 4.2 Primary Keys

| Key | Purpose | Schema |
|-----|---------|--------|
| **aura-sessions** | Wizard session list | `AuraSession[]` |
| **aura-insights** | Generated insights cache | `Insight[]` |
| **aura-practices** | Practice configurations | `PracticeConfig[]` |
| **aura-preferences** | UI/settings | `AuraPreferences` |
| **aura-hub-cache** | Intelligence Hub cached outputs (24h TTL) | `IntelligenceHubCacheItem[]` |
| **aura-practice-stack** | User's practice stack | Custom |
| **aura-completion-history** | Practice completion history | Custom |
| **aura-wizard-drafts** | Unsaved wizard drafts | Custom |
| **aura-integrated-insights** | Integrated insights | Custom |

### 4.3 Canonical TypeScript Interfaces

These interfaces should be added to `types.ts` if missing:

```typescript
// UUID type
export type UUID = string;

// Session interface
export interface AuraSession {
  id: UUID;
  wizardId: string;         // e.g., "BodyArchitect", "ThreeTwoOne"
  createdAt: string;        // ISO 8601 timestamp
  updatedAt?: string;       // ISO 8601 timestamp
  state: any;               // Wizard-specific state (keep small)
  metadata?: Record<string, any>;
  linkedInsightId?: string; // Optional link to insight
}

// Intelligence Hub cache item
export interface IntelligenceHubCacheItem<T = any> {
  key: string;              // Derived cache key (hash of query+context)
  createdAt: string;        // ISO 8601 timestamp
  ttlSeconds?: number;      // Default 86400 (24 hours)
  provider: 'grok' | 'gemini' | 'other';
  response: T;              // Typed response data
  confidence?: number;      // 0..1 confidence score
}

// Insight interface
export interface Insight {
  id: UUID;
  title: string;
  body: string;
  tags?: string[];
  createdAt: string;        // ISO 8601 timestamp
  originWizardId?: string;  // Wizard that generated this insight
  linkedSessionId?: string; // Session that generated this insight
}

// Practice configuration
export interface PracticeConfig {
  id: UUID;
  name: string;
  schedule?: { cronLike?: string } | null;
  durationMinutes?: number;
  params?: Record<string, any>;
  createdAt: string;        // ISO 8601 timestamp
  customized?: boolean;
}

// User preferences
export interface AuraPreferences {
  theme?: 'light' | 'dark';
  ttsEnabled?: boolean;
  llmPriority?: 'grok' | 'gemini' | 'openai';
  showCoach?: boolean;
  // Add more preferences as needed
}
```

### 4.4 Storage Access Patterns

**Read-on-init**:
```typescript
useEffect(() => {
  const raw = localStorage.getItem('aura-sessions');
  if (raw) {
    try {
      const sessions = JSON.parse(raw) as AuraSession[];
      setSessions(sessions);
    } catch (error) {
      console.error('Failed to parse aura-sessions:', error);
    }
  }
}, []);
```

**Write-on-change** (with debouncing for heavy writes):
```typescript
useEffect(() => {
  const timeoutId = setTimeout(() => {
    try {
      localStorage.setItem('aura-sessions', JSON.stringify(sessions));
    } catch (error) {
      console.error('Failed to save aura-sessions:', error);
    }
  }, 500); // Debounce 500ms

  return () => clearTimeout(timeoutId);
}, [sessions]);
```

**Size management**:
```typescript
// Check storage quota
if (navigator.storage && navigator.storage.estimate) {
  const estimate = await navigator.storage.estimate();
  const usedMB = (estimate.usage || 0) / (1024 * 1024);
  const quotaMB = (estimate.quota || 0) / (1024 * 1024);
  
  if (usedMB > 4) {
    // Warn user - use StorageQuotaWarning component
  }
}
```

### 4.5 Using StorageManager

The `lib/storageManager.ts` provides a validated storage layer:

```typescript
import { StorageManager } from '../lib/storageManager';

// Get with validation
const sessions = StorageManager.get('aura-sessions');

// Set with validation and quota check
const success = StorageManager.set('aura-sessions', newSessions);
```

---

## 5. LLM & Intelligence Hub Flow

### 5.1 LLM Provider Hierarchy

1. **Primary**: Grok 4.1 Fast (via OpenRouter)
2. **Fallback**: Gemini 2.5 Flash/Pro
3. **Optional**: OpenAI (rarely used)

### 5.2 Key Functions

#### `callGrokThenGeminiJson<T>()`
**Location**: `services/geminiService.ts`  
**Purpose**: Mandatory pattern for structured JSON outputs  
**Pattern**: Calls Grok first, falls back to Gemini if Grok fails or returns invalid JSON

```typescript
const result = await callGrokThenGeminiJson<MyResponseType>(
  'WizardName',
  prompt,
  'gemini-2.5-flash',
  myZodSchema
);
```

#### `generateText()`
**Location**: `services/geminiService.ts`  
**Purpose**: Simple text generation without schema validation

```typescript
const text = await generateText(prompt, {
  model: 'grok-4.1-fast',
  maxTokens: 2000,
  temperature: 0.7
});
```

#### `getIntelligentGuidance()`
**Location**: `services/intelligenceHub.ts`  
**Purpose**: Intelligence Hub function that returns confidence-scored JSON cached for 24h

```typescript
const guidance = await getIntelligentGuidance({
  query: "User needs breakthrough insight on shadow work",
  context: {
    recentSessions: [...],
    currentPractices: [...],
    userProfile: {...}
  },
  linkedInsightId: currentInsight.id
});
```

### 5.3 LLM Call Flow

```
1. Wizard constructs prompt & optional schema (Zod)
   ↓
2. Call callGrokThenGeminiJson<T>() with schema
   ↓
3. Service calls Grok (OpenRouter) first
   ↓
4. If Grok fails or returns invalid JSON → fallback to Gemini
   ↓
5. Validate response against Zod schema
   ↓
6. Cache result in aura-hub-cache with:
   - createdAt (ISO timestamp)
   - provider ('grok' | 'gemini')
   - confidence (0..1)
   - ttlSeconds (default 86400)
   ↓
7. Return typed response to wizard
   ↓
8. Wizard saves session state & insights to localStorage
```

### 5.4 Environment Variables

**Required**:
- `VITE_OPENROUTER_API_KEY` - For Grok 4.1 (must be prefixed with VITE_ for Vite)
- `VITE_GEMINI_API_KEY` - For Gemini fallback (must be prefixed with VITE_)

**Optional**:
- `VITE_LMNT_API_KEY` - For TTS (must be prefixed with VITE_)
- `GROQ_API_KEY` - For Groq (Flabbergaster, Big Mind chatbots)

### 5.5 Operational Rules

1. **Always validate JSON responses** against schema (use Zod)
2. **Log provider + confidence** for debugging: `console.log('[LLM] Provider: grok, Confidence: 0.85')`
3. **Never persist raw API keys** in localStorage or commit them
4. **Cache aggressively** - 24h default TTL for Intelligence Hub
5. **Handle failures gracefully** - always have a fallback UI state

---

## 6. Agent System (.claude/agents)

### 6.1 Overview

The `.claude/agents/` directory contains 80+ specialized agent prompts. These are domain experts that the Developer AI MUST delegate to.

**Golden Rule**: **DELEGATE ALWAYS**. If an agent exists for the domain, use the agent. Do not attempt to replace their role.

### 6.2 Key Agents

#### **Creation Agents**

| Agent | Domain | When to Use |
|-------|--------|-------------|
| **wizard-builder** | Wizard components | Creating any new wizard from scratch (UI + logic + types) |
| **tab-builder** | Tab components | Creating new tab views for navigation |
| **modal-builder** | Modal dialogs | Creating modal components |
| **visualization-builder** | D3/Three.js | Basic charts (line, bar, scatter, pie, heatmap) |
| **viz-god** | Advanced D3 | Complex visualizations (spirals, force graphs, topology) |
| **hook-builder** | Custom React hooks | Creating reusable hooks with aura- localStorage persistence |
| **api-endpoint-builder** | Express API routes | Creating new backend endpoints and services |

#### **Fix & Refactor Agents**

| Agent | Domain | When to Use |
|-------|--------|-------------|
| **type-fixer** | TypeScript errors | Run `npm run type-check` and fix errors in parallel |
| **llm-debugger** | LLM integration | Debug Grok/Gemini call chains, API issues |
| **component-refactor** | Component optimization | Refactor components without changing behavior |
| **error-handler** | Error handling | Implement consistent error boundaries and fallback patterns |
| **performance-profiler** | Performance | Bundle size reduction, lazy loading, Core Web Vitals |
| **accessibility-auditor** | A11y | WCAG 2.1 AA compliance validation |

#### **Management Agents**

| Agent | Domain | When to Use |
|-------|--------|-------------|
| **storage-manager** | localStorage patterns | Ensure aura-* key consistency, migrations |
| **state-manager** | React state | Complex state management, Context API patterns |

#### **Parallel Execution Agents**

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| **worker-1** | UI focus | Multi-file operations requiring parallel UI work |
| **worker-2** | Logic focus | Parallel business logic / service implementation |
| **worker-3** | Types focus | Parallel type definitions / data model work |

### 6.3 Agent Usage Patterns

#### SWARM_LOGIC Pattern

For complex tasks requiring changes across multiple concerns (UI + Logic + Types):

```
Task: "Build NutritionOptimizer wizard"

Plan Phase (You):
1. Identify the 3 parallel concerns:
   - UI: Form with macro inputs, visualization
   - Logic: Calculate BMR, TDEE, macros via Grok
   - Types: NutritionData, MacroBreakdown, TDEEResult
2. Define interfaces between them
3. Get user approval

Execution Phase (Delegate):
Spawn workers in parallel:
  worker-1: "Implement NutritionOptimizer UI with form and macro chart"
    Files: ["components/wizards/NutritionOptimizer.tsx"]
    Interface: NutritionWizardProps
    
  worker-2: "Implement nutrition calculation logic using Grok"
    Files: ["services/nutritionService.ts"]
    Interface: calculateMacros(data) → Promise<MacroBreakdown>
    
  worker-3: "Define nutrition types and validation schemas"
    Files: ["types.ts"]
    Interface: NutritionData, MacroBreakdown, TDEEResult

Integration Phase (You):
1. Verify all workers completed
2. Integrate results (import types into service, service into component)
3. Register in App.tsx
4. Verify localStorage uses aura-nutrition-* keys
5. Single validation pass (npm run type-check)
```

#### Type-Fixer Pattern

```
Task: "Fix TypeScript errors"

1. Spawn type-fixer agent
2. It will:
   - Run `npm run type-check`
   - Analyze errors
   - Propose fixes in parallel
   - Apply fixes
   - Re-run type-check to verify
3. Review and approve changes
```

#### Visualization Pattern

```
Task: "Create Spiral of Insight visualization"

1. Determine complexity:
   - Simple chart (bar, line, pie) → visualization-builder
   - Complex (spiral, force graph, 3D) → viz-god

2. Spawn viz-god:
   "Create D3 force simulation spiral visualization with:
   - Data: insights array
   - Layout: logarithmic spiral
   - Interactions: zoom, pan, click to focus
   - Size: 50KB+ (optimize with canvas fallback)"

3. Agent delivers optimized D3/canvas implementation
4. Integrate into components/visualizations/
```

### 6.4 Agent Decision Authority

| Level | Action | Examples |
|-------|--------|----------|
| 🟢 **Just Do** | Agent decides | Type fixes, null-safety, error handling, dead code removal |
| 🟡 **Inform** | Agent tells you first | New utilities, API endpoints, behavior changes |
| 🔴 **Ask First** | Agent requires approval | Delete features, change architecture, break API contracts |

---

## 7. Development Workflows

### 7.1 Adding a New Wizard (Atomic Dev)

**Pattern**: One feature = one ticket = one PR

#### Step-by-Step

1. **Read Existing Wizards** (use Explore agent)
2. **Plan Wizard Architecture**
3. **Define Types** (in `types.ts`)
4. **Create Wizard Component** (spawn wizard-builder agent)
5. **Register in App.tsx**
6. **Add to Vite Config** (if > 50KB)
7. **Test** (npm run dev, npm run type-check)
8. **Commit & Report Progress**

### 7.2 Adding a New Tab

Similar to wizard but simpler. Spawn tab-builder agent.

### 7.3 Adding an API Endpoint

Spawn api-endpoint-builder agent. Register in api/server.ts.

### 7.4 Adding a Visualization

Spawn visualization-builder (simple) or viz-god (complex).

### 7.5 Refactoring a Component

Spawn component-refactor agent. Never change behavior.

---

## 8. Debugging & Common Fixes

### 8.1 TypeScript Errors → Spawn type-fixer agent
### 8.2 LLM Integration Issues → Spawn llm-debugger agent
### 8.3 localStorage Issues → Spawn storage-manager agent
### 8.4 Build/Bundle Issues → Spawn performance-profiler agent
### 8.5 API/Backend Issues → Check Express server, CORS, types

---

## 9. Safety, Decision Rules & Protected Files

### 9.1 Decision Authority Levels

- 🟢 **GREEN - Just Do**: Fix typos, add types, improve errors, refactor (same behavior)
- 🟡 **YELLOW - Inform First**: Create utilities, add dependencies, modify behavior
- 🔴 **RED - Ask First**: Delete features, change architecture, modify auth

### 9.2 Protected Files (Ask Before Editing)

App.tsx, services/intelligenceHub.ts, services/geminiService.ts, lib/storageManager.ts, vercel.json, package.json, tsconfig.json, vite.config.ts

### 9.3 Security Rules

NEVER commit API keys. ALWAYS validate user input. Fix OWASP top 10.

### 9.4 Data Integrity Rules

Always use `aura-` prefix. Use StorageManager. Handle errors gracefully.

---

## 10. Performance, Accessibility & Testing

### 10.1 Performance: Lazy load (> 50KB), bundle optimization, React optimization
### 10.2 Accessibility: WCAG 2.1 AA, keyboard navigation, screen readers
### 10.3 Testing: Vitest, @testing-library/react, spawn test-generator agent

---

## 11. Onboarding Checklist for Developer AI

### Phase 1: Setup & Orientation (Day 1)
- [ ] Clone repository
- [ ] Install dependencies
- [ ] Add API keys
- [ ] Run dev servers
- [ ] Read CLAUDE.md + this document
- [ ] Explore codebase

### Phase 2: Codebase Exploration (Day 1-2)
- [ ] Read wizards, tabs, visualizations
- [ ] Understand localStorage patterns
- [ ] Test app manually

### Phase 3: First Tasks (Day 2-3)
- [ ] Fix TypeScript error
- [ ] Refactor component
- [ ] Test report_progress

### Phase 4: Agent Mastery (Day 3-5)
- [ ] Practice SWARM_LOGIC
- [ ] Use specialized agents

### Phase 5: Advanced (Day 5+)
- [ ] Build complex wizard
- [ ] Create visualization
- [ ] Add API endpoint

---

## 12. Code Patterns & Examples

### 12.1 Wizard Pattern
Standard wizard structure with localStorage, LLM integration, steps.

### 12.2 Tab Pattern
Standard tab structure with data loading from localStorage.

### 12.3 LLM Integration Pattern
Using callGrokThenGeminiJson with Zod schema.

### 12.4 localStorage Pattern
Using StorageManager with validation.

### 12.5 Error Boundary Pattern
Wrap components with ErrorBoundary.

---

## 13. Commands & Quick Reference

### 13.1 npm Scripts
```bash
npm run dev              # Start Vite (port 3000)
npm run dev:api          # Start Express (port 3001)
npm run build            # Build for production
npm run type-check       # TypeScript validation
npm run test             # Run tests
```

### 13.2 Git Workflow
Use report_progress tool. Do NOT commit directly.

### 13.3 Debugging Commands
Check localStorage, clear keys, analyze bundle.

### 13.4 Common Grep Patterns
Find localStorage, aura-* keys, wizards, LLM calls.

---

## 14. Troubleshooting Guide

### 14.1 App Won't Start → Check Node version, clear node_modules
### 14.2 API Calls Fail → Check API keys, restart server
### 14.3 localStorage Quota Exceeded → Clear old data
### 14.4 Type Errors Won't Go Away → Use type-fixer agent
### 14.5 Bundle Too Large → Lazy load, optimize

---

## 15. Additional Resources

### 15.1 Documentation Files in Repo
CLAUDE.md, ARCHITECTURE_ANALYSIS.md, DESIGN_SYSTEM.md, TESTING_GUIDE.md

### 15.2 External Documentation
React, TypeScript, Vite, D3.js, Tailwind CSS, Zod, Vitest

### 15.3 LLM Provider Docs
OpenRouter, Google Gemini, LMNT

### 15.4 Agent References
All agent prompts in `.claude/agents/`

### 15.5 Key Patterns to Remember
1. SWARM_LOGIC
2. PARALLEL_THINK
3. ATOMIC_DEV
4. DELEGATE_ALWAYS
5. aura-* prefix
6. callGrokThenGeminiJson<T>()
7. Protected files
8. Green/Yellow/Red authority

---

## Conclusion

You are now fully equipped to operate as an autonomous Developer AI Swarm Lead for the AOS repository. Remember:

- **Read before modifying**
- **Delegate to specialists**
- **Maintain data integrity**
- **Respect authority levels**
- **Think in parallel**
- **Complete tasks fully**

When in doubt:
1. Read CLAUDE.md
2. Read this document
3. Explore existing code
4. Ask the user

**Welcome to the AOS Swarm. You are the Swarm Lead. Operate with maximum autonomy.**

---

**End of Document**
