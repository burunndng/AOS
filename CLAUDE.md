
## Codebase Index
Pre-built index files are in `.ai-codex/`. Read these FIRST before exploring the codebase:
- `.ai-codex/routes.md` -- all API routes
- `.ai-codex/pages.md` -- page tree
- `.ai-codex/lib.md` -- library exports
- `.ai-codex/schema.md` -- database schema
- `.ai-codex/components.md` -- component tree

**Dependency & Architecture Analysis:**
- `.kimi/DEPENDENCY_GRAPH.md` -- full static import analysis: service dependency chains, hooks subgraph, cross-boundary analysis, circular dependencies, and high-risk files. Use for refactors, cross-cutting changes, understanding coupling.
- `.kimi/CODEBASE_MAP.md` -- visual layer DAG and structural overview. Use together with DEPENDENCY_GRAPH for complete picture.

<!-- dgc-policy-v11 -->

## Workflow Rules

When asked to implement a plan or make changes, execute immediately. Do not enter plan mode or ask for confirmation unless explicitly asked to plan first.

## Project Conventions

Never use Lucide icons. This project uses custom sacred geometry icons. Check existing icon patterns before adding any new icons.

## Git Workflow

**Build after every edit:** After EVERY file edit, immediately run `npm run build`. If the build fails, fix the error before touching any other file.

Before git push, always run `git status` and only stage files related to the current task. Never stage unrelated files.

**Pre-push checklist — all must pass before pushing:**
1. No Lucide icon imports anywhere in changed files (use project sacred geometry icon system only)
2. All new files are git-added
3. Run `npm run build` one final time — must be clean
4. Run `git diff --staged` and verify no unrelated files are included
5. Verify any AI model references match the proxy whitelist in `.env.local`

If any check fails, fix and re-verify before pushing.

## Design & Styling

This project uses a dark 'Alchemical Void' aesthetic with OKLCH colors. Always reference existing component styles and the project's design skills before implementing visual changes. Never default to bright/generic designs.

## Project Architecture

Spirit tab wizards should not include therapy-style wizards. Shadow tools are separate from Spirit tools. Mind tools are separate from both. Do not reorganize tools across these category boundaries without explicit user approval.

## Documentation source of truth

- `README.md` — setup, commands, repository map, and architecture orientation
- `PRODUCT.md` — current product capabilities and module model
- `DESIGN.md` — current visual and interaction system
- `docs/README.md` — documentation index and historical-note conventions
- `.ai-codex/` — generated navigation indexes for routes, pages, components, libraries, and schema
- `.env.example` — supported environment variables and deployment boundaries
- `config/modelConfig.ts` — canonical AI model identifiers and fallback routing

When another document conflicts with these sources, treat it as historical context until the code or a newer source-of-truth document confirms it. Do not describe old audits, plans, or experiments as current architecture.

## Current runtime architecture

- Supabase PostgreSQL and Supabase Auth are the primary persistence and identity services.
- Local storage/localforage provide draft continuity, offline behavior, and client-side fallback paths.
- AI requests are routed through server-side API proxies; provider keys must remain server-side.
- `components/TabRoutes.tsx` and `components/WizardRoutes.tsx` are the main UI route registries.
- `services/` owns domain orchestration and persistence boundaries; UI components should not duplicate database or AI transport logic.
- The canonical primary model is `deepseek/deepseek-v4.1-flash`; fallback routing is centralized in `config/modelConfig.ts`.

# Dual-Graph Context Policy

This project uses a local dual-graph MCP server for context retrieval. Use it as a hint, not a constraint.

## Session Start

Call `graph_continue` once at the start of a new task to get orientation (recent edits, relevant files).
- If it returns `needs_project=true`: call `graph_scan` with the project root. Do NOT ask the user.
- Use `recommended_files` as hints. If they look wrong, ignore them and use Grep/Read directly.
- **Confidence levels are advisory, not blocking.** Always use the best tool for the job:
  - Grep + Read for targeted searches (faster and more accurate than graph_read for known files)
  - `graph_read` only when you want a quick excerpt and don't know the exact location

## After Edits

Call `graph_register_edit` with changed files — this keeps cross-session memory accurate.

## Token Usage

A `token-counter` MCP is available if the user asks about session cost: `get_session_stats()`.

## Context Store

For significant decisions or blockers worth remembering, append to `.dual-graph/context-store.json`:
```json
{"type": "decision|task|next|fact|blocker", "content": "one sentence max 15 words", "tags": ["topic"], "files": ["relevant/file.ts"], "date": "YYYY-MM-DD"}
```
Read the file → add entry → Write it back → call `graph_register_edit`.

## Session End

When the user signals done, update `CONTEXT.md` in the project root:
- **Current Task**: one sentence
- **Key Decisions**: max 3 bullets
- **Next Steps**: max 3 bullets

Keep under 20 lines.

---

## Design Context

### Users
AuraOS serves two audiences equally: serious ILP practitioners doing daily shadow work and meditation, and curious newcomers drawn to consciousness exploration. The interface must reward depth without gatekeeping newcomers. Every screen should feel meaningful at both first glance and hundredth use.

### Brand Personality
**Sacred. Precise. Alive.**
The voice is that of a knowledgeable guide — unhurried, intelligent, never clinical. The tone respects the weight of inner work. Text is direct and substantive; never cheerful, never sterile, never startup-casual.

### Aesthetic Direction
**Alchemical Void** — deep near-black OKLCH backgrounds (not flat black, not dark gray) that feel like a space you're inside, not a canvas painted dark. The void is context-sensitive:
- **Ambient** on content-heavy wizard screens — darkness that holds, never distracts
- **Reactive/alive** to module context — colors shift with Shadow/Mind/Body/Spirit via `data-module` and CSS custom properties
- **Cosmic/3D** (WebGL/Three.js) when the interface calls for felt vastness — hub views, transitions, landing

Module accent system (always OKLCH, always `--module-accent` / `--module-glow`):
- Shadow: purple `oklch(0.58 0.18 290deg)` — depth, transformation
- Mind: blue `oklch(0.62 0.16 240deg)` — clarity, discernment
- Body: emerald `oklch(0.72 0.17 160deg)` — vitality, groundedness
- Spirit: golden-bronze `oklch(0.72 0.10 65deg)` — luminosity, transcendence (amber-400 hue, reduced chroma for bronze not orange)

Typography: **Cormorant Garamond** (display headings) + **IBM Plex Sans** (body) + **JetBrains Mono** (data and code). Accent colors appear sparingly — 1–3 times per screen, never scattered.

**Anti-references (never resemble):**
- Generic SaaS dashboards (Linear, Notion — clean but soulless)
- Wellness app clichés (Headspace/Calm — soft pastels, rounded blobs, cheerful)
- Crypto/Web3 (neon on black, aggressive gradients)
- Therapy clinic UX (sterile, form-like, clinical)

### Design Principles
1. **Darkness is intentional mystery, not absence.** The void invites inward exploration — never use near-black as a default or fallback; use it as a designed space.
2. **Each module is a different room in the same temple.** Mind/Shadow/Body/Spirit must be tonally and visually distinct via the module color system while sharing the same underlying design language.
3. **Wizards are rituals, not forms.** Every step should feel ceremonial — breathing room, intentional motion, contemplative pacing. Never rush the user through inner work.
4. **Motion serves the journey.** Animations reference breath cycles, fog lifting, ascending light. Hover states glow softly. Nothing snaps, bounces, or startles.
5. **Depth over decoration.** Sacred geometry icons, glass morphism, layered shadows — every visual element earns its place by reinforcing psychological depth or spatial hierarchy.
