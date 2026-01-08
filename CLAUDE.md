# CLAUDE.md

> Configuration for extended_thinking Claude Code working on AOS (Aura OS Integral Life Practice Platform)

## 30-Second Onboarding

1. **Setup**:  `npm install && cp .env.example .env` (add API keys to `.env`)
2. **Run**: `npm run dev` (Frontend only). **Do NOT run `dev:api`** (Backend is deprecated/stubbed).
3. **Understand**: Read "Core Rules" + "Decision Authority" below.
4. **Find your task**: Check `.claude/agents/` for specialized agents.
5. **Before commit**: Run `npm run type-check` + `PRE_COMMIT_CHECKLIST.md`.

---

## Project Metadata

| Aspect | Details |
|--------|---------|
| **Framework** | React 19.x + TypeScript 5.6.x + Vite 6.x |
| **Persistence** | **Supabase PostgreSQL** (primary) + localStorage (fallback/caching) |
| **Database** | Supabase PostgreSQL with Row-Level Security (RLS) |
| **AI** | **Client-Side Only** via OpenRouter (Grok) + Gemini 2.5 (fallback) |
| **Wizards** | 27 specialized practice tools |
| **Tabs** | 17 navigation sections |
| **Agents** | 83 specialized Claude agents in `.claude/agents/` |
| **Last Updated** | 2026-01-08 (Supabase Integration) |
| **Status** | Production-ready (Vercel + Supabase) |

---

## Project Summary

React 19 + TypeScript + Vite personal development platform integrated with **Supabase PostgreSQL** for robust data persistence.

**Architecture (Jan 2026):**
- **Database**: Supabase PostgreSQL (primary persistence) with Row-Level Security
- **Client SDK**: `@supabase/supabase-js` for database queries and real-time subscriptions
- **Service**: `services/supabaseClient.ts` provides clean API for database operations
- **Fallback**: localStorage for offline caching and local-first features
- **Backend API**: Deprecated - All data operations flow through Supabase client SDK
- **AI**: Client-side via OpenRouter (Grok 4.1 Fast) + Gemini 2.5 fallback

```bash
npm run dev          # Frontend (port 3000)
# npm run dev:api    # DEPRECATED: Do not use
npm run type-check   # TypeScript validation
npm run build        # Production build
npm run test         # Run tests
```

**Environment** (create `.env` from `.env.example`):
- `VITE_SUPABASE_URL` - Required (Supabase project URL)
- `VITE_SUPABASE_ANON_KEY` - Required (Supabase anonymous key)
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
| **Persistence Layer** | Use Supabase (primary) with `services/supabaseClient.ts` |
| **Fallback Caching** | Use `localStorage` for offline mode and optimization |
| **Database Imports** | Import `supabase` from `services/supabaseClient`, NEVER `prisma` |
| **AI is Client-Side** | AI logic lives in `services/`, not `api/` |
| **localStorage keys use `aura-`** | `aura-sessions`, `aura-preferences`, `aura-offline-cache` |
| Types go in `types.ts` | Single source of truth |
| LLM calls use `callGrokThenGeminiJson<T>()` | Always with Zod schema |
| Components > 50KB MUST be lazy loaded | `React.lazy()` + `vite.config.ts` manual chunks |

### UI & Aesthetic Standards ("Alchemical Void")

For "Deep Work" features (Journey, Shadow, Intelligence):
- **Theme:** Stone/Neutral backgrounds (`bg-stone-950`), Amber/Rose/Emerald accents.
- **Layout:** "Chapter Reader" split-view preferred over "Card Grids" for content-heavy sections.
- **Typography:** Editorial, serif headings (`font-display`), relaxed spacing.
- **Icons:** Geometric primitives (Triangle, Octagon) preferred over generic UI icons.

### Extended Thinking & ANTML

**Claude Models**:  Opus 4.5, Sonnet 4.5, Haiku 4, Claude 3.5, Claude 3

| Feature | Usage |
|---------|-------|
| **Extended Thinking** | Enable with `<thinking>` blocks for complex reasoning |
| **Token Budget** | Configurable thinking token budget (use generously for complex tasks) |
| **Streaming** | Thinking streams before final response (user sees your reasoning) |
| **Visibility** | All thinking content shown in dedicated blocks |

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

## Extended Thinking: Planning & Parallelization

[... Standard Planning Templates Preserved ...]

---

## Key Locations

```
App.tsx                         # Entry, routing, lazy loading
types.ts                        # All TypeScript interfaces
services/supabaseClient.ts      # Supabase database client & auth helpers
services/intelligenceHub.ts     # AI orchestration (Client-Side)
services/geminiService.ts       # LLM service (Client-Side)
lib/storageManager.ts           # localStorage abstraction (fallback/caching)
components/wizards/             # 27 practice wizards
components/tabs/                # 17 navigation tabs
components/shared/WizardFrame.tsx           # Reusable wizard UI framework (with headerSlot/leftFooterSlot)
components/shared/VirtualizedInsightList.tsx # CSS-based virtualization for lists
components/visualizations/      # D3/Three.js
.claude/agents/                 # 83 specialized agent prompts
```

---

## Agent Delegation

**You are a Swarm Lead.** Delegate to specialists in `.claude/agents/`:

| Task | Delegate To |
|------|-------------|
| **UI/UX Overhaul** | `ui-engineer-pro-modern-frontend-mastery-agent` |
| **Clinical Audit** | `psychology-therapy-devsmi` |
| **D3 Viz** | `viz-god` |
| **LLM Debugging** | `llm-debugger` |
| **New Features** | `feature-brainstormer` |

---

## See Also

- [**DESIGN_SYSTEM.md**](DESIGN_SYSTEM.md) — ✨ **NEW**: Complete design system reference with typography, color, spacing, accessibility guidelines
- [**STATUS.md**](STATUS.md) — Change log of all modifications today (including design system refactoring)
- [**DESIGN_CHANGES_SUMMARY.md**](DESIGN_CHANGES_SUMMARY.md) — ✨ **NEW**: Detailed design system implementation changelog
- [**LESSONS_LEARNED.md**](docs/LESSONS_LEARNED.md) — Why mistakes happened + prevention
- [**PRE_COMMIT_CHECKLIST.md**](PRE_COMMIT_CHECKLIST.md) — 5-minute verification before commit
- [**AOS_HANDBOOK.md**](AOS_HANDBOOK.md) — Complete operational details
- [**.claude/agents/**](.claude/agents/) — 83 specialized agent prompts