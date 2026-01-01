# CLAUDE.md

> Configuration for extended_thinking Claude Code working on AOS (Aura OS Integral Life Practice Platform)

## 30-Second Onboarding

1. **Setup**: `npm install && cp .env.example .env` (add API keys to `.env`)
2. **Run**: `npm run dev` + `npm run dev:api` in separate terminals
3. **Understand**: Read "Core Rules" + "Decision Authority" below
4. **Find your task**: Check `.claude/agents/` for specialized agents
5. **Before commit**: Run `npm run type-check` + PRE_COMMIT_CHECKLIST.md

---

## Project Metadata

| Aspect | Details |
|--------|---------|
| **Framework** | React 19.x + TypeScript 5.6.x + Vite 6.x |
| **Persistence** | localStorage only (no database) |
| **AI** | Grok (primary) + Gemini 2.5 (fallback) |
| **Wizards** | 27 specialized practice tools |
| **Tabs** | 17 navigation sections |
| **Agents** | 82 specialized Claude agents in `.claude/agents/` |
| **Last Updated** | 2026-01-01 (ANTML/Extended Thinking instructions added) |
| **Status** | Production-ready with auto-save infrastructure |

---

## Project Summary

React 19 + TypeScript + Vite personal development platform. Uses localStorage for all persistence, Grok/Gemini for AI features. No active database or auth.

```bash
npm run dev          # Frontend (port 3000)
npm run dev:api      # Backend (port 3001)
npm run type-check   # TypeScript validation
npm run build        # Production build
npm run test         # Run tests
```

**Environment** (create `.env` from `.env.example`):
- `VITE_OPENROUTER_API_KEY` - Required (Grok)
- `VITE_GEMINI_API_KEY` - Required (fallback)
- `VITE_LMNT_API_KEY` - Optional (TTS)

---

## Core Rules

### Tool Usage

| Do | Don't |
|----|-------|
| `Read` tool for reading files | `cat`, `head`, `tail` in bash |
| `Write` tool for new files | `echo`, heredocs in bash |
| `Edit` tool for modifications | `sed`, `awk` in bash |
| `Glob`/`Grep` for searching | Manual path guessing |

### Code Conventions

| Rule | Example |
|------|---------|
| localStorage keys use `aura-` prefix | `aura-sessions`, `aura-preferences` |
| Types go in `types.ts` | Single source of truth |
| LLM calls use `callGrokThenGeminiJson<T>()` | Always with Zod schema |
| Components > 50KB MUST be lazy loaded | `React.lazy()` + `vite.config.ts` manual chunks |
| localStorage quota errors MUST be handled | Catch `QuotaExceededError` gracefully |

### Output Style

- **Concise** - No filler words or excessive explanation
- **Professional** - Technical accuracy over politeness
- **Markdown** - Use tables and code blocks
- **No emojis** - Unless specifically requested

### Extended Thinking & ANTML

**Claude Models**: Opus 4.5, Sonnet 4.5, Haiku 4, Claude 3.5, Claude 3

| Feature | Usage |
|---------|-------|
| **Extended Thinking** | Enable with `<thinking>` blocks for complex reasoning |
| **Token Budget** | Configurable thinking token budget (use generously for complex tasks) |
| **Streaming** | Thinking streams before final response (user sees your reasoning) |
| **Visibility** | All thinking content shown in dedicated blocks |

**ANTML Tags** (Anthropic Markup Language):

| Tag | Purpose | Example Use Case |
|-----|---------|------------------|
| `<function_calls>` | Container for tool invocations | Wraps all `<invoke>` blocks |
| `<invoke>` | Individual function call | Each tool use |
| `<parameter>` | Function parameter | Tool arguments |
| `<thinking>` | Extended reasoning | Complex problem-solving |
| `<result>` | Function result container | Returned from tools |
| `<error>` | Error message | Tool failures |

**Prompt Structure Tags**:

| Tag | Purpose |
|-----|---------|
| `<instructions>` | Task instructions |
| `<context>` | Background information |
| `<document>` | Document content |
| `<example>` | Few-shot examples |
| `<output>` | Expected output format |

**Key Points**:
- ANTML tags are XML-like but NOT special tokens - Claude was trained on XML in natural text
- No "special sauce" tags - Claude is purposefully malleable to various markup styles
- Use `<antml:extended_thinking>` liberally for tasks to show your reasoning process (visibility and streaming enabled)
- Legacy conversation format uses `Human:` and `Assistant:` prefixes (newer API uses structured messages)

---

## Decision Authority

| 🟢 Just Do | 🟡 Inform First | 🔴 Ask First |
|------------|-----------------|--------------|
| Fix types, null-safety | New utilities/dependencies | Delete features |
| Error handling improvements | Behavior changes | Architecture changes |
| Dead code removal | New localStorage keys | Protected file edits |
| Refactors (same behavior) | New API endpoints | Breaking API contracts |

### Protected Files

Require approval: `App.tsx`, `types.ts`, `constants.ts`, `services/intelligenceHub.ts`, `services/geminiService.ts`, `lib/storageManager.ts`, `package.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`

---

## Key Locations

```
App.tsx                         # Entry, routing, lazy loading
types.ts                        # All TypeScript interfaces
services/intelligenceHub.ts     # AI orchestration (27KB)
services/geminiService.ts       # LLM service (93KB)
lib/storageManager.ts           # localStorage abstraction
components/wizards/             # 27 practice wizards
components/tabs/                # 17 navigation tabs
components/visualizations/      # D3/Three.js
.claude/agents/                 # 80+ specialized agent prompts
```

---

## Agent Delegation

**You are a Swarm Lead.** Delegate to specialists in `.claude/agents/`:

| Task | Delegate To |
|------|-------------|
| New wizard | `wizard-builder` |
| New tab | `tab-builder` |
| TypeScript errors | `type-fixer` |
| D3 visualization | `visualization-builder` or `viz-god` |
| LLM debugging | `llm-debugger` |
| Refactoring | `component-refactor` |
| API endpoints | `api-endpoint-builder` |

For complex multi-concern tasks, spawn parallel workers:
- `worker-1` (UI) + `worker-2` (Logic) + `worker-3` (Types)

---

## Error Recovery Procedures

When things break, follow these steps:

### TypeScript Compilation Errors (`npm run type-check` fails)

```bash
# 1. Identify the error
npm run type-check 2>&1 | head -20

# 2. Common issues:
# - Return type mismatch: See LESSONS_LEARNED.md section on custom hooks
# - Missing field in interface: Check types.ts for updated BaseSession
# - any type used: Use generics instead (WizardStepConfig<T>)

# 3. Reference:
# - PRE_COMMIT_CHECKLIST.md for type safety
# - LESSONS_LEARNED.md for prevention patterns
```

### localStorage Quota Exceeded

```typescript
// ALWAYS wrap localStorage writes in try-catch
try {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
} catch (e) {
  if (e.name === 'QuotaExceededError') {
    // User's localStorage is full - graceful fallback
    console.warn('Storage quota exceeded. Data not persisted.');
    // Offer user: clear old sessions, disable auto-save, etc.
    return false;
  }
  throw e; // Re-throw unexpected errors
}
```

### LLM Call Failures (Grok/Gemini timeout)

```typescript
// callGrokThenGeminiJson already has retry logic
// If it still fails:
// 1. Check .env: VITE_OPENROUTER_API_KEY and VITE_GEMINI_API_KEY set?
// 2. Check network: API endpoints reachable?
// 3. Check quota: Have you exceeded rate limits?
// 4. Fall back: Return cached/default response

const fallback = { data: defaultValue, cached: true };
try {
  return await callGrokThenGeminiJson<T>(wizard, prompt, schema);
} catch (e) {
  console.error('LLM call failed, using fallback', e);
  return fallback;
}
```

### Component Render Errors

```typescript
// Use error boundaries for wizard components
<ErrorBoundary fallback={<WizardError />}>
  <YourWizardComponent />
</ErrorBoundary>

// Log the error for debugging
componentDidCatch(error, errorInfo) {
  console.error('[YourWizard] Error:', error);
  console.error('[YourWizard] Stack:', errorInfo.componentStack);
}
```

### Build/Deployment Failures

```bash
# Before pushing:
npm run type-check    # Catch TypeScript errors
npm run lint          # Catch style errors
npm run build         # Catch bundling errors
npm test              # Catch logic errors

# If build fails:
# 1. Check bundle size: vite-plugin-visualizer
# 2. Check imports: Tree-shaking working?
# 3. Check lazy loading: Components > 50KB lazy loaded?
```

---

## Patterns

### LLM Integration
```typescript
const result = await callGrokThenGeminiJson<ResponseType>(
  'WizardName',
  prompt,
  'gemini-2.5-flash',
  zodSchema  // Always validate
);
```

### localStorage
```typescript
// Always use aura- prefix
const STORAGE_KEY = 'aura-my-feature';

// Read with error handling
const raw = localStorage.getItem(STORAGE_KEY);
const data = raw ? JSON.parse(raw) : defaultValue;

// Write with debounce for frequent updates
useEffect(() => {
  const timeout = setTimeout(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, 500);
  return () => clearTimeout(timeout);
}, [state]);
```

---

## Anti-Patterns (Never Do This)

| Pattern | Why Bad | Instead |
|---------|---------|---------|
| `any` types | Defeats TypeScript type safety | Use `unknown` + type guard, or generics |
| `as` assertions for data | Bypasses validation, causes runtime errors | Validate first, then assert safely |
| Direct `localStorage` calls | No error handling for quota exceeded | Use `lib/storageManager.ts` wrapper |
| Raw `fetch` for LLM | No retry logic, no schema validation | Use `callGrokThenGeminiJson<T>(schema)` |
| `setTimeout` for polling | Memory leaks, can't cancel | Use `useEffect` with proper cleanup |
| Both named + default exports | Inconsistent import styles | Pick one style per module |
| Inline event handlers | New function on every render | Use `useCallback` or extract method |
| Mutation of state directly | React won't detect changes | Always use setter functions |
| Nested ternaries in JSX | Hard to read, unmaintainable | Extract into variables or components |
| Comments explaining bad code | The code should explain itself | Refactor the code instead |
| localStorage without `aura-` prefix | Conflicts with other apps | ALWAYS use `aura-` prefix |
| LLM call without schema | Data structure unpredictable | Use Zod schema for validation |
| Synchronous setState loops | Can cause infinite renders | Use dependency arrays correctly |
| Hardcoded API URLs | Breaks on env changes | Use `.env` variables |
| No error boundaries around wizards | App crashes on wizard error | Wrap in `<ErrorBoundary>` |

---

## Validation Checklist

Before completing any task:

- [ ] `npm run type-check` passes
- [ ] New localStorage keys use `aura-` prefix
- [ ] LLM calls use `callGrokThenGeminiJson<T>()` with schema
- [ ] Components > 50KB are lazy loaded
- [ ] No hardcoded secrets or API keys
- [ ] Protected files unchanged (or approved)

---

## Constraints

| Feature | Status |
|---------|--------|
| Database | Prisma schemas exist, **NOT connected** |
| Authentication | Routes exist, **NOT functional** |
| Persistence | **localStorage only** |

---

## Documentation

| Document | Purpose |
|----------|---------|
| `STATUS.md` | **Change log** - Track all modifications |
| `LESSONS_LEARNED.md` | **Why mistakes happened + prevention** - Reference for future sessions |
| `PRE_COMMIT_CHECKLIST.md` | **5-minute verification** - Quick checks before committing |
| `WIZARD_IMPROVEMENTS.md` | Wizard refactoring strategy and infrastructure |
| `AOS_HANDBOOK.md` | Complete operational details |
| `ARCHITECTURE_ANALYSIS.md` | Architecture deep-dive |
| `DESIGN_SYSTEM.md` | Design tokens and patterns |
| `.claude/agents/*.md` | Specialized agent prompts |

---

## Don't

- Modify unread code
- Create localStorage keys without `aura-` prefix
- Guess file paths—verify with `Glob` first
- Add error handling for impossible scenarios
- Over-engineer one-time operations
- Leave commented-out code
- Commit secrets or API keys

---

## Diagnostic Best Practices

When debugging errors (especially minified stack traces), follow this process:

### The Risky Approach (What I Did)
1. See error → pattern match to similar recent fixes
2. Assume root cause based on code inspection alone
3. Implement fix without testing
4. Hope it works

**Risk**: Lucky guesses work, but you don't learn why, and the next similar-looking error will mislead you.

### The Rigorous Approach
1. **Verify assumptions** - Don't assume undefined without proof
2. **Check git history** - What changed recently? When did this break?
3. **Test before committing** - Run the app, confirm the fix works
4. **Document uncertainty** - If you're not 100% sure, say so
5. **Learn from success** - Understand WHY it worked, not just THAT it worked

### Real Example: Wizard Crash (2025-12-31)

**Situation**: All wizards crash with `TypeError: s is not a function` (minified, unhelpful)

**What I did right**:
- Explored codebase systematically
- Found `getActiveInsightContext` was called but not passed
- Implemented safe fallback pattern

**What I should have done**:
- Checked when `getActiveInsightContext` prop was added (was it always required?)
- Confirmed the assumption by running the app first
- Tested the fix before pushing
- Acknowledged my uncertainty in commit message

**Outcome**: Fix worked, but only by luck. Better to be methodical.

### Key Rules
- **Don't assume** - Verify with code execution or git history
- **Test first** - Especially for required props or breaking API changes
- **Document why** - Not just what you changed
- **Accept luck gracefully** - When a guess works, trace WHY it worked for next time

---

## See Also

- [**STATUS.md**](STATUS.md) — Change log of all modifications today
- [**LESSONS_LEARNED.md**](LESSONS_LEARNED.md) — Why mistakes happened + prevention
- [**PRE_COMMIT_CHECKLIST.md**](PRE_COMMIT_CHECKLIST.md) — 5-minute verification before commit
- [**WIZARD_IMPROVEMENTS.md**](WIZARD_IMPROVEMENTS.md) — Refactoring strategy + infrastructure
- [**AOS_HANDBOOK.md**](AOS_HANDBOOK.md) — Complete operational details
- [**ARCHITECTURE_ANALYSIS.md**](ARCHITECTURE_ANALYSIS.md) — Architecture deep-dive
- [**DESIGN_SYSTEM.md**](DESIGN_SYSTEM.md) — Design tokens and UI patterns
- [**.claude/agents/**](.claude/agents/) — 82 specialized agent prompts
