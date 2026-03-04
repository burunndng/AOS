

## `scoring-rubric.md`

# Scoring Rubric — Ship Readiness Edition

## Scoring Axes

### Impact (1–5)
- **5**: Core user flow completely broken, data loss, crash
- **4**: Major feature broken but app still loads
- **3**: Feature works but with missing states or confusing UX
- **2**: Inconsistency or minor UX issue
- **1**: Cosmetic, code cleanup, developer convenience

### Urgency (1–5)
- **5**: User will hit this in the first 60 seconds
- **4**: User will hit this in a normal session
- **3**: User will hit this eventually or in specific scenarios
- **2**: Only affects edge cases or secondary flows
- **1**: Unlikely to be noticed by users

### Priority = Impact × Urgency

## Ship-Readiness Categories

| Score | Category |
|-------|----------|
| 15–25 | 🚫 Ship Blocker |
| 9–14 | ⚠️ Must Fix |
| 5–8 | 🔧 Should Fix |
| 3–4 | ✨ Polish |
| 1–2 | 📋 Post-Launch |

## QA-Specific Boosters

Add +1 to Impact for issues that:
- Break an end-to-end ILP module flow
- Cause data to silently not save
- Leave the user on a dead-end page with no way forward

Add +1 to Urgency for issues that:
- Are on the main dashboard or landing page
- Affect the most-used or most-visible module
- Appear in the primary navigation flow

## Deduplication

Same file/issue from multiple phases → merge into one finding. Note all source phases. Cross-cutting issues (caught by 3+ phases) get +1 Impact.

## Recommendation Criteria

For a near-complete app, the top 3 should be:
1. **Highest-impact fix**: The single issue that most improves ship-readiness
2. **Cluster fix**: A group of related issues fixable in one pass (best bang per session)
3. **Polish pass**: The consistency or cleanup task that makes the biggest visual/UX difference

At least one recommendation should be completable in one session.
Every recommendation must include verification steps (how do you know it's fixed?).
```

