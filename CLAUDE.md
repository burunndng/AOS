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
