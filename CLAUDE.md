# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## ⚡ Quick Reference

| Need | Location |
|------|----------|
| Main app logic | `App.tsx` (93KB) |
| LLM service | `services/geminiService.ts` (120KB) |
| AI synthesis | `services/intelligenceHub.ts` |
| Type definitions | `types.ts`, `lib/types.ts` |
| Static data | `constants.ts` (50KB+) |
| Wizard components | `components/wizards/` |
| API routes | `api/server.ts` + `api/{feature}/` |
| **Improvement roadmap** | **`IMPROVEMENT_PLAN.md`** |

**Commands**: `npm run dev` (frontend) | `npm run dev:api` (backend) | `npm run type-check`

---

## Quick Navigation

- [Agent Behavior](#agent-behavior-autonomous-mode)
- [Claude Code System Configuration](#claude-code-system-configuration)
  - [System Prompt Principles](#system-prompt-principles)
  - [.claude Directory Structure](#claude-directory-structure)
  - [Available Agents](#available-agents)
- [Project Overview](#project-overview)
- [Development Commands](#development-commands)
- [Architecture](#architecture)
- [LLM Provider Reference](#llm-provider-reference)
- [Wizard Architecture](#wizard-architecture)
- [Common Development Tasks](#common-development-tasks)
- [Code Style & Patterns](#code-style--patterns)
- [Debugging Guide](#debugging-llm-calls)
- [Deployment](#deployment)
- [Changelog](#changelog)

---

## Agent Behavior: Autonomous Mode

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
- Modify service fallback logic
- Update routing
- Add new wizard steps
- Add new localStorage keys/structures

#### 🔴 RED - Ask First (Requires explicit approval)
- Delete files or features
- Change core architecture patterns
- Modify authentication/authorization
- Alter payment/subscription logic
- Remove functionality
- Change LLM provider priority
- Modify Intelligence Hub core logic
- Break existing API contracts

### Exploration Protocol

When given a task:

1. **SCOUT** - Read relevant files, understand patterns, identify dependencies
2. **PLAN** - State: "I'm going to [action] because [reason]"
3. **EXECUTE** - Make changes following project patterns
4. **VERIFY** - Type check, confirm no breaking changes
5. **REPORT** - What was done, what to watch for, next steps

*Time guidance: Most tasks should complete within one response. For complex tasks, checkpoint after major milestones.*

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

### Quick Modes

| Say | Agent Behavior | Example |
|-----|----------------|---------|
| `explore` | Deep-dive into codebase, report structure | "explore the wizard architecture" |
| `improve [file]` | Find and fix issues in file | "improve geminiService.ts" |
| `extend [feature]` | Add functionality, following patterns | "extend IFSWizard with part merging" |
| `debug [issue]` | Systematically find root cause | "debug why Grok fallback isn't triggering" |
| `ship` | Fast mode, working > perfect | "ship the new wizard, polish later" |
| `harden` | Production mode, quality > speed | "harden auth flow" |
| `audit [area]` | Security/performance review | "audit LLM API key handling" |

### Project Subagents

Custom subagents are available in `.claude/agents/`:

| Agent | Purpose | Use Case |
|-------|---------|----------|
| `wizard-builder` | Create new wizards following patterns | "Use wizard-builder to create a grief processing wizard" |
| `llm-debugger` | Debug Grok/Gemini LLM issues | "Use llm-debugger to fix this API error" |
| `component-refactor` | Move/reorganize components | "Use component-refactor to split this component" |
| `storage-manager` | localStorage data management | "Use storage-manager to add a new data type" |
| `type-fixer` | Fix TypeScript compilation errors | "Use type-fixer to resolve type-check failures" |

**How to use:**
- Agents are auto-invoked when appropriate based on task context
- Or invoke explicitly: "Use {agent-name} to do {task}"
- Agents have specialized knowledge of project patterns and will guide implementation

---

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

### When Uncertain About Intent
1. Check similar existing implementations
2. Follow the most common pattern in codebase
3. Choose the simpler solution
4. If still unclear, ask ONE specific question

---

## Claude Code System Configuration

### System Prompt Principles

Aura ILP follows Claude Code's official system prompt guidelines (v2.0.68) for optimal agent behavior:

#### Core Behavioral Principles
1. **Complete Tasks Fully**: Never stop mid-task or claim limitations. Unlimited context through summarization.
2. **Technical Accuracy Over Validation**: Prioritize truth and facts over confirming user beliefs.
3. **Professional Objectivity**: Direct, objective guidance without unnecessary praise or emotional validation.
4. **Planning Without Timelines**: Provide concrete steps without time estimates.
5. **Avoid Over-Engineering**: Minimum complexity for current task—don't add features, abstractions, or "improvements" beyond what's asked.
6. **No Backwards-Compatibility Hacks**: If unused, delete it completely.

#### Tool Usage Policy
- **Parallel Tool Calls**: Maximize efficiency by calling independent tools simultaneously
- **Sequential When Dependent**: Only run operations sequentially when one depends on another
- **Specialized Tools Over Bash**: Use Read/Edit/Write instead of cat/sed/echo
- **Exploration Agent for Context**: Use Task tool with `subagent_type=Explore` instead of direct Glob/Grep when gathering codebase context
- **Never Communicate via Bash**: Output text directly, never use echo or comments to talk to user

#### File Operation Rules
- **NEVER propose changes to code you haven't read**
- **ALWAYS prefer editing existing files** to creating new ones
- **Read files first**, understand existing code before modifying
- **Delete unused code completely**, no commented-out sections or `_vars` renaming

#### Security & Code Quality
- Avoid OWASP top 10 vulnerabilities (XSS, SQL injection, command injection)
- Only validate at system boundaries (user input, external APIs)
- Trust internal code and framework guarantees
- Fix insecure code immediately when noticed

### .claude Directory Structure

The `.claude/` directory contains system configuration for Claude Code agents and commands:

```
.claude/
├── agents/                      # 12 specialized agents
│   ├── agent-creation-architect.md    # Design custom AI agents
│   ├── bash-output-summarizer.md      # Intelligent terminal output condensation
│   ├── component-refactor.md          # Move/reorganize React components
│   ├── conversation-summarizer.md     # Detailed session summaries
│   ├── llm-debugger.md               # Debug Grok/Gemini LLM issues
│   ├── plan-mode-enhanced.md         # Read-only planning mode
│   ├── pr-comments.md                # GitHub PR comment retrieval
│   ├── review-pr.md                  # Comprehensive PR code review
│   ├── security-review.md            # Vulnerability scanning (>80% confidence)
│   ├── storage-manager.md            # localStorage management
│   ├── type-fixer.md                 # TypeScript compilation fixes
│   └── wizard-builder.md             # Create wizards following patterns
├── multi-platform-apps/
│   ├── agents/                 # Multi-platform development agents
│   │   ├── backend-architect.md
│   │   ├── flutter-expert.md
│   │   ├── frontend-developer.md
│   │   ├── ios-developer.md
│   │   ├── mobile-developer.md
│   │   └── ui-ux-designer.md
│   └── commands/
│       └── multi-platform.md
└── FRONTEND_DEV_SKILL.md       # Frontend development skill
```

### Available Agents

#### Project-Specific Agents (Aura ILP)
| Agent | Purpose | When to Use |
|-------|---------|-------------|
| **wizard-builder** | Create new wizards following Aura ILP patterns | "Create a grief processing wizard" |
| **llm-debugger** | Debug Grok/Gemini fallback issues | LLM API call failures, Grok fallback problems |
| **component-refactor** | Move/reorganize React components | "Split this component", "Move to different directory" |
| **storage-manager** | Manage localStorage data structures | "Add new data type", "Clean up old storage" |
| **type-fixer** | Fix TypeScript compilation errors | When `npm run type-check` fails |

#### Piebald-AI System Agents (Universal)
| Agent | Purpose | When to Use |
|-------|---------|-------------|
| **agent-creation-architect** | Design custom AI agents with 6-step process | "Create a new agent for X task" |
| **plan-mode-enhanced** | Read-only planning with 3-phase methodology | Complex tasks needing architectural planning |
| **review-pr** | Comprehensive PR review (7 categories) | "Review pull request #123" |
| **security-review** | Vulnerability scanner (>80% confidence threshold) | "Security review for PR #123" |
| **bash-output-summarizer** | Intelligent terminal output condensation | Verbose build/test logs |
| **conversation-summarizer** | Detailed session summaries (9 sections) | End of session context preservation |
| **pr-comments** | GitHub PR comment retrieval and formatting | "Show comments on PR #123" |

#### Multi-Platform Development Agents
| Agent | Purpose | When to Use |
|-------|---------|-------------|
| **backend-architect** | Design backend architecture | API design, database schema planning |
| **flutter-expert** | Flutter app development | Cross-platform mobile development |
| **frontend-developer** | Frontend implementation | React/Vue/Angular development |
| **ios-developer** | iOS native development | Swift/SwiftUI implementation |
| **mobile-developer** | General mobile development | Mobile-first features |
| **ui-ux-designer** | UI/UX design and implementation | Design system creation, user flows |

### Agent Invocation

Agents are automatically invoked when tasks match their descriptions, or explicitly:

```typescript
// Automatic (proactive)
"Fix the type errors in this file" → type-fixer agent auto-invokes

// Explicit
"Use wizard-builder to create a grief processing wizard"
"Use security-review to scan this PR"
```

### System Prompt Integration

This CLAUDE.md file extends the base Claude Code system prompt with:
- **Project-specific patterns** (Aura ILP wizards, Intelligence Hub, localStorage architecture)
- **Technology stack guidance** (React 19, Grok 4.1, LMNT, localStorage-only)
- **Architectural decisions** (no database, auth disabled, in-memory vector search)
- **Development workflows** (wizard creation, LLM debugging, Intelligence Hub integration)

The base system prompt provides universal best practices; this file provides Aura ILP context.

---

## Project Overview

**Aura ILP** is a full-stack personal development platform built on Integral Life Practice (ILP) principles. It combines psychology, meditation, shadow work, and integral frameworks (Kegan stages, AQAL model, IFS parts work) to guide users through self-directed personal growth.

**Tech Stack**: React 19 + TypeScript (frontend), Express.js (API), localStorage (persistence), Vite (bundler)

### Runtime Requirements

- **Node.js**: v18.0.0+ (uses ES2020 features)
- **Package manager**: npm (lockfile committed)
- **Ports**: 3000 (frontend), 3001 (backend) - ensure available

### Current Limitations

- **No database**: PostgreSQL/Prisma schemas exist but are NOT connected. All data persists via localStorage.
- **No authentication**: Auth code exists but is NOT functional. Users work locally without accounts.
- **No external vector storage**: Pinecone/Upstash removed. Vector search uses in-memory localStorage.

---

## Development Commands

### Getting Started
```bash
npm install          # Installs dependencies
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
- `/components/` - 79 React components (wizards, tabs, modals, graph visualizations)
- `/src/pages/` - Minimal page structure (AuthPage only - non-functional)
- `/services/` - 40 service files handling AI integration, recommendations, practice logic
- `/hooks/` - Custom hooks (useExplanation, useLocalStorage patterns)
- `/lib/` - Auth utilities (non-functional), type definitions
- `/utils/` - Helpers for API errors, context aggregation, session summarization
- `/data/` - Static data (practices, meditation, biases, journeys, ILP graph quizzes)
- `/config/` - Configuration objects (specialistAgents.ts - AI specialist definitions)

**Component Organization**:
- `/components/wizards/` (23) - Shadow, mind, body, spirit, relational wizards
- `/components/tabs/` (15) - Dashboard, stack, practice, analysis views
- `/components/modals/` (7) - Practice management and explanation modals
- `/components/visualizations/` (7) - D3 graphs, spirals, Spiral Dynamics explorer, visual explorers
- `/components/shared/` (27) - UI utilities, coaches, generators, sidebars

**Tabs** (main navigation views):
- Dashboard, Stack, Browse, Tracker, Streaks, Recommendations, AQAL
- Mind/Shadow/Body/Spirit Tools (wizard containers)
- Library, Journal, Journey

**Key Patterns**:
- Lazy loading via `React.lazy()` for components >50KB
- **localStorage for all persistence** (sessions, insights, practices, user preferences)
- Session drafts stored in memory before localStorage sync
- ErrorBoundary for React error isolation
- Fallback components (LoadingFallback, WizardLoadingFallback)

### Backend (Express)

**Entry Point**: `/api/server.ts` (port 3001 locally, Vercel serverless in production)

**API Routes** (organized by feature):
- `/auth` - Authentication routes (NOT FUNCTIONAL)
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
- `practiceRecommendationService.ts` - Recommendations with in-memory semantic search
- `tonalShifter.ts` - Adaptive tone adjustment based on user confidence
- `confidenceValidator.ts` - Data volume-based confidence scoring

### Data Persistence

**Current Implementation: localStorage Only**

All data is stored in the browser's localStorage:
- User preferences and settings
- Wizard session data (JSON)
- Insights and recommendations
- Practice history and streaks
- Intelligence Hub cache

**Not In Use** (code exists but non-functional):
- PostgreSQL database
- Prisma ORM
- Pinecone vector database
- Upstash vector storage

**Prisma Schema** (`/prisma/`):
- Schema files exist for future database implementation
- Models defined: User, Session, Embedding, Practice
- Currently unused - all queries would fail

---

## LLM Provider Reference

### Single Source of Truth

| Use Case | Primary | Fallback | Helper Function |
|----------|---------|----------|-----------------|
| JSON schema calls | Grok 4.1 Fast | Gemini 2.5 | `callGrokThenGeminiJson<T>()` |
| Text generation | Grok 4.1 Fast | Gemini 2.5 | `generateText()` |
| Intelligence Hub | GPT-OSS-120 | None | `getIntelligentGuidance()` |
| Practice scripts | Grok 4.1 Fast | None | `generatePracticeScript()` |
| IFS analysis | Grok 4.1 Fast | None | `extractPartInfo()` |
| IFS synthesis | Grok 4.1 Fast | None | `summarizeIFSSession()` |
| TTS (all wizards) | LMNT | None | LMNT WebSocket API |
| IFS Wizard | Grok 4.1 + LMNT | None | Text chat + optional TTS |

**ALL 38+ features** now use Grok 4.1 for LLM. LMNT used for all TTS. Gemini completely optional (fallback only).

### Model Details

| Provider | Model | Use |
|----------|-------|-----|
| OpenRouter | `x-ai/grok-4.1-fast` | Primary LLM (35+ features) |
| OpenRouter | GPT-OSS-120 | Intelligence Hub synthesis |
| Google | `gemini-2.5-flash` | Fallback, practice scripts |
| Google | `gemini-2.5-flash-lite` | IFS parts analysis |
| Google | `gemini-2.5-pro` | IFS session synthesis |
| Google | `gemini-2.5-flash-preview-tts` | Text-to-speech |
| Google | `gemini-2.5-flash-native-audio-preview-09-2025` | Voice dialogue |

### DEPRECATED: Former Gemini-Only Functions (Now Migrated to Grok 4.1)
~~All functions now use Grok 4.1 via OpenRouter as primary provider~~
- `generatePracticeScript()` - Now uses Grok 4.1 (was gemini-2.5-flash)
- `extractPartInfo()` - Now uses Grok 4.1 (was gemini-2.5-flash-lite)
- `summarizeIFSSession()` - Now uses Grok 4.1 (was gemini-2.5-pro)

### Voice Mode (LMNT Integration)
- IFSWizard voice mode now uses:
  - **Web Speech API** for speech-to-text (browser built-in)
  - **Grok 4.1** for conversation/LLM responses
  - **LMNT WebSocket** for text-to-speech output
- Requires `LMNT_API_KEY` environment variable

### Disabled Features (No Alternative Available)
- `generateSpeechFromText()` - Standalone TTS function (use LMNT service directly instead)

### Intelligence Hub

The Intelligence Hub is a **unified AI guidance system** that synthesizes all user data (wizard sessions, insights, practices, stack balance) to provide:
- Personalized wizard recommendations with evidence-based reasoning
- Practice adjustments (add/remove/modify) with timing guidance
- Stack balance analysis (body/mind/spirit/shadow percentages)
- Insight pattern recognition and approach suggestions

**Key Features**:
- Uses GPT-OSS-120 via OpenRouter for synthesis
- 24-hour guidance caching in localStorage
- Confidence scoring based on data volume
- Adaptive tonal shifts (direct/supportive/exploratory)
- Pure JSON output contract for reliable parsing
- Integration with wizards via `linkedInsightId` field

**Location**: `/services/intelligenceHub.ts`

---

## Key Architectural Decisions

1. **Hybrid Deployment**: Single Express app runnable locally or as Vercel serverless function
2. **Graceful Degradation**: Grok 4.1 (OpenRouter) → Gemini API fallback for LLM calls
3. **Offline-First Frontend**: All data in localStorage; no backend database required
4. **Session-Based Tracking**: All wizard interactions stored as JSON in localStorage
5. **Lazy Code Splitting**: Strategic bundling of wizards (shadow/practice/modals/tabs) to optimize chunk sizes
6. **Service Abstraction**: Specialist agents defined in config (`specialistAgents.ts`), implementation in services
7. **Type Safety**: Strict TypeScript across codebase (though not all strict flags enabled)
8. **Intelligence Hub Integration**: Wizards can link to Intelligence Hub insights via `linkedInsightId`
9. **No External Storage**: All persistence via localStorage; database/vector storage code exists but unused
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
- BioenergeneticsWizard - Bioenergetics character structure work
- BioenergeneticsSubWizard - Sub-wizards for specific bioenergetic structures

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

---

## Code Style & Patterns

### Naming Conventions
- **Variables/functions**: camelCase (`getUserData`, `isLoading`)
- **Components/types**: PascalCase (`IFSWizard`, `UserProfile`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRIES`, `API_TIMEOUT`)
- **Files**: Match export name (`IFSWizard.tsx`, `geminiService.ts`)
- **localStorage keys**: kebab-case with prefix (`aura-sessions`, `aura-insights`)

### Import Order
```typescript
// 1. External libraries
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// 2. Internal services
import { generateText } from '../../services/geminiService';

// 3. Components
import { LoadingFallback } from '../shared/LoadingFallback';

// 4. Types and constants
import type { WizardSession } from '../../types';
import { WIZARD_STEPS } from '../../constants';
```

### Component Pattern
```typescript
// Functional components with hooks, no class components
export const MyWizard: React.FC<MyWizardProps> = ({ initialData, onComplete }) => {
  const [state, setState] = useState<WizardState>(initialState);
  
  // ... implementation
  
  return (
    <ErrorBoundary fallback={<WizardErrorFallback />}>
      {/* component JSX */}
    </ErrorBoundary>
  );
};
```

### localStorage Pattern
```typescript
// Reading from localStorage
const sessions = JSON.parse(localStorage.getItem('aura-sessions') || '[]');

// Writing to localStorage
localStorage.setItem('aura-sessions', JSON.stringify(sessions));

// Use the useLocalStorage hook when available
const [value, setValue] = useLocalStorage<MyType>('aura-key', defaultValue);
```

### Error Handling Patterns

```typescript
// API calls - wrap with try/catch and provide context
try {
  const result = await callGrokThenGeminiJson<ResponseType>(
    'WizardName',
    prompt,
    'gemini-2.5-flash',
    responseSchema
  );
} catch (error) {
  console.error('[WizardName] LLM call failed:', error);
  // Provide user-friendly fallback
  setError('Unable to generate response. Please try again.');
}

// Component errors - use ErrorBoundary
<ErrorBoundary fallback={<WizardErrorFallback />}>
  <MyWizard />
</ErrorBoundary>

// Null safety - prefer optional chaining with defaults
const value = response?.data?.field ?? defaultValue;

// Error messages - include context
throw new Error(`Failed to load practice ${practiceId}: ${error.message}`);
```

### Git Workflow (informational - never auto-commit)
- Branch naming: `feature/wizard-name`, `fix/issue-description`
- Commit style: Conventional commits preferred (`feat:`, `fix:`, `refactor:`)

---

## Common Development Tasks

### Adding a New Wizard
1. Create component in `/components/wizards/` (e.g., `NewWizard.tsx`)
2. Add service logic in `/services/` if LLM interaction needed
   - Use Grok 4.1 primary with Gemini fallback via `geminiService.ts` helpers
   - For JSON: Use `callGrokThenGeminiJson<T>(wizardName, prompt, fallbackModel, schema)`
   - For text: Use `generateText(prompt)` (already has Grok primary)
3. Register in App.tsx tab handling or modal logic
4. Lazy load with `React.lazy(() => import('./components/wizards/NewWizard'))`
5. Add to Vite's `manualChunks` in vite.config.ts if >50KB
6. Store session data in localStorage with `aura-` prefix
7. Consider Intelligence Hub integration via `linkedInsightId`

### Adding a New API Endpoint
1. Create route handler in `/api/{feature}/route.ts`
2. Add service logic in `/services/`
3. Register route in `/api/server.ts`
4. Test with dev server running on both 3000 and 3001
5. Note: Auth middleware exists but is non-functional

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
- Cache duration: 24 hours (stored in localStorage)
- Confidence scoring: Based on data volume (sessions, insights, practices)
- Tonal adaptation: Direct/Supportive/Exploratory based on confidence
- Output format: Pure JSON for reliable parsing

---

## Important Notes

### Storage Status

**localStorage Only** - All persistence uses browser localStorage:
- `aura-sessions` - Wizard session data
- `aura-insights` - Generated insights
- `aura-practices` - Practice configurations
- `aura-preferences` - User settings
- `aura-hub-cache` - Intelligence Hub guidance cache

**NOT WORKING** (code exists but non-functional):
- PostgreSQL database - schemas in `/prisma/` but no connection
- Prisma ORM - client generated but queries would fail
- Pinecone - removed, was for vector storage
- Upstash - removed, was for vector storage
- User authentication - routes exist but non-functional

### Vector Search / RAG Status

**In-Memory Only**: Semantic search uses local mock implementation:
- `lib/upstash-vector.ts` - Uses `LocalVectorIndex` (in-memory Map)
- `lib/embeddings.ts` - Generates deterministic mock 1024-dimensional vectors
- Cosine similarity calculated locally
- Data lost on page refresh (reconstructed from localStorage)

### Authentication Status

**NOT FUNCTIONAL** - Auth code exists but is not working:
- `/api/auth/` routes exist but don't persist
- `/lib/auth.ts` has JWT utilities but no backend
- AuthMiddleware exists but effectively bypassed
- Users work entirely locally without accounts
- **Not a priority** for current development

### Environment Variables
Copy `.env.example` to `.env.local` and populate:
```
OPENROUTER_API_KEY=...      # REQUIRED: Primary LLM provider (Grok 4.1) + Intelligence Hub
VITE_LMNT_API_KEY=...       # REQUIRED for IFS voice mode: Text-to-speech via LMNT (frontend)
GEMINI_API_KEY=...          # Optional: Fallback LLM provider for Grok failures
GROQ_API_KEY=...            # Optional: Fast chatbot inference (if using Groq)
NODE_ENV=development        # or production
PORT=3001                   # Express server port
```

**Required for Production:**
- `OPENROUTER_API_KEY` - Grok 4.1 Fast is primary for ALL features (38+)

**Required for TTS Features:**
- `VITE_LMNT_API_KEY` - All TTS features (IFS Wizard, GuidedPracticeGenerator, SomaticGeneratorWizard)

**Optional:**
- `GEMINI_API_KEY` - Fallback for when Grok 4.1 fails
  - **If unavailable**: Fallback disabled, Grok 4.1 errors will fail
- `GROQ_API_KEY` - For Groq-based chatbots (if used)

**Not Needed (features non-functional):**
- `DATABASE_URL` - PostgreSQL not connected
- `JWT_SECRET` - Auth not working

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

## Project Structure at a Glance

```
├── api/                      # Express backend
│   ├── server.ts            # Main server + route registration
│   ├── middleware/          # Auth (non-functional), CORS
│   ├── auth/                # Authentication routes (non-functional)
│   ├── coach/               # AI coach routes
│   ├── practices/           # Practice routes
│   ├── insights/            # Insight generation & wizard linking
│   ├── recommendations/     # Recommendation routes
│   ├── shadow/              # Shadow work routes
│   ├── mind/                # Mind work routes
│   ├── rag/                 # RAG template routes (in-memory only)
│   ├── user/                # User sync routes
│   └── tsconfig.json        # Server TypeScript config
├── components/              # 78 React components (organized by domain)
│   ├── wizards/             # 23 wizard components
│   ├── tabs/                # 15 tab components
│   ├── modals/              # 7 modal components
│   ├── visualizations/      # 6 visualization components
│   └── shared/              # 27 shared UI components
├── services/                # 40 service files
│   ├── geminiService.ts     # Primary LLM service (120KB)
│   ├── intelligenceHub.ts   # Unified AI guidance
│   ├── openRouterService.ts # OpenRouter API integration
│   ├── tonalShifter.ts      # Adaptive tone adjustment
│   ├── confidenceValidator.ts # Confidence scoring
│   └── ...                  # Other services
├── src/pages/              # Minimal page structure
├── hooks/                  # Custom React hooks (useLocalStorage, etc.)
├── lib/                    # Utilities (auth non-functional, types, mock vector storage)
├── utils/                  # Helper functions
├── data/                   # Static practice/framework data
├── config/                 # Configuration (specialistAgents.ts)
├── prisma/                 # Database schema (NOT CONNECTED)
├── public/                 # Static assets and PWA icons
├── scripts/                # Seed and validation scripts (may not work)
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

- **Types**: `/types.ts` (comprehensive) and `/lib/types.ts` (database-related, mostly unused)
- **Constants**: `/constants.ts` (50KB+ of static data and framework definitions)
- **Theme**: `/theme.ts` (design tokens)
- **Specialist Agents**: `/config/specialistAgents.ts` (LLM prompt configs)
- **Documentation**: `/docs/` and various `*.md` files in root (architecture, implementation guides)

---

## Known Issues & Workarounds

### Non-Functional Features
- **Database**: PostgreSQL/Prisma not connected. All data in localStorage.
- **Authentication**: Auth routes exist but don't work. Not a priority.
- **Vector storage**: Pinecone/Upstash removed. Using in-memory mock implementation.
- **Seed scripts**: `npm run seed:*` commands likely won't work without database.

### Working Features
- **LLM calls**: Grok 4.1 primary with Gemini fallback works (needs API keys)
- **Intelligence Hub**: Works, caches to localStorage
- **All wizards**: Functional, save to localStorage
- **Frontend**: Fully functional, all navigation and UI works

### Other Notes
- **Grok 4.1 primary**: ALL 38+ features now use Grok 4.1; ensure `OPENROUTER_API_KEY` is set
- **Audio features disabled**: TTS and voice dialogue disabled without `GEMINI_API_KEY`
- **Gemini API optional**: Only needed for audio features; all text-based features work with Grok 4.1 only
- Some documentation files in root directory may be outdated; prefer reading source code
- TypeScript strict mode not fully enabled; use `npm run type-check` before committing
- localStorage has ~5-10MB limit per origin; large session histories may need cleanup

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
6. **Store data in localStorage**: Use `aura-` prefix for all keys
7. **Update manual chunks**: Add new large wizards to vite.config.ts `manualChunks`
8. **Document new features**: Update this CLAUDE.md when adding significant features
9. **Verify environment variables**: Both `OPENROUTER_API_KEY` and `GEMINI_API_KEY` are required

---

## Deployment

**Local Development**:
- Frontend: `http://localhost:3000` (Vite dev server)
- Backend: `http://localhost:3001` (Express server)

**Production**:
- Platform: Vercel
- Frontend: Static build served from `/dist`
- Backend: Serverless functions from `/api`
- Storage: localStorage only (no database)
- Configuration: `vercel.json` defines routing and rewrites

**GitHub Pages** (optional):
- Set `VITE_BASE_PATH=/AOS/` for GitHub Pages deployment
- Static frontend only (no backend)
- PWA support with custom base path

---

## Changelog

### December 2025

**Claude Code System Configuration and Agent Ecosystem Expansion (December 18, 2025)**
- **System Prompt Integration**: Added comprehensive "Claude Code System Configuration" section to CLAUDE.md
  - Documented official Claude Code system prompt principles (v2.0.68)
  - Core behavioral principles: Complete tasks fully, technical accuracy, professional objectivity, no over-engineering
  - Tool usage policy: Parallel calls, specialized tools over bash, exploration agent for context
  - File operation rules: Read first, prefer editing, delete unused code completely
  - Security & code quality guidelines: OWASP top 10 awareness, boundary validation
- **Agent Ecosystem Documentation**: Documented all 12 agents in `.claude/agents/` directory
  - 5 Project-Specific Agents: wizard-builder, llm-debugger, component-refactor, storage-manager, type-fixer
  - 7 Piebald-AI System Agents: agent-creation-architect, plan-mode-enhanced, review-pr, security-review, bash-output-summarizer, conversation-summarizer, pr-comments
  - 6 Multi-Platform Development Agents: backend-architect, flutter-expert, frontend-developer, ios-developer, mobile-developer, ui-ux-designer
- **New Piebald-AI Agents Added** (7 total, 1,877 lines):
  - `agent-creation-architect.md` (3.5 KB): Design custom AI agents with 6-step process
  - `plan-mode-enhanced.md` (5.4 KB): Read-only planning with 3-phase methodology
  - `review-pr.md` (5.8 KB): Comprehensive PR review (7 categories: correctness, quality, performance, security, testing, architecture, documentation)
  - `security-review.md` (8.7 KB): Vulnerability scanner with >80% confidence threshold, extensive exclusion list
  - `bash-output-summarizer.md` (7.5 KB): Intelligent terminal output condensation (5 mandatory sections)
  - `conversation-summarizer.md` (12 KB): Detailed session summaries (9 sections for context restoration)
  - `pr-comments.md` (7.2 KB): GitHub PR comment retrieval and formatting
- **Directory Structure**: Added visual `.claude/` directory tree showing all agents, commands, and skills
- **Agent Invocation Guide**: Documented automatic vs. explicit agent usage patterns
- **System Prompt Relationship**: Explained how CLAUDE.md extends base system prompt with project-specific context
- **Quick Navigation**: Updated to include new Claude Code System Configuration section

**ILP Quiz Comprehensive Fix and Data Completion (December 13, 2025)**
- **Runtime crash fix**: Fixed undefined theme crash in `ThemedQuizEnvironment.tsx` (line 85)
  - Added fallback: `const theme = moduleThemes[category] || moduleThemes['core'];`
  - Added defensive null check to prevent "Cannot read properties of undefined" error
- **UI data-awareness fix**: Completely refactored `MissionControlHub.tsx` question selection logic
  - Changed default question count from 10 to 5 (data-driven approach)
  - Added dynamic calculation of available questions based on category/difficulty
  - Changed question count buttons from hardcoded `[10, 20, 30]` to dynamic `[5, 10, 15, 20]`
  - Added availability display: shows "X available" for each option
  - Disabled buttons for options exceeding available questions
  - Added warning panel when zero questions available
  - Disabled "Begin Quest" button when no questions available
- **Data gap completion**: Added 40 ultra-difficulty questions to `/data/ilpGraphQuizzes.ts`
  - Added 20 ultra-core questions (IDs: ultra-core-1 through ultra-core-20)
    - Covers ILP meta-principles, practice philosophy, both/and thinking
    - Includes questions on enlightenment, shadow work, embodiment, authenticity
  - Added 20 ultra-integral-theory questions (IDs: ultra-integral-theory-1 through ultra-integral-theory-20)
    - Covers Ken Wilber's four quadrants, three strands, AQAL framework
    - Includes questions on evolution, stages, states, transcend-and-include principle
  - All questions include detailed explanations and related node references
  - All questions worth 25 points for mastery progression
- **Resolved user-reported issues**:
  - "Only 5 questions available for...X" - now shows accurate count dynamically
  - core/ultra had 0 questions → now has 20
  - integral-theory/ultra had 0 questions → now has 20
  - Total quiz questions: 177 → 217
- **Result**: ILP Mastery Game is now fully functional with complete data and responsive UI

**TypeScript Infrastructure Fixes (December 12, 2025)**
- Installed `@types/node` dependency (resolves 50+ type errors in API code)
- Fixed `/api/tsconfig.json`: Added `"lib": ["ES2022"]` and `"types": ["node"]`
- All Node.js globals (`process`, `Buffer`, etc.) now properly typed
- Backend development now fully type-safe with IDE autocomplete
- Zero type-check errors across entire codebase

**Integral Theory Tab Redesign (December 12, 2025)**
- Complete visual and UX overhaul of `/src/components/learning/IntegralTheory.tsx` and all subsections
- Transformed from passive educational content to interactive experiential learning
- **Content rewrite**: Conversational, provocative tone vs. clinical explanations; real-life examples vs. abstractions
- **HeroSection**: Interactive 4-quadrant AQAL compass with 3D tilt, hover-revealed questions, animated particles
- **LevelsSection**: Vertical timeline with unique SVG patterns per stage (jagged/geometric/arrows/circles/fractals/waves), click-to-expand real-life examples and shadow aspects
- **LinesSection**: Custom SVG radar chart showing 8 development lines, hover synchronization, 4 preset personality profiles, celebrates "jagged development"
- **StatesSection**: Click to "enter" states (Gross/Subtle/Causal/Witness) with visual transformations (blur/contrast/saturation/scale), expandable practice prompts, State→Trait visualization
- **TypesShadowSection**: Live interactive 3-2-1 shadow exercise (It→You→I), progress indicator, Agency/Communion visual balance, integration completion feedback
- **SynthesisSection**: Rotating AQAL mandala (click to spin 90°), quadrants expand on click, counter-rotation for readability, "One Practice, All Quadrants" integration message
- Design philosophy: "From Explanation to Experience" - show don't tell, questions over answers, interaction over passive reading

**ILP Mastery Game Redesign Strategy (December 12, 2025)**
- Comprehensive redesign plan for ILP Quiz (renamed to "ILP Mastery Game")
- Strategy document: `/docs/ILP_QUIZ_REDESIGN_STRATEGY.md`
- **Design philosophy**: "From Testing to Mastery" - transform quiz from boring knowledge test to engaging RPG-like progression system
- **Mission Control Hub**: Replace dropdown menu with visual command center featuring 6 module pods (Core/Body/Mind/Spirit/Shadow/Theory), each with unique theme and mastery level display
- **Per-module theming**: Immersive environments (Body=training arena, Shadow=cave, Mind=neural network, Spirit=cosmic, etc.)
- **Gamification layer**: XP/leveling system, mastery tiers (Bronze/Silver/Gold/Platinum), achievement system, daily challenges, streak tracking
- **Enhanced question cards**: Difficulty heat indicators, concept tags, confidence meter, optional lifelines (50/50, hints, skips)
- **Mission Debrief**: Replace boring results with multi-layered achievement celebration, XP gain animations, mastery progress visualization
- **Learning optimization**: Review queue, spaced repetition, concept graph visualization, adaptive quiz mode, weak spots dashboard
- **Progression system**: Overall level (1-100), per-module mastery, concept mastery tracking, unlockable content
- **Vibrant color system**: Module-specific palettes (Core=amber, Body=red, Mind=blue, Spirit=purple, Shadow=slate, Theory=teal)
- Implementation planned in 4 phases: Core Redesign → Gamification → Learning Optimization → Polish & Advanced features

**LMNT Voice Mode Integration (December 11, 2025)**
- Replaced Gemini Live with modular voice architecture for IFS Wizard:
  - **Web Speech API** for speech-to-text (browser built-in, no API key needed)
  - **Grok 4.1** for conversation/LLM responses (via OpenRouter)
  - **LMNT WebSocket API** for text-to-speech output (ultra-low latency)
- Created new `lmntService.ts` with LMNTSession class for WebSocket management
- Voice mode now works independently of Gemini API
- Requires `LMNT_API_KEY` environment variable for voice mode
- Better architecture: separate STT, LLM, and TTS components

**Complete Grok 4.1 Migration (December 11, 2025)**
- ALL 38+ features now use Grok 4.1 Fast exclusively (no Gemini dependencies)
- Migrated former Gemini-only functions to Grok 4.1:
  - `generatePracticeScript()` (was gemini-2.5-flash)
  - `extractPartInfo()` (was gemini-2.5-flash-lite)
  - `summarizeIFSSession()` (was gemini-2.5-pro)
- `GEMINI_API_KEY` now optional (only needed as fallback)
- All text-based wizards and features work with `OPENROUTER_API_KEY` only

**Grok 4.1 Primary LLM Migration (Earlier December 2025)**
- 35+ features migrated to use Grok 4.1 Fast (via OpenRouter) as primary LLM
- Automatic fallback to Gemini 2.5 (flash, flash-lite, or pro) on errors
- Helper functions: `callOpenRouterGrokPrimary()`, `callGrokThenGeminiJson<T>()`, `callGeminiFallback()`
- 3 Gemini-primary exceptions existed (now migrated as of Dec 11)
- Audio models remained Gemini-only (now disabled as of Dec 11)

**Component Directory Restructuring**
- Reorganized 79 components into domain-based subdirectories
- `/wizards/` (23), `/tabs/` (15), `/modals/` (7), `/visualizations/` (7), `/shared/` (27)
- All import paths updated; zero breaking changes

**Intelligence Hub**
- New unified AI guidance system using GPT-OSS-120 via OpenRouter
- 24-hour caching in localStorage, confidence-based tonal adaptation
- Evidence-based wizard recommendations and stack balance analysis
- Integration with wizards via `linkedInsightId`

**Bioenergetics Integration**
- New BioenergeneticsWizard for character structure work
- BioenergeneticsSubWizard, BioenergeneticsMenu, BioenergeneticsSilhouettes
- Integrated with Intelligence Hub for cross-modal insights

**Storage Simplification**
- Removed Pinecone and Upstash dependencies
- Removed PostgreSQL/Prisma database connection (schemas retained for future)
- All persistence now via localStorage
- In-memory mock vector storage for semantic search
- Authentication disabled (not a priority)

**API Enhancements**
- `/insights/generate` - Generate insights from wizard sessions
- `/insights/explain` - Explain specific insights
- `/insights/_wizard-linking.ts` - Link insights across wizards

**Schema Detective Assessment Optimization**
- Reduced item counts: 424 → 193 items across all tests (55% reduction)
- Core Schema: 90 → 50 items (3 per schema)
- Mode Identification: 124 → 43 items (3-4 per mode)
- Coping Style: 90 → 50 items (~17 per style)
- Trigger Pattern: 120 → 50 items (10 per category)
- Verified mean-based scoring thresholds work unchanged with reduced items
- Added mobile-friendly JSON export with document.body pattern

**Post-Test Grok 4.1 Chat Integration**
- New TestResultsChat component for immediate post-assessment discussion
- Grok 4.1-fast (OpenRouter) at temperature 0.4 for focused responses
- Psychoeducational guidance system: 2-3 concise actionable reflection points
- Integrated into SchemaDetectiveWizard's test-results phase
- NOT linked to Intelligence Hub (discussion-only, no tracking)

**Spiral Dynamics Visualization**
- New interactive THREE.js visualization of 9-stage consciousness evolution
- Integrated into AQAL tab as pure educational/exploratory tool
- Features: drag to rotate, mousewheel zoom, click stage orbs for details
- Stage details modal with worldview, characteristics, tier badges
- Starfield background (8000 stars), particle effects, animated orbs
- No data collection or Intelligence Hub integration

---

*Last updated: December 2025*
*Current status: localStorage-only persistence, auth disabled, LLM features fully functional*
*For questions or issues, refer to source code or documentation in `/docs/`*
