# Current Task
Polished SpiritToolsTab card aesthetics — removed orange glow/shadow from cards, refined amber accents to golden-warm amber-400 range.

## Key Decisions
- Spirit module card borders use `amber-400/14` (not amber-500) — amber-500 reads as orange in Tailwind; amber-400 is true warm gold
- Hover shadow (`shadow-amber-500/8`) removed entirely — was the primary source of orange glow ring around cards
- SVG background: replaced all `rgba(245,158,11)` (amber-500) with `rgba(251,191,36)` (amber-400) for color consistency

## Next Steps
- Visual QA pass on Spirit tab across light/dark scenarios
- Check if other tabs (Mind, Body, Shadow) have similar amber-500 slop in card borders
- end-of-session-documentation-aos skill needs registering in project .claude/skills/ for auto-discovery
