
# Phase 6: Synthesize — Ship Readiness Report

Merge all scan results into a single prioritized report framed around ship-readiness.

## Instructions

1. Read ALL scan files:
   - `.claude/.scan/01-orient.md`
   - `.claude/.scan/02-structural.md`
   - `.claude/.scan/03-gaps-and-wiring.md`
   - `.claude/.scan/04-ilp-walkthrough.md`
   - `.claude/.scan/05-consistency.md`
2. Read `scoring-rubric.md` from this skill's directory

## Process

### Merge & Deduplicate
Collect every finding. Same issue from multiple phases → merge, note which phases caught it.

### Categorize
Instead of generic priority tiers, use ship-readiness categories:

- **🚫 Ship Blockers**: Crashes, broken core flows, data loss risks, build failures. The app cannot launch with these.
- **⚠️ Must Fix**: Broken secondary flows, missing error handling, dead routes users will hit. Embarrassing but not catastrophic.
- **🔧 Should Fix**: Incomplete UI states, stubs in non-critical paths, inconsistencies. Noticeable but livable.
- **✨ Polish**: Accessibility improvements, debug cleanup, naming consistency, code quality. Makes it professional.
- **📋 Post-Launch**: Nice-to-have features, deeper integrations, optimization. Save for after launch.

### Score
Still use the Impact × Urgency rubric from scoring-rubric.md to rank within each category.

### Recommend
Top 3 actions. For a near-complete app:
- #1 should address the highest-impact ship blocker or must-fix
- #2 should address a cluster of related issues (fix 5 things at once)
- #3 should be the highest-leverage polish pass

### Estimate
For each recommendation, estimate:
- Effort in Claude Code sessions (1 session ≈ 30–60 min of focused work)
- Which other issues get resolved as side effects

## Output

Write to `.claude/.scan/06-report.md`:

```markdown
# 🔍 Ship Readiness Report

**Focus:** [focus area or "full scan"]

## Project Snapshot
| Dimension | Status |
|-----------|--------|
| Stack | [value] |
| Build | ✅ / ⚠️ / ❌ |
| Tests | ✅ X pass / ❌ X fail / ⚠️ none |
| Lint | ✅ / ⚠️ [N] issues / ❌ |
| Types | ✅ / ❌ [N] errors / N/A |
| Routes defined | [N] |
| Routes working | [N] |
| ILP modules | [N] |
| Modules with working end-to-end flow | [N] |

## Ship Readiness: [🚫 NOT READY / ⚠️ ALMOST / ✅ READY TO SHIP]

[2–3 sentence summary of overall readiness]

## ILP Module Health
| Module | Nav ✅ | Practice Flow | Data Saved | History | Verdict |
|--------|-------|--------------|-----------|---------|---------|
| Body | ✅/❌ | 🟢/🟡/🔴 | ✅/❌ | ✅/❌ | 🟢/🟡/🔴 |
| Mind | | | | | |
| Spirit | | | | | |
| Shadow | | | | | |
| Ethics | | | | | |
| Relationships | | | | | |
| Work | | | | | |
| Emotions | | | | | |

## 🚫 Ship Blockers
| # | Issue | Location | Impact × Urgency | Source |
|---|-------|----------|-------------------|--------|
[If none: "None found — no blockers to shipping."]

## ⚠️ Must Fix Before Launch
| # | Issue | Location | Score | Source |
|---|-------|----------|-------|--------|

## 🔧 Should Fix
| # | Issue | Location | Score |
|---|-------|----------|-------|

## ✨ Polish
| # | Issue | Location |
|---|-------|----------|

## 📋 Post-Launch
| # | Issue | Location | Notes |
|---|-------|----------|-------|

**Totals:** 🚫 [N] | ⚠️ [N] | 🔧 [N] | ✨ [N] | 📋 [N]

---

## 🎯 Top 3 Actions

### 1. [Title]
**Category:** Ship blocker / Must fix
**Why first:** [reasoning from scan data]
**What to do:**
1. [specific step with file references]
2. [step]
3. [step]
**Effort:** [N] sessions
**Resolves:** [which other findings this fixes as a side effect]
**Verification:** [how to confirm it's fixed]

### 2. [Title]
**Category:** Cluster fix
**Why now:** [fixes N related issues at once]
**What to do:**
1. [step]
2. [step]
3. [step]
**Effort:** [N] sessions
**Resolves:** [list of findings addressed]
**Verification:** [how to confirm]

### 3. [Title]
**Category:** High-leverage polish
**Why now:** [reasoning]
**What to do:**
1. [step]
2. [step]
3. [step]
**Effort:** [N] sessions
**Resolves:** [list]
**Verification:** [how to confirm]

---

## 🗺️ Ship-It Roadmap

### Session 1: [Focus]
- **Fix:** [specific issues by number]
- **Verify:** [how to confirm]
- **After this:** [what improves]

### Session 2: [Focus]
- **Fix:** ...
- **Verify:** ...
- **After this:** ...

### Session 3: [Focus]
- **Fix:** ...
- **Verify:** ...
- **After this:** ...

### Session 4: [Focus]
- **Fix:** ...
- **Verify:** ...
- **After this:** ...

### Session 5: [Focus]
- **Fix:** ...
- **Verify:** ...
- **After this:** ...

---

## Checklist for Launch Day

- [ ] Build passes with zero errors and zero warnings
- [ ] All tests pass
- [ ] Every route is reachable from navigation
- [ ] Every form submits and saves data
- [ ] Every data-fetching component handles loading, empty, and error states
- [ ] No TODO/FIXME markers in user-facing flows
- [ ] No console.log in production code
- [ ] Environment variables documented
- [ ] Each ILP module has a working end-to-end practice flow
- [ ] User can see practice history across modules

*Scan complete. Delete `.claude/.scan/` before your next scan for fresh results.*
