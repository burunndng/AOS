# Current Task
Added IFS wizard self-energy baseline, post-session check with adverse event tracking, and matched Spirit tab card font sizes to Mind tab.

## Key Decisions
- IFS post-session check (affect 1–5, one-word, willingness) shown before final save; `adverseFlag: true` auto-set when affect ≤ 2 for future surfacing
- Self-energy baseline (1–5 scale) captured on intro screen and stored to session — non-blocking, grounding note shown if score ≤ 2
- Spirit card fonts now match Mind tab: title `text-xl sm:text-2xl font-normal`, description `text-sm sm:text-base font-light`

## Next Steps
- Surface `adverseFlag` sessions in insights/dashboard (currently stored but not displayed)
- Visual QA pass on Spirit tab card sizing across breakpoints
- IFS wizard lacks SME (IFS-certified therapist) review — flag before production rollout
