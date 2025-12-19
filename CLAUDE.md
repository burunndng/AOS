# CLAUDE.md

Repo guidance for Claude Code (ccVersion 2.0.68).  
Adds **Aura ILP project context** and references the repo's Claude configuration under `.claude/agents/`.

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
| Intelligence Hub | GPT-OSS-120 | `getIntelligentGuidance()` |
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

## `.claude/agents/` Reference

This repo includes Claude Code agent prompts as the local source of truth.

### Sub-Agents (via Task tool)
| Agent | Purpose |
|-------|---------|
| **Explore** | Codebase exploration and context |
| **Plan mode (enhanced)** | Read-only planning, multi-agent coordination |
| **Task tool** | Subagent spawning |

### Slash Commands
| Command | Purpose |
|---------|---------|
| `/pr-comments` | Fetch GitHub PR comments |
| `/review-pr` | PR code review |
| `/security-review` | Security analysis (>80% confidence) |

### Creation Assistants
- **Agent creation architect** — design custom agents
- **CLAUDE.md creation** — generate repo documentation
- **Status line setup** — configure status display

### Aura ILP Specialists
| Agent | Purpose |
|-------|---------|
| **wizard-builder** | Create new wizard components |
| **tab-builder** | Create new tab components |
| **modal-builder** | Create modal dialogs |
| **visualization-builder** | D3.js charts and graphs |
| **api-endpoint-builder** | Express API endpoints |
| **hook-builder** | Custom React hooks |
| **llm-debugger** | Debug Grok/Gemini LLM issues |
| **type-fixer** | Fix TypeScript errors |
| **component-refactor** | Refactor React components |
| **storage-manager** | localStorage patterns |
| **state-manager** | React state architecture |
| **error-handler** | Error handling patterns |
| **test-generator** | Vitest/RTL tests |
| **accessibility-auditor** | WCAG 2.1 AA compliance |
| **performance-profiler** | Performance optimization |
| **ui-engineer-pro** | Modern frontend mastery |

### Utilities
- **Conversation/Bash summarization** — condense output
- **Session notes** — track work and decisions
- **Claude guide** — Claude Code/SDK/API help

Also includes: System prompt parts, system reminders, builtin tool descriptions.

---

## When Asked About Claude Code

Use the **Claude guide agent** or official docs:
- `/help` — in-app help
- Docs: https://code.claude.com/docs/en/overview
- Issues: https://github.com/anthropics/claude-code/issues

---

## Keep This File Lean

- **Project truths + conventions** stay here
- **Long operational prompts** stay in `.claude/agents/`
- **Feature docs** go in `/docs/` unless they change core patterns

---

*Last updated: December 2025*  
*Status: localStorage-only, auth disabled, LLM features functional*
