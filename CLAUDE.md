<!-- dgc-policy-v11 -->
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
