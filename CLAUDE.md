```markdown
# CLAUDE.md — AOS

> **🎯 TASK TRACKING: Use `beads` for all task management** (`.beads/` directory exists)
> - `bd create --title="..." --type=feature --priority=2` to start work
> - `bd close <id>` when complete
> - `bd sync` at end of session
>
> Delegate specialized tasks to agents in `.claude/agents/`. Update `STATUS.md` after every session.


## Commands
```bash
npm install && cp .env.example .env   # Setup (keys: Supabase dashboard + OpenRouter)
npm run dev                            # Dev server (port 3000)
npm run type-check && npm run build   # MUST pass before commit
```

---

## Workflow

1. **Before starting:** Check `STATUS.md` for recent changes
2. **After changes:** Update `STATUS.md` with what you modified
3. **Before commit:** Run `npm run type-check && npm run build`
4. **After commit:** Push to GitHub (`git push origin [branch]`)

⚠️ **Docs may be stale** — When in doubt, trust the code over documentation. Verify by reading actual source files.

---

## Architecture

**Pure frontend** — React 19 + TypeScript + Vite → Supabase PostgreSQL (RLS) + OpenRouter AI (client-side)

- No backend — all `/api` code deleted
- AI Coach data: localStorage-only (privacy requirement)
- Offline fallback: localStorage caching

---

## Rules

**Tools:** Use `Read`/`Write`/`Edit`/`Glob`/`Grep` — never bash (`cat`, `sed`, `awk`)

**Code:**
- Database: `supabase` from `services/supabaseClient.ts` (never Prisma)
- No DB calls from components — use service layer
- localStorage keys: `aura-*` prefix
- Types: all in `types.ts`
- Lazy load components > 50KB
- Text inputs in isolated sub-components (prevents INP lag)
- Heavy computation (O(n²)): use Web Workers

**UI ("Alchemical Void"):** Stone backgrounds (`bg-stone-950`), amber/rose/emerald accents, serif headings, geometric icons

---

## Decision Authority

| 🟢 Do It | 🟡 Inform | 🔴 Ask |
|----------|-----------|--------|
| Types, null-safety, dead code, refactors | New deps, behavior changes | Delete features, architecture changes |

**Protected (ask first):** `App.tsx`, `types.ts`, `constants.ts`, `package.json`, `*config.*`, `services/intelligenceHub.ts`, `services/aiService.ts`, `lib/storageManager.ts`

---

## Key Files
```
types.ts                         # All interfaces (source of truth)
services/supabaseClient.ts       # DB client + auth
services/intelligenceHub.ts      # AI orchestration
lib/storageManager.ts            # localStorage abstraction
components/wizards/              # 27 wizards
components/tabs/                 # 17 tabs
.claude/agents/                  # 84 specialized agents
```

---

## Delegation

| Task | Agent |
|------|-------|
| UI/UX | `ui-engineer-pro-modern-frontend-mastery-agent` |
| D3/Viz | `viz-god` |
| LLM debug | `llm-debugger` |
| Psychology | `psychology-therapy-devsmi` |
| Philosophy/Ethics | `SHANNON` |

**Icons:** Spawn `.claude/subagents/icon-generator.md` via `Task` tool

---

## Docs

| Doc | Use For |
|-----|---------|
| `STATUS.md` | Today's changes (update after every session) |
| `DESIGN_SYSTEM.md` | Typography, colors, spacing |
| `LESSONS_LEARNED.md` | Past mistakes + prevention |
| `PRE_COMMIT_CHECKLIST.md` | 5-min pre-commit verification |
| `AOS_HANDBOOK.md` | Full operational details |
```

---
