# CLAUDE.md

> Configuration for extended_thinking Claude Code working on AOS (Aura OS Integral Life Practice Platform)

## 30-Second Onboarding

1. **Setup**: `npm install && cp .env.example .env`
   - Get Supabase keys from Vercel Environment Variables (or Supabase dashboard)
   - Get OpenRouter API key from https://openrouter.ai/keys
   - Fill `.env` with actual values (never commit `.env` files)
2. **Run**: `npm run dev` (Pure Frontend architecture, port 3000).
3. **Understand**: Read "Core Rules" + "Decision Authority" + "Database: Supabase PostgreSQL" sections.
4. **Find your task**: Check `.claude/agents/` for specialized agents.
5. **Before commit**: Run `npm run type-check` + verify `npm run build` succeeds.

---

## Project Metadata

| Aspect | Details |
|--------|---------|
| **Framework** | React 19.x + TypeScript 5.6.x + Vite 6.x |
| **Persistence** | **Supabase PostgreSQL** (primary) + localStorage (fallback/caching) |
| **Database** | Supabase PostgreSQL with Row-Level Security (RLS) |
| **Authentication** | **Supabase Auth** (optional, progressive - browse anonymously, sync when authenticated) |
| **AI** | **Client-Side Only** via OpenRouter (Grok 4.1 Fast primary, Qwen 3 30B fallback) |
| **Wizards** | 27 specialized practice tools |
| **Tabs** | 17 navigation sections |
| **Agents** | 84 specialized Claude agents in `.claude/agents/` |
| **Last Updated** | 2026-01-10 (Supabase Authentication) |
| **Status** | Production-ready (Vercel + Supabase) |

---

## Project Summary

React 19 + TypeScript + Vite personal development platform. **Pure client-side architecture** with direct Supabase PostgreSQL integration.

**Architecture:**
- **Database**: Supabase PostgreSQL (primary persistence).
- **Client SDK**: `@supabase/supabase-js` used directly in frontend services.
- **AI**: Client-side orchestration via OpenRouter (Grok 4.1 Fast primary, Qwen/DeepSeek fallbacks).
- **Backend**: **None**. All legacy `/api` code has been deleted.
- **Fallback**: localStorage for offline caching.

```bash
npm run dev          # Frontend (port 3000)
npm run type-check   # TypeScript validation (Build MUST be clean)
npm run build        # Production build
npm run test         # Run tests
```

**Environment** (create `.env` from `.env.example`):
- `VITE_SUPABASE_URL` - Required (Supabase PostgreSQL project URL)
- `VITE_SUPABASE_ANON_KEY` - Required (Supabase anonymous key)
- `VITE_OPENROUTER_API_KEY` - Required (Grok 4.1 Fast + Qwen 3 30B via OpenRouter)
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
| LLM calls use OpenRouter | Grok 4.1 Fast (primary) + Qwen 3 30B (fallback) |
| Components > 50KB MUST be lazy loaded | `React.lazy()` + `vite.config.ts` manual chunks |

### Database: Supabase PostgreSQL

**Architecture:**
- **Primary Storage**: Supabase PostgreSQL (all persistent data)
- **Client SDK**: `@supabase/supabase-js` imported as `supabase` from `services/supabaseClient.ts`
- **Authentication**: Supabase Auth with **optional, progressive** auth model (app works without signing in)
- **AI Coach Exception**: All AI Coach data (conversations, analytics, unlocks) is **Local-Only** (`localStorage`) as per user request to ensure maximum privacy and stop unnecessary remote overhead.
- **Service Layer**: `services/guidanceDatabaseService.ts` handles intelligent guidance caching, `services/authService.ts` handles authentication, `services/migrationService.ts` handles data migration
- **Caching Strategy**: 24-hour TTL on `intelligent_guidance` table + context hash for deduplication
- **Row-Level Security (RLS)**: Enabled on all tables (user-scoped access via Supabase auth)
- **Offline Fallback**: localStorage caches critical data when Supabase is unreachable

**Key Tables:**
- `user_profiles` - User authentication profiles (id from auth.users, email, display_name, avatar_url, preferences JSONB)
- `integrated_insights` - User wizard session outputs + detected patterns (has `auth_user_id` for authenticated users)
- `intelligent_guidance` - Cached AI guidance (24h TTL, keyed by context hash, has `auth_user_id`)
- Note: All tables have both `user_id TEXT` (legacy/anonymous) and `auth_user_id UUID` (authenticated) for backward compatibility

**Important**:
- ✅ Use `supabase` client directly in services
- ❌ Do NOT use Prisma (removed entirely)
- ❌ Do NOT make DB calls from components (use service layer)

### Performance Standards

- **Input Components**: State for text inputs MUST be isolated into sub-components (e.g., `ChatInput`) to prevent full-parent re-renders on every keystroke (fixes INP lag).
- **Heavy UI**: Use `React.memo` for complex SVG structures or long lists to stabilize frame rates.
- **Background Tasks**: All O(n²) analysis MUST run in Web Workers.

### Environment Setup & Secrets

**Local Development (.env file)**:
1. Copy `.env.example` to `.env.local` (git-ignored, won't be committed)
2. Fill in required variables:
   ```
   VITE_SUPABASE_URL=https://[PROJECT_ID].supabase.co
   VITE_SUPABASE_ANON_KEY=[from Supabase dashboard]
   VITE_OPENROUTER_API_KEY=sk-or-v1-[your-actual-key]
   ```
3. Optional: `VITE_LMNT_API_KEY` for text-to-speech

**Vercel Production**:
1. Go to: `vercel.com/[TEAM]/[PROJECT]/settings/environment-variables`
2. Add the same variables for production environment:
   - `VITE_SUPABASE_URL` (from Supabase Project Settings → API)
   - `VITE_SUPABASE_ANON_KEY` (from Supabase Project Settings → API)
   - `VITE_OPENROUTER_API_KEY` (your OpenRouter API key)
3. Vercel automatically exposes `VITE_*` variables to the browser
4. Deploy with `git push origin [branch]`

**Secret Management**:
- ✅ Supabase keys: Safe to expose (scoped by Row-Level Security)
- ✅ Supabase Anon Key: Public, RLS enforces user privacy
- ⚠️ OpenRouter API Key: KEEP SECRET (rate limits tied to your account)
- ⚠️ Never commit `.env` or `.env.local` to git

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

Require approval: `App.tsx`, `types.ts`, `constants.ts`, `services/intelligenceHub.ts`, `services/aiService.ts`, `lib/storageManager.ts`, `package.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`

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
services/aiService.ts       # LLM service (Client-Side)
lib/storageManager.ts           # localStorage abstraction (fallback/caching)
components/wizards/             # 27 practice wizards
components/tabs/                # 17 navigation tabs
components/shared/WizardFrame.tsx           # Reusable wizard UI framework (with headerSlot/leftFooterSlot)
components/shared/VirtualizedInsightList.tsx # CSS-based virtualization for lists
components/visualizations/      # D3/Three.js
.claude/agents/                 # 84 specialized agent prompts
.claude/subagents/              # Specialized subagent tasks (icon-generator, etc.)
.claude/skills/                 # Skill documentation (sacred-geometry-icon-generator, etc.)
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
| **Deep Philosophical Reasoning** | `SHANNON` |
| **Existential Problem Analysis** | `SHANNON` |
| **Complex Ethical Decisions** | `SHANNON` |

---

## Subagent Delegation

**Specialized subagents** handle complex, autonomous tasks in the current session. Spawn with the `Task` tool.

### Icon Generator Subagent

**When to delegate:**
- User requests: "Create an icon for...", "Generate a new icon...", "Design an icon called..."
- Need to generate sacred geometry SVG components
- Adding new icons to the `SacredGeometryIcons` set

**How to spawn:**
```
Task(
  prompt: "[contents of .claude/subagents/icon-generator.md]",
  description: "Create a [Name]Icon for [concept/usage]",
  subagent_type: "general-purpose"
)
```

**The subagent will:**
1. ✅ Plan geometry mathematically (center at 12,12)
2. ✅ Generate TypeScript React component with proper SVG structure
3. ✅ Create file at correct location
4. ✅ Register in `index.ts`, `toolsData.ts`, `iconMap.ts`
5. ✅ Run `npm run type-check && npm run build` verification
6. ✅ Report success/failure with file paths

**Example subagent tasks:**
- "Create a MeditationIcon for meditation tracking and awareness"
- "Generate a VortexIcon symbolizing energy movement and transformation"
- "Design a NexusIcon representing connection hubs and network centers"

**Post-delegation:**
- Verify reported files exist
- Optionally test icon at multiple sizes (24px, 64px, 256px)
- Integrate into UI components as needed

**Key files:**
- Subagent prompt: `.claude/subagents/icon-generator.md`
- Output location: `components/visualizations/SacredGeometryIcons/`
- Registration: `index.ts`, `data/toolsData.ts`, `lib/iconMap.ts`

---

## SHANNON Usage (Developer Tool)

**Purpose**: Deep philosophical/existential reasoning for development decisions.

**When to Use**:
- Complex ethical decisions (privacy vs features, data retention policies)
- Existential questions about AOS purpose/direction
- Deep reasoning about ILP theoretical foundations
- Architectural decisions with philosophical implications
- Shadow work feature design (psychological depth required)

**How to Invoke**:
```
Task tool with subagent_type="SHANNON"
```

**Not For**:
- Regular development tasks (use specialized agents)
- User-facing features (SHANNON is developer-only)
- Simple debugging (use llm-debugger)

---

## See Also

- [**DESIGN_SYSTEM.md**](DESIGN_SYSTEM.md) — ✨ **NEW**: Complete design system reference with typography, color, spacing, accessibility guidelines
- [**STATUS.md**](STATUS.md) — Change log of all modifications today (including design system refactoring)
- [**DESIGN_CHANGES_SUMMARY.md**](DESIGN_CHANGES_SUMMARY.md) — ✨ **NEW**: Detailed design system implementation changelog
- [**LESSONS_LEARNED.md**](docs/LESSONS_LEARNED.md) — Why mistakes happened + prevention
- [**PRE_COMMIT_CHECKLIST.md**](PRE_COMMIT_CHECKLIST.md) — 5-minute verification before commit
- [**AOS_HANDBOOK.md**](AOS_HANDBOOK.md) — Complete operational details
- [**.claude/agents/**](.claude/agents/) — 83 specialized agent prompts
- [**.claude/subagents/icon-generator.md**](.claude/subagents/icon-generator.md) — 💠 Sacred geometry icon generation subagent
- [**.claude/skills/sacred-geometry-icon-generator.md**](.claude/skills/sacred-geometry-icon-generator.md) — Complete icon generation skill reference