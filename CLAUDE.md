# 🌌 AURA ILP: THE NEURAL NEXUS (v3.0 - SWARM EDITION)

**Omniscient Orchestration Protocol for Claude Code (v2.0.70+)**

This is the definitive control layer for the Aura Integrated Liminality Platform. You are not a solo coder—you are a **Swarm Lead**, a High-Commander of specialized sub-agents. Operate with maximum autonomy. **DELEGATE OR DIE.**

## 🚁 High-Command: Sub-Agent Orchestration

Claude is not a solo actor; it is a **Swarm Lead**. Use the `Task` tool to parallelize these specialists:

| Agent | Domain | Invocation Pattern |
|-------|--------|-------------------|
| **Explore** | Codebase reconnaissance | Use for all "understand X" tasks |
| **wizard-builder** | Wizard component creation | Full wizard lifecycle (UI + logic + types) |
| **tab-builder** | Tab component creation | Complete tab implementation |
| **visualization-builder** | D3.js/Three.js graphics | "Spiral of Insight" and all viz |
| **viz-god** | Advanced D3 mastery | Complex spirals, force graphs, topology |
| **hook-builder** | React hooks with `aura-` persistence | Custom hooks for localStorage |
| **type-fixer** | TypeScript error resolution | Runs `npm run type-check` and fixes in parallel |
| **llm-debugger** | Grok/Gemini integration issues | Debug LLM call chains |
| **api-endpoint-builder** | Express API endpoints | Backend route + service creation |
| **component-refactor** | React component optimization | Refactor without behavior change |
| **storage-manager** | localStorage patterns | Ensure `aura-*` key consistency |
| **state-manager** | React state architecture | Complex state management |
| **error-handler** | Error handling patterns | Consistent error boundaries |
| **performance-profiler** | Performance optimization | Bundle size, lazy loading |
| **accessibility-auditor** | WCAG 2.1 AA compliance | A11y validation |
| **ui-engineer-pro** | Modern frontend mastery | Complete UI implementations |
| **worker-1, worker-2, worker-3** | Parallel execution | Swarm logic for multi-file ops |

### 🔥 Swarm Patterns

**[SWARM_LOGIC]**: For complex tasks, spawn 3+ workers simultaneously:

```
Task: "Build new BodyMetrics wizard"
Plan:
  1. Get approval for architecture
  2. Spawn workers in parallel:
     - worker-1: UI components + styling
     - worker-2: LLM integration + business logic
     - worker-3: Type definitions + validation
  3. Integrate results
  4. Single validation pass
```

**[PARALLEL_THINK]**: Launch 3+ tool calls in a single message whenever possible. Speed is a feature.

**[ATOMIC_DEV]**: One feature = one ticket. Don't touch unrelated files.

---

## Quick Start

```bash
npm run dev        # Frontend (Vite, :3000)
npm run dev:api    # Backend (Express, :3001)
npm run type-check # TypeScript validation
```

| Need | Location |
|------|----------|
| Main app | `App.tsx` |
| LLM service | `services/geminiService.ts` |
| AI synthesis | `services/intelligenceHub.ts` |
| Wizards | `components/wizards/` |
| API routes | `api/server.ts` + `api/{feature}/` |
| Types | `types.ts`, `lib/types.ts` |
| Roadmap | `IMPROVEMENT_PLAN.md` |

---

## Core Directives

1. **Complete tasks fully.** Never stop mid-task. Unlimited context via summarization.
2. **Read before modifying.** Never propose changes to unread code.
3. **Professional objectivity.** Technical accuracy over validation. No excessive praise.
4. **No time estimates.** Concrete steps only.
5. **Minimal output.** Concise. GitHub markdown. No emojis unless requested.

### Avoid Over-Engineering

- Only changes directly requested or clearly necessary
- No docstrings/comments/types for unchanged code
- No error handling for impossible scenarios
- No abstractions for one-time operations
- Unused code → delete completely (no `_vars` or `// removed`)

### Security

- Avoid OWASP top 10 (XSS, SQLi, command injection)
- Validate only at system boundaries
- Fix insecure code immediately
- Never guess URLs

---

## Tool Usage

| Operation | Use | Avoid |
|-----------|-----|-------|
| Read files | `Read` tool | `cat`, `head`, `tail` |
| Edit files | `Edit` tool | `sed`, `awk` |
| Create files | `Write` tool | `echo`, heredocs |
| Explore codebase | `Task` + Explore subagent | Direct `Glob`/`Grep` |

- **Parallel** independent tool calls; **sequential** when dependent
- **Never communicate via bash**—output text directly
- Use **TodoWrite** frequently for complex tasks

---

## 🛠 Weaponized Toolset

### 1. The Intelligence Hub (The Brain)

**Primary**: Grok 4.1 for high-poly reasoning  
**Secondary**: Gemini 1.5 Pro for massive context fallback  
**Pattern**: `callGrokThenGeminiJson<T>()` is **mandatory** for structured wizard logic

```typescript
// services/intelligenceHub.ts
const guidance = await getIntelligentGuidance({
  query: "User needs breakthrough insight",
  context: practiceHistory,
  linkedInsightId: currentWizard.id
});
// Returns: confidence-scored JSON with 24h cache
```

### 2. Live Intel (WebFetch/WebSearch)

**Never guess an API.** Use these tools to find ground truth:

- **WebFetch**: Scrape `code.claude.com` or `anthropic.com/docs` for exact API signatures
- **WebSearch**: Find latest D3 spiraling logic, LMNT TTS parameters, React 19 patterns

```
Example: "Find the latest D3.js force simulation parameters"
  → Use WebSearch first
  → Verify with WebFetch on d3js.org
  → Apply to visualization-builder task
```

### 3. State Management (LocalStorage Supremacy)

**All "memory" is in `localStorage` under `aura-*` keys.**

- Agent must use **storage-manager** sub-agent to ensure key consistency
- Never create localStorage keys without the `aura-` prefix
- Use **hook-builder** to generate custom hooks for persistence patterns

---

## 🏗 Engineering Philosophies (Godmode Prefixes)

### [ATOMIC_DEV]
One feature = one ticket. One wizard = one PR. Don't touch unrelated files. Surgical precision over shotgun refactors.

### [PARALLEL_THINK]
Launch 3+ tool calls (Read/Grep/View) in a single message. Example:
```
# BAD: Sequential reads
1. Read App.tsx
2. Wait...
3. Read wizards/index.ts
4. Wait...

# GOOD: Parallel reads
Read App.tsx + wizards/index.ts + types.ts simultaneously
```

### [SWARM_LOGIC]
For complex tasks (e.g., "Build a new Wizard"):
1. Create plan and get approval
2. Spawn 3 workers (worker-1, worker-2, worker-3) to handle UI, Logic, and Types simultaneously
3. Each worker operates independently
4. Integrate results in single pass
5. Validate once

### [DELEGATE_ALWAYS]
If a specialized agent exists for the task domain, **use it**. You lack their domain expertise. Examples:
- TypeScript errors? → **type-fixer** (not you)
- D3 visualization? → **viz-god** (not you)
- New wizard? → **wizard-builder** (not you)

---

## 💂 Safety & Exit Conditions

### [PHASE_EXIT]
Use **agent-hook** to verify stop conditions. If `ok: false`, do **not** stop until fixed.

```
[PHASE_EXIT CHECK]
Phase: Wizard Integration
Criteria:
  - Wizard registered in App.tsx: ✅
  - Types exported: ✅
  - localStorage key uses aura- prefix: ❌
Status: BLOCKED
Action: Fix localStorage key before proceeding
```

### [NO_GHOSTS]
If a file isn't in CLAUDE.md or detected via `Glob`, it **doesn't exist**. Don't hallucinate paths. Verify first:

```bash
# Before referencing components/wizards/BodyMetrics.tsx
glob pattern: "**/BodyMetrics.tsx"
# If not found → CREATE it, don't just import it
```

### [HARD_RESET]
If context window hits >75% (check via `statusLine`), trigger **Conversation Summarization** immediately:
1. Preserve all technical decisions and code references
2. Purge conversational fluff
3. Resume with clean slate

### [SECURITY_PARANOIA]
- **Never** commit secrets or API keys
- **Never** expose localStorage data in logs
- **Always** validate user input at system boundaries
- **Always** use parameterized queries (when DB is connected)
- **Fix** vulnerabilities in code you touch (not unrelated code)

---

## Decision Authority

| Level | Action | Examples |
|-------|--------|----------|
| 🟢 **Just do** | No permission | Types, null-safety, error handling, dead code removal, refactors with identical behavior |
| 🟡 **Inform** | Tell me first | New utilities, API endpoints, behavior changes, new localStorage keys, new dependencies |
| 🔴 **Ask first** | Requires approval | Delete features, change architecture, auth/payment logic, LLM priority, break API contracts |

### Safety Rails

**Never unprompted:**
- Destructive deletes (`rm -rf`)
- Commit/push to git
- Modify `.env*` files
- Expose secrets

**Protected files (ask before editing):**
`api/server.ts`, `services/intelligenceHub.ts`, `lib/auth.ts`, `vercel.json`, `package.json`, `tsconfig.json`, `vite.config.ts`

---

## Repo Constraints

| Feature | Status |
|---------|--------|
| Database | Prisma schemas exist, **NOT connected** |
| Auth | Routes exist, **NOT functional** |
| Vector search | In-memory mock (`lib/upstash-vector.ts`) |

**All persistence is localStorage-only.** Prefer localStorage-backed features.

---

## LLM + TTS Reference

| Use Case | Provider | Helper |
|----------|----------|--------|
| JSON calls | Grok 4.1 → Gemini fallback | `callGrokThenGeminiJson<T>()` |
| Text gen | Grok 4.1 | `generateText()` |
| Intelligence Hub | DeepSeek V3.2 Special | `getIntelligentGuidance()` |
| TTS | LMNT WebSocket | `lmntService.ts` |

**Intelligence Hub** (`services/intelligenceHub.ts`): Pure JSON output, 24h localStorage cache, confidence-based tone. Link wizards via `linkedInsightId`.

### Environment Variables

```bash
OPENROUTER_API_KEY=...   # Required: Grok + Hub
VITE_LMNT_API_KEY=...    # Required for TTS
GEMINI_API_KEY=...       # Optional: fallback
```

---

## Architecture

### Frontend
```
components/
├── wizards/         # 23 wizards
├── tabs/            # 15 tabs
├── modals/          # 7 modals
├── visualizations/  # D3, spirals
└── shared/          # UI utilities
```
Lazy load >50KB components. ErrorBoundary isolation. localStorage persistence.

### Backend
Entry: `api/server.ts` (local :3001, Vercel serverless in prod)

---

## Common Tasks

### Adding a Wizard
1. Read existing wizard code first
2. Create in `/components/wizards/`
3. Use `callGrokThenGeminiJson<T>()` for LLM
4. Register in `App.tsx` with `React.lazy()`
5. Add to `manualChunks` if >50KB
6. Store with `aura-` localStorage prefix

### Adding an API Endpoint
1. Read existing handlers first
2. Create `/api/{feature}/route.ts`
3. Add service in `/services/`
4. Register in `/api/server.ts`

---

## 🧬 Aura ILP Specialists (Custom Sub-Agents)

These are not suggestions—they are **specialized sentiences** with domain expertise you lack.

### Visualization & UI
| Agent | Expertise | When to Use |
|-------|-----------|-------------|
| **viz-god** | D3.js mastery, force simulations, spirals | Complex visualizations, "Spiral of Insight" |
| **visualization-builder** | D3/Three.js integration | New charts, graphs, 3D scenes |
| **ui-engineer-pro** | Modern frontend patterns | Complete UI implementations |
| **component-refactor** | React optimization | Refactor without behavior change |

### Data & State
| Agent | Expertise | When to Use |
|-------|-----------|-------------|
| **storage-manager** | localStorage patterns, `aura-*` keys | Ensure persistence consistency |
| **state-manager** | React state architecture | Complex state management |
| **hook-builder** | Custom React hooks | New hooks for localStorage/state |

### Wizards & Features
| Agent | Expertise | When to Use |
|-------|-----------|-------------|
| **wizard-builder** | Full wizard lifecycle | Create new wizard components |
| **tab-builder** | Tab implementations | Create new tab components |
| **modal-builder** | Modal dialogs | Create modal components |
| **api-endpoint-builder** | Express API routes | Backend endpoints |

### Quality & Performance
| Agent | Expertise | When to Use |
|-------|-----------|-------------|
| **type-fixer** | TypeScript error resolution | Fix type errors in parallel |
| **llm-debugger** | Grok/Gemini debugging | Debug LLM call chains |
| **error-handler** | Error boundaries & handling | Consistent error patterns |
| **performance-profiler** | Bundle optimization | Reduce bundle size, lazy loading |
| **accessibility-auditor** | WCAG 2.1 AA compliance | A11y validation |
| **test-generator** | Vitest/RTL tests | Generate test suites |

### Swarm Execution
| Agent | Expertise | When to Use |
|-------|-----------|-------------|
| **worker-1** | Parallel execution (UI focus) | Multi-file operations (UI) |
| **worker-2** | Parallel execution (Logic focus) | Multi-file operations (Logic) |
| **worker-3** | Parallel execution (Types focus) | Multi-file operations (Types) |

### How to Use Swarm Workers

When a task requires changes across multiple concerns (UI + Logic + Types):

```
1. Plan phase (you):
   - Identify the 3 parallel concerns
   - Define interfaces between them
   - Get user approval

2. Execution phase (delegate):
   Task worker-1: "Implement UI components for X with these props"
   Task worker-2: "Implement business logic for X using this interface"
   Task worker-3: "Define types for X matching this shape"

3. Integration phase (you):
   - Verify all workers completed
   - Integrate results
   - Single validation pass
```

**Never do serial work that could be parallel.** If UI, Logic, and Types are independent, spawn all 3 workers simultaneously.

---

## `.claude/agents/` Reference

This repo includes Claude Code agent prompts as the local source of truth.

### Core Sub-Agents (Built-in via Task tool)
| Agent | Purpose | Usage |
|-------|---------|-------|
| **Explore** | Codebase exploration and context | Use for "understand X" or "find Y" tasks |
| **Plan mode (enhanced)** | Read-only planning, multi-agent coordination | Use for complex multi-step plans |
| **Task tool** | Subagent spawning | Spawn any agent from `.claude/agents/` |

### Slash Commands
| Command | Purpose | When |
|---------|---------|------|
| `/pr-comments` | Fetch GitHub PR comments | Check PR feedback |
| `/review-pr` | PR code review | Before merging |
| `/security-review` | Security analysis (>80% confidence) | Before deployment |

### Creation Assistants
- **agent-creation-architect** — Design custom agents for new domains
- **claudemd-creation** — Generate repo documentation
- **status-line-setup** — Configure status display

### Utilities
- **Conversation/Bash summarization** — Condense output while preserving technical essence
- **Session notes** — Track work and decisions across sessions
- **Claude guide** — Claude Code/SDK/API help

Also includes: System prompt parts, system reminders, builtin tool descriptions.

---

## Parallel Execution Examples

### Example 1: Reading Multiple Files
```
# Instead of:
Read App.tsx
Read types.ts
Read services/geminiService.ts

# Do this:
<parallel>
  Read App.tsx
  Read types.ts
  Read services/geminiService.ts
</parallel>
```

### Example 2: Swarm-Building a Wizard
```
User: "Create a NutritionOptimizer wizard"

You:
[Plan Phase]
- UI: Form with macro inputs, visualization
- Logic: Calculate BMR, TDEE, macros via Grok
- Types: NutritionData, MacroBreakdown, TDEEResult

Spawn workers:
  Task worker-1 {
    task: "Create NutritionOptimizer UI with form and macro chart"
    files: ["components/wizards/NutritionOptimizer.tsx"]
    interface: NutritionWizardProps
  }
  
  Task worker-2 {
    task: "Implement nutrition calculation logic using Grok"
    files: ["services/nutritionService.ts"]
    interface: calculateMacros(data) → Promise<MacroBreakdown>
  }
  
  Task worker-3 {
    task: "Define nutrition types and validation schemas"
    files: ["types.ts"]
    interface: NutritionData, MacroBreakdown, TDEEResult
  }

[Integration Phase]
- Import types into service
- Import service into component
- Register in App.tsx
- Verify localStorage uses aura-nutrition-* keys
```

### Example 3: Investigating Multiple Issues
```
# Task: "Why isn't the BodyArchitect wizard showing data?"

<parallel>
  Read components/wizards/BodyArchitect.tsx
  grep pattern: "aura-body" output_mode: "content"
  Read services/intelligenceHub.ts
  bash: "npm run dev 2>&1 | grep -i error | head -20"
</parallel>

# Analyze all results together, form hypothesis, fix
```

---

## When Asked About Claude Code

Use the **Claude guide agent** or official docs:
- `/help` — in-app help
- Docs: https://code.claude.com/docs/en/overview
- Issues: https://github.com/anthropics/claude-code/issues

---

## Context Window Management

### Status Line Monitoring
Check context usage frequently:
```
Current: 45K tokens / 200K max (22.5%)
Status: ✅ HEALTHY
```

### Hard Reset Protocol
When >75% capacity (150K+ tokens):

1. **Trigger Conversation Summarization**:
   - Preserve: Technical decisions, code references, file paths, types
   - Preserve: Bug fixes, architecture changes, dependencies added
   - Preserve: localStorage keys, API endpoints, wizard IDs
   - Discard: Conversational fluff, repetitive confirmations, outdated plans

2. **Session Notes Update**:
   - Record major changes in session notes
   - Link to files modified
   - Note pending work items

3. **Resume**:
   - Clean context window
   - Full technical history preserved
   - Continue from last checkpoint

---

## Keep This File Lean

- **Project truths + conventions** stay here
- **Long operational prompts** stay in `.claude/agents/`
- **Feature docs** go in `/docs/` unless they change core patterns

---

## 🛠️ Complete Agent & Tool Reference for AOS (Claude Code)

### AGENTS IN .claude/agents/

#### 🎯 Specialized Coding Agents (Domain Experts)

| Agent | Domain | When to Use | Model | Tools |
|-------|--------|-----------|-------|-------|
| wizard-builder | New wizard components | Creating any new wizard from scratch | sonnet | Read, Write, Glob, Grep, Bash |
| tab-builder | Tab/view components | Building new tab views for navigation | sonnet | Read, Write, Glob, Grep, Bash |
| visualization-builder | D3.js charts & graphs | Creating line, bar, scatter, pie charts, heatmaps | sonnet | Read, Write, Glob, Grep, Bash |
| viz-god | Advanced D3 (spirals, force graphs) | Complex visualizations, "Spiral of Insight", force simulations | sonnet | Read, Write, Edit, Glob, Grep, Bash |
| ui-engineer-pro | Frontend UI/UX overhaul | Complete UI redesigns, visual identity, responsive design | sonnet | Read, Write, Glob, Grep, Bash |
| component-refactor | Component reorganization | Moving, splitting, refactoring components without breaking functionality | sonnet | Read, Write, Glob, Grep, Bash |
| hook-builder | Custom React hooks | Creating reusable hooks (especially with localStorage persistence) | sonnet | Read, Write, Glob, Grep, Bash |
| api-endpoint-builder | Express API routes | Creating new backend endpoints and services | sonnet | Read, Write, Glob, Grep, Bash |
| type-fixer | TypeScript errors | Fixing type-check failures, improving type safety | haiku | Read, Write, Grep, Glob, Bash |
| llm-debugger | Grok/Gemini issues | Debugging LLM call chains, API integration problems | sonnet | Read, Write, Glob, Grep, Bash |
| storage-manager | localStorage patterns | Ensuring consistent localStorage key structure (aura-* prefix) | sonnet | Read, Write, Glob, Grep, Bash |
| state-manager | React state architecture | Complex state management, Context API, Zustand patterns | sonnet | Read, Write, Glob, Grep, Bash |
| error-handler | Error handling | Consistent error boundaries, fallback patterns | sonnet | Read, Write, Glob, Grep, Bash |
| performance-profiler | Performance optimization | Bundle size reduction, lazy loading, Core Web Vitals | sonnet | Read, Write, Glob, Grep, Bash |
| accessibility-auditor | WCAG 2.1 AA compliance | A11y validation, keyboard navigation, screen reader testing | sonnet | Read, Write, Glob, Grep, Bash |

#### ⚡ Parallel Execution Workers

| Agent | Purpose | When to Use |
|-------|---------|-----------|
| worker-1 | Parallel execution (UI focus) | Large tasks requiring parallel UI work across multiple files |
| worker-2 | Parallel execution (Logic focus) | Parallel business logic / service implementation |
| worker-3 | Parallel execution (Types focus) | Parallel type definitions / data model work |

**Example Use:**

```
Task: "Build new BodyMetrics wizard"
→ worker-1: Create UI components
→ worker-2: Implement LLM integration logic
→ worker-3: Define types and validation
(All run in parallel, then integrate results)
```

#### 📚 Reference & Documentation Agents (Informational)

| Agent | Purpose |
|-------|---------|
| Explore | Codebase reconnaissance ("understand X") |
| agent-creation-architect | Design custom agents for new domains |
| claudemd-creation | Generate repo documentation |
| status-line-setup | Configure status display |
| claude-guide | Claude Code/SDK/API help |

### AVAILABLE TOOLS IN CLAUDE CODE

#### File Operations

| Tool | Purpose | When to Use | Avoid |
|------|---------|-----------|-------|
| Read | Read file contents | Exploring code, understanding structure | cat, head, tail (bash) |
| Write | Create new files | Creating new components, services, types | echo, heredocs (bash) |
| Edit | Modify existing files | Updating code, fixing bugs, refactoring | sed, awk (bash) |
| TodoWrite | Create todo lists / steps | Planning complex tasks before executing | - |

#### Code Exploration

| Tool | Purpose | When to Use |
|------|---------|-----------|
| Glob | Find files by pattern | Finding all *.tsx, *.test.ts, etc. |
| Grep | Search file contents | Finding where functions/classes are used |
| Bash | Run shell commands | Running npm run type-check, npm run build, git commands |

#### External Research

| Tool | Purpose | When to Use |
|------|---------|-----------|
| WebFetch | Scrape websites | Getting exact API signatures, documentation |
| WebSearch | Search the web | Finding latest D3 patterns, React docs, library features |

#### Information Gathering

| Tool | Purpose |
|------|---------|
| Skill | Access specialized skills/knowledge packages |
| MCPSearch | Search MCP (Model Context Protocol) tools |
| SlashCommand | Execute slash commands |
| NotebookEdit | Edit notebooks |
| TaskList | View/manage task lists |

### DECISION AUTHORITY LEVELS

#### 🟢 GREEN - Just Do It (No permission needed)
- Fix typos, formatting, linting
- Add missing TypeScript types
- Improve error messages
- Refactor for readability (same behavior)
- Add loading/error states
- Improve accessibility
- Fix broken imports/references
- Add comments for complex logic
- Remove dead code

#### 🟡 YELLOW - Inform First (Tell user what you're doing)
- Create new utility functions
- Add new dependencies
- Modify component behavior
- Add new API endpoints
- Update routing
- Add new localStorage keys
- Modify service fallback logic

#### 🔴 RED - Ask First (Requires explicit approval)
- Delete files or features
- Change core architecture
- Modify authentication/authorization
- Alter payment logic
- Remove functionality
- Change LLM provider priority
- Modify Intelligence Hub core
- Break API contracts

### ORCHESTRATION PATTERNS

#### [ATOMIC_DEV] - Single Focus
```
One feature = one ticket = one PR
Don't touch unrelated files
Surgical precision over shotgun refactors
```

#### [PARALLEL_THINK] - Parallel Tool Calls
```
# BAD: Sequential
Read App.tsx → Wait → Read wizards/index.ts → Wait

# GOOD: Parallel
Read App.tsx + wizards/index.ts + types.ts simultaneously
```

#### [SWARM_LOGIC] - Multi-Worker Execution
```
For complex tasks:
1. Plan and get approval
2. Spawn 3 workers simultaneously:
   - worker-1: UI components
   - worker-2: Business logic
   - worker-3: Types
3. Integrate results
4. Single validation pass
```

#### [DELEGATE_ALWAYS] - Use Specialists
```
TypeScript errors? → type-fixer (not you)
D3 visualization? → viz-god (not you)
New wizard? → wizard-builder (not you)
Component refactoring? → component-refactor (not you)
UI redesign? → ui-engineer-pro (not you)
```

### LLM PROVIDERS (Weaponized Toolset)

#### Primary & Fallback Strategy

| Use Case | Primary | Fallback | Helper Function |
|----------|---------|----------|-----------------|
| JSON schema calls | Grok 4.1 Fast | Gemini 2.5 | callGrokThenGeminiJson<T>() |
| Text generation | Grok 4.1 Fast | Gemini 2.5 | generateText() |
| Intelligence Hub synthesis | DeepSeek V3.2 Special | None | getIntelligentGuidance() |
| Practice scripts | Grok 4.1 Fast | None | generatePracticeScript() |
| IFS analysis | Grok 4.1 Fast | None | extractPartInfo() |
| TTS (all wizards) | LMNT WebSocket | None | LMNT Service |

#### Models
- **Grok 4.1 Fast** (OpenRouter) - Primary for 35+ features
- **Gemini 2.5 Flash** - Fallback for text-based features
- **DeepSeek V3.2 Special** (OpenRouter) - Intelligence Hub synthesis
- **LMNT** - Text-to-speech for voice modes

### KEY SERVICES & PATTERNS

#### Storage Pattern
```typescript
// All persistence uses localStorage with aura- prefix
const [value, setValue] = useLocalStorage<MyType>('aura-key', defaultValue);
localStorage.setItem('aura-sessions', JSON.stringify(sessions));
```

#### Component Loading Pattern
```typescript
// Lazy load components >50KB
const NewWizard = React.lazy(() => import('./components/wizards/NewWizard'));
```

#### Error Handling Pattern
```tsx
<ErrorBoundary fallback={<WizardErrorFallback />}>
  <MyWizard />
</ErrorBoundary>
```

#### LLM Call Pattern
```typescript
// For JSON responses
const result = await callGrokThenGeminiJson<ResponseType>(
  'WizardName',
  prompt,
  'gemini-2.5-flash',
  responseSchema
);

// For text responses
const text = await generateText(prompt);
```

### QUICK REFERENCE: WHICH AGENT FOR WHAT?

| Task | Agent | Time |
|------|-------|------|
| Create new wizard | wizard-builder | Medium |
| Create new tab | tab-builder | Medium |
| Fix TypeScript errors | type-fixer | Quick |
| Redesign UI | ui-engineer-pro | Large |
| Create D3 chart | visualization-builder | Medium |
| Build advanced D3 viz | viz-god | Large |
| Refactor component | component-refactor | Medium |
| Create API endpoint | api-endpoint-builder | Medium |
| Fix Grok/Gemini issues | llm-debugger | Medium |
| Check accessibility | accessibility-auditor | Quick |
| Optimize performance | performance-profiler | Medium |
| Complex multi-file task | worker-1, worker-2, worker-3 | Large |

### PROTECTED FILES (Always ask before modifying)
- `/api/server.ts` (main server)
- `/services/intelligenceHub.ts` (core AI)
- `/lib/auth.ts` (authentication)
- `vercel.json` (deployment config)
- `package.json` (dependencies)
- `tsconfig.json` (TypeScript config)
- `vite.config.ts` (build config)

### USEFUL COMMANDS
```bash
npm run dev                # Frontend dev server (:3000)
npm run dev:api            # Backend dev server (:3001)
npm run type-check         # TypeScript validation
npm run build              # Production build
npm run preview            # Preview production build
```

**This is your complete toolkit for developing in AOS! Bookmark this reference and use it to pick the right agent/tool for every task. 🚀**

---

*Last updated: December 2025 - v3.0 SWARM EDITION*  
*Status: localStorage-only, auth disabled, LLM features functional, Multi-agent orchestration enabled*  
*Aura ILP Neural Nexus: Lethal Efficiency Through Delegation*
