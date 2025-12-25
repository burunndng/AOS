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
