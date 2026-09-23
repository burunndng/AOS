# AuraOS — Context

## Current Task
Core docs restructured: CLAUDE.md trimmed to operational essentials; domain content split into path-scoped `.claude/rules/` files (integral-theory, wizard-patterns, ritual-voice-safety, audit-discipline on-demand, examples dormant).

## Key Decisions
- Ungrounded content removed: "75-session draft trim" claim had no code basis; dead `.kimi/` index references deleted
- `.claude/` is now versioned (rules, agent-prompt, lib); `settings.local.json` + kate-swp remain ignored
- opencode.json dropped the `apiKey` option — `OPENROUTER_API_KEY` env pickup confirmed live (`opencode run` → KEY-OK)
- WizardFrame takes optional `loadingMessage`/`loadingSubmessage` but never invents draft state — persistence stays wizard-owned
- Shared `AiCard` keeps per-wizard ritual labels (`MIRROR` in 3-2-1, `Guide` elsewhere); never normalize during consolidation

## Next Steps
- `git add` the `.claude/` files when committing the doc restructure
- Remaining icon sweep: historical `lucide-react` debt; use `docs/icon-mapping.md` for migration batches
- Keep historical audits under `docs/`, labeled with date and status
