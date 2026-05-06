---
description: Use when asked what to work on next in AOS, what the top priorities are, what needs fixing, or when starting a new session and needing to find the highest-value next task
---

--- 
name: aos-priority-scanner
description: Use when asked what to work on next in AOS, what the top priorities are, what needs fixing, or when starting a new session and needing to find the highest-value next task across safety, quality, features, and tech debt dimensions.
---

# AOS Priority Scanner

## Overview

Systematically scan AOS to surface the highest-value next work across five tiers. Safety issues always outrank features. The scan reads specific canonical files — do not wing it or rely on memory.

## Scan Protocol

Run these reads in parallel before ranking anything:

```
1. STATUS.md            — what just shipped; what's half-baked
2. LEARNINGS.md         — patterns, known pitfalls, open questions
3. MEMORY.md            — crisis detection table, wizard registry, known gaps (/home/trip/.claude/projects/-home-trip-Videos-AOS-claude-audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak/memory/)
4. CLAUDE.md            — protected files, decision authority table
5. Spot-check wizards   — grep for TODO/FIXME/HACK in components/wizards/
```

After reading, rank findings into the five tiers below. Output ALL tiers, even if empty. Never skip Tier 1.

---

## Priority Tiers

### Tier 1 — P0: Safety & Stability (Ship Today)

**Crisis detection gaps** — MEMORY.md tracks which Shadow/Spirit wizards are `⚠️ UNVERIFIED`. Each unverified wizard is a potential crisis-escalation failure in production. Verify by checking the wizard file for:
- `import { detectCrisisLevel }` present in Shadow wizards?
- `<SafetyBanner crisisLevel={crisisLevel} />` renders when `crisisLevel !== 'none'`?
- HIGH crisis blocks progression?

Current known unverified (as of 2026-02-28):
`BigMindProcess, ShadowJournaling, RelationalPatternChatbot, GoldenShadow, PsychedelicJourney, RoleAlignment, ContextAIRootCause, StatesTraining, TreeOfLife, SexologyCoach, TherapyStyle`

**Build failures** — if `npm run build` is currently red, that is Tier 1 regardless of cause.

**Runtime crashes** — AI service returning literal template strings (e.g. `"bodyScore": 0.0-1.0`), Zod mismatches causing crashes on every call, `InsightGenerationInput.wizardType` missing a registered wizard.

---

### Tier 2 — Quality Debt (Fix Before New Features)

**AI prompt integrity issues:**
- JSON templates with placeholder types (`number`, `string`, `0.0-1.0`) instead of concrete example values
- Field names mismatching their Zod schema (causes `ZodError` silently returning fallback)
- Missing `CRITICAL: Respond with ONLY valid JSON` terminator
- AI elevating user language to clinical vocabulary without `use the user's OWN words` instruction

**Test coverage gaps** — any wizard or service touched recently with no test file (check for `*.test.tsx` or `*.test.ts` sibling)

**Type errors** — any `npm run type-check` failures beyond the three known-exempt files (`forumService.ts`, `schemaReflectionService.ts`, `supabaseClient.ts`)

**Draft persistence gaps** — wizards not using `useWizardDraft` lose user progress on refresh

---

### Tier 3 — UX & Wizard Completeness (High User Impact)

**Incomplete wizard flows** — any step that `console.error`s instead of handling gracefully, empty states with no content, fallback text visible in production

**Mobile breakpoint gaps** — inputs without `text-xs sm:text-sm`, touch targets under 44px, `vh` instead of `dvh`

**Intelligence Hub registration gaps** — wizards that should generate insights but aren't in `WIZARD_INSIGHT_POLICY.interactive` (check `constants.ts`)

**Missing WizardFrame** — any wizard rendering its own header/footer instead of `<WizardFrame>`

---

### Tier 4 — Feature Work (Planned or Requested)

Surface from:
- `STATUS.md` — items marked "pending" or "next"
- `LEARNINGS.md` — "open question" or "known limitation" notes
- `// TODO(known):` comments in wizard files

Rank feature work by module balance — if Body and Spirit wizards have received recent attention but Mind wizards haven't, prioritize Mind. Integral balance across quadrants matters.

---

### Tier 5 — Tech Debt & Architecture (Longer Horizon)

- MEMORY.md warning that it's over 200-line limit — needs content extraction to topic files
- Services with known type errors (documented exemptions)
- localStorage key proliferation without storageManager routing
- Web Worker fallback code paths untested
- `aiService.original.ts` split (PsychedelicJourney functions isolated there — cleanup opportunity)

---

## Output Format

After running the scan, produce:

```
## AOS Priority Scan — [date]

### 🔴 Tier 1 — P0 Safety
[List each issue. If empty: "None detected — build green, all crisis detection wired."]

### 🟠 Tier 2 — Quality Debt
[List each issue with file:line if known]

### 🟡 Tier 3 — UX & Wizard Completeness
[List each issue]

### 🟢 Tier 4 — Feature Work
[List planned items from docs/plans/ and STATUS.md]

### 🔵 Tier 5 — Tech Debt
[List longer-horizon items]

---
**Recommended next task:** [Single most valuable thing to do right now, with rationale]
```

---

## Ranking Heuristics

When two issues compete for top slot:

| Condition | Winner |
|-----------|--------|
| One is a crisis detection gap | Crisis detection always wins |
| Both are Tier 2 | Fix the one touching the most wizards (shared schema/service wins over single wizard) |
| Feature vs quality debt | Quality debt wins unless feature is explicitly P0 from user |
| Two features | Check module balance — prefer the under-represented quadrant (Body/Mind/Shadow/Spirit) |
| Build broken vs anything | Build wins |

---

## Common Mistakes

**Don't rely on memory for the crisis detection table** — it changes every session. Always re-read MEMORY.md.

**Don't conflate "recently touched" with "done"** — STATUS.md shows what shipped, not what's verified working.

**Don't propose five things at once** — the scan surfaces everything, but the recommendation is ONE task. Decision paralysis doesn't serve the user.

**Don't skip Tier 1** — if you're tempted to skip straight to features because "crisis detection is boring," that's exactly when someone in distress needs it.
