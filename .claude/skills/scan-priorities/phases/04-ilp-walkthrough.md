
# Phase 4: ILP User Walkthrough

You are a user trying to actually practice ILP using this app. For each module that exists, walk through the intended user flow and report whether it works end-to-end. This is NOT an inventory of what exists — Phase 1 already did that. This is a functional test.

## Instructions

1. Read `.claude/.scan/01-orient.md` for routes and data models
2. Read `ilp-framework.md` from this skill's directory for ILP module reference
3. For each module, trace the complete user journey through the code

## For Each ILP Module That Exists

Walk through this sequence and report where it breaks:

### Entry
- Can I navigate to this module from the main UI?
- Does the landing page explain what this practice is?
- Is there a clear call to action (start a practice, log an entry, etc.)?

### Core Practice Flow
- Can I start/do the practice?
- For interactive modules (Shadow 3-2-1, meditation timer, etc.): does the interactive element work?
- For logging modules: can I fill out and submit an entry?
- Does the data go somewhere (API call, store update, localStorage)?

### After Practice
- Do I get feedback that my practice was recorded?
- Can I see my practice history for this module?
- Am I directed somewhere useful (back to dashboard, next practice, etc.)?

### Edge Cases
- What happens if I submit an empty form?
- What happens if I navigate away mid-practice?
- What happens if I try this while not logged in (if auth exists)?
- What happens on a second visit — does my history show?

## Cross-Module Checks

After walking each module individually:
- Is there a unified dashboard showing practice across modules?
- Can I see an overview of all my practice activity?
- Do modules link to or reference each other?
- Is there any practice recommendation or suggestion system?
- Does the app feel like an integrated practice, or disconnected pages?

## Output

Write to `.claude/.scan/04-ilp-walkthrough.md`:

```markdown
# ILP User Walkthrough

## Module Walkthroughs

### [Module Name]
- **Navigate to it:** ✅ / ❌ [how or why not]
- **Landing page:** ✅ / ❌ [what's there or what's missing]
- **Start practice:** ✅ / ❌ [what works or breaks]
- **Complete practice:** ✅ / ❌ [what works or breaks]
- **Data saved:** ✅ / ❌ [where it goes or why it doesn't]
- **Feedback shown:** ✅ / ❌ [what user sees]
- **View history:** ✅ / ❌ [what's available]
- **Empty form submit:** ✅ handled / ❌ unhandled
- **Auth guard:** ✅ / ❌ / N/A
- **Verdict:** 🟢 works end-to-end / 🟡 works with gaps / 🔴 broken flow
- **Gaps:** [specific list of what's missing or broken]

[Repeat for each module]

## Cross-Module Experience
- Unified dashboard: ✅ / ❌ [details]
- Practice overview: ✅ / ❌ [details]
- Module cross-references: ✅ / ❌ [details]
- Recommendations: ✅ / ❌ [details]
- Feels integrated: ✅ / ❌ [honest assessment]

## End-to-End Verdict
[If a real user opened this app tomorrow to start an integral practice, what would their experience be? What would work? What would frustrate them? What would confuse them?]

