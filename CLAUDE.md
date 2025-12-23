<thinking>
Let me evaluate the CLAUDE.md I just created and compare it against best practices for Claude Code configuration files.

## What a CLAUDE.md should contain:

1. **Project context** - What the project is, tech stack, current state
2. **Commands** - How to build, test, run
3. **Code style/conventions** - Formatting, naming, patterns to follow
4. **Architecture overview** - Key files, directory structure
5. **Constraints/rules** - What NOT to do, protected files, safety rails
6. **Task guidance** - How to approach common tasks
7. **Environment setup** - Required variables, dependencies

## Evaluating my current version:

### Strengths:
- Good quick reference section with commands
- Clear tech stack overview
- Protected files listed
- Decision authority levels defined
- Common tasks section

### Weaknesses:

1. **Too long and verbose** - CLAUDE.md should be scannable, not a novel. The handbook exists for deep details.

2. **Redundancy with handbook** - I'm duplicating content that's already in AOS_HANDBOOK.md. CLAUDE.md should be the quick reference, not a second handbook.

3. **Missing critical operational rules** - Things like:
   - Don't use bash for file operations (use Read/Write/Edit tools)
   - Parallel tool calls preference
   - How to handle context window limits
   - Git workflow expectations

4. **Agent section is weak** - Just a list. Doesn't explain the "delegate or die" philosophy effectively or how to actually invoke agents.

5. **No memory/context management guidance** - How to handle long sessions, when to summarize, etc.

6. **Code examples are minimal** - Should show more patterns inline

7. **Missing the "personality" directive** - The original had style guidelines (concise, no emojis, professional objectivity)

8. **Tool usage not specified** - Should explicitly say which tools to use for what

9. **Testing guidance missing** - How to validate changes

10. **Error handling philosophy not stated** - When to fix vs when to ask

## Refinement Plan:

1. **Make it scannable** - Use more tables, fewer paragraphs
2. **Focus on rules** - What MUST/MUST NOT be done
3. **Reference the handbook** - Don't duplicate, point to it
4. **Add tool usage rules** - Explicit guidance on Read/Write/Edit vs bash
5. **Add output style rules** - Concise, professional, no fluff
6. **Add context management** - What to do in long sessions
7. **Strengthen the delegation philosophy** - Make it clear this is a swarm lead role
8. **Add validation checklist** - How to verify work before completing

Let me create a better, more focused version.
</thinking>

# CLAUDE.md

> Configuration for Claude Code working on AOS (Aura Integrated Liminality Platform)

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
| Components > 50KB are lazy loaded | `React.lazy()` + manual chunks |

### Output Style

- **Concise** - No filler words or excessive explanation
- **Professional** - Technical accuracy over politeness
- **Markdown** - Use tables and code blocks
- **No emojis** - Unless specifically requested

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
