# Notepad
<!-- Auto-managed by OMC. Manual edits preserved in MANUAL section. -->

## Priority Context
<!-- ALWAYS loaded. Keep under 500 chars. Critical discoveries only. -->
Branch: feat/sacred-geometry-icon-updates. Login fix (ensureUserProfile) + forum bot changes need PR merge to main to fix auraos.space. Forum bot: 15 comments/day min, 10 topics/day max, skipViewCount on getThread internal calls.

## Working Memory
<!-- Session notes. Auto-pruned after 7 days. -->
### 2026-02-19 09:50
OMC local skill placement: ~/.claude/skills/<name>/SKILL.md (NOT ~/.claude/skills/omc-learned/<name>/SKILL.md). The omc-learned dir is itself a skill, not a container.
### 2026-02-19 09:51
SESSION: Debugged 4 wizards (ContemplativeInquiry, StatesTraining, Interoception, IntegralPracticeDesigner)

KEY PATTERNS LEARNED:
1. AI prompt format rule: Never use "Respond with JSON matching the xyzSchema" without showing field names. AI cannot infer field names from TypeScript type names. Always include an explicit JSON template with field names (like STATES_TRAINING_PRACTICE_PROMPT does correctly).
2. React hook rule: Early returns (`if (!isOpen) return null`) must come AFTER all hooks - never before. InteroceptionWizard had this violation causing crashes on isOpen toggle.
3. Slider/range inputs: Initial draft objects need default numeric values for range sliders (not undefined). The `value={draft.x || default}` display trick doesn't write to draft - validation checks the underlying draft value.
4. Completion UX pattern: Use isComplete state flag to show success screen instead of immediately calling onClose() - users need to see the result before the modal closes.
5. WizardFrame button: Pass nextButtonText='' to hide the Next button on steps that have their own submit (e.g. PhenomenologicalReportInput).
### 2026-02-19 16:01
Forum display name bug pattern: `createPost` returns raw DB row with no `author` field. Always attach author from useAuth() before adding to local state. Same applies to realtime payload.new — refetch thread to get decorated posts.
### 2026-02-19 16:31
Forum bot: DAILY_COMMENT_MIN=15, DAILY_TOPIC_MAX=10, DAILY_COMMENT_MAX=50. proactiveScan() called on ForumTab load — posts to threads until min met, creates up to 2 topics/scan. New Vercel fn: api/forum-bot-create-thread.ts. getThread() now has skipViewCount param (default false) — pass true for internal refetches.
### 2026-02-22 22:29
Language Lab AI Composition Complete (2026-02-22):
- Added Grok 4.1 Fast (temp 0.4, no thinking) to languageLabService.ts
- composeWithAI() generates morphologically-aware sentences instead of word-for-word lookup
- CompositionSchema validates: composition, grammaticalNotes, wordForms[], nativeScript
- Lexicon summaries + language-specific rules in prompt guide Grok output
- Fallback to rule-based morphology (analyzePhrase*) if AI fails
- Build verified: npm run build passes
- Pushed commit 0d9bd19 to feat/language-lab


## 2026-02-19 09:50
OMC local skill placement: ~/.claude/skills/<name>/SKILL.md (NOT ~/.claude/skills/omc-learned/<name>/SKILL.md). The omc-learned dir is itself a skill, not a container.
### 2026-02-19 09:51
SESSION: Debugged 4 wizards (ContemplativeInquiry, StatesTraining, Interoception, IntegralPracticeDesigner)

KEY PATTERNS LEARNED:
1. AI prompt format rule: Never use "Respond with JSON matching the xyzSchema" without showing field names. AI cannot infer field names from TypeScript type names. Always include an explicit JSON template with field names (like STATES_TRAINING_PRACTICE_PROMPT does correctly).
2. React hook rule: Early returns (`if (!isOpen) return null`) must come AFTER all hooks - never before. InteroceptionWizard had this violation causing crashes on isOpen toggle.
3. Slider/range inputs: Initial draft objects need default numeric values for range sliders (not undefined). The `value={draft.x || default}` display trick doesn't write to draft - validation checks the underlying draft value.
4. Completion UX pattern: Use isComplete state flag to show success screen instead of immediately calling onClose() - users need to see the result before the modal closes.
5. WizardFrame button: Pass nextButtonText='' to hide the Next button on steps that have their own submit (e.g. PhenomenologicalReportInput).
### 2026-02-19 16:01
Forum display name bug pattern: `createPost` returns raw DB row with no `author` field. Always attach author from useAuth() before adding to local state. Same applies to realtime payload.new — refetch thread to get decorated posts.
### 2026-02-19 16:31
Forum bot: DAILY_COMMENT_MIN=15, DAILY_TOPIC_MAX=10, DAILY_COMMENT_MAX=50. proactiveScan() called on ForumTab load — posts to threads until min met, creates up to 2 topics/scan. New Vercel fn: api/forum-bot-create-thread.ts. getThread() now has skipViewCount param (default false) — pass true for internal refetches.


## 2026-02-19 09:50
OMC local skill placement: ~/.claude/skills/<name>/SKILL.md (NOT ~/.claude/skills/omc-learned/<name>/SKILL.md). The omc-learned dir is itself a skill, not a container.
### 2026-02-19 09:51
SESSION: Debugged 4 wizards (ContemplativeInquiry, StatesTraining, Interoception, IntegralPracticeDesigner)

KEY PATTERNS LEARNED:
1. AI prompt format rule: Never use "Respond with JSON matching the xyzSchema" without showing field names. AI cannot infer field names from TypeScript type names. Always include an explicit JSON template with field names (like STATES_TRAINING_PRACTICE_PROMPT does correctly).
2. React hook rule: Early returns (`if (!isOpen) return null`) must come AFTER all hooks - never before. InteroceptionWizard had this violation causing crashes on isOpen toggle.
3. Slider/range inputs: Initial draft objects need default numeric values for range sliders (not undefined). The `value={draft.x || default}` display trick doesn't write to draft - validation checks the underlying draft value.
4. Completion UX pattern: Use isComplete state flag to show success screen instead of immediately calling onClose() - users need to see the result before the modal closes.
5. WizardFrame button: Pass nextButtonText='' to hide the Next button on steps that have their own submit (e.g. PhenomenologicalReportInput).
### 2026-02-19 16:01
Forum display name bug pattern: `createPost` returns raw DB row with no `author` field. Always attach author from useAuth() before adding to local state. Same applies to realtime payload.new — refetch thread to get decorated posts.


## 2026-02-19 09:50
OMC local skill placement: ~/.claude/skills/<name>/SKILL.md (NOT ~/.claude/skills/omc-learned/<name>/SKILL.md). The omc-learned dir is itself a skill, not a container.
### 2026-02-19 09:51
SESSION: Debugged 4 wizards (ContemplativeInquiry, StatesTraining, Interoception, IntegralPracticeDesigner)

KEY PATTERNS LEARNED:
1. AI prompt format rule: Never use "Respond with JSON matching the xyzSchema" without showing field names. AI cannot infer field names from TypeScript type names. Always include an explicit JSON template with field names (like STATES_TRAINING_PRACTICE_PROMPT does correctly).
2. React hook rule: Early returns (`if (!isOpen) return null`) must come AFTER all hooks - never before. InteroceptionWizard had this violation causing crashes on isOpen toggle.
3. Slider/range inputs: Initial draft objects need default numeric values for range sliders (not undefined). The `value={draft.x || default}` display trick doesn't write to draft - validation checks the underlying draft value.
4. Completion UX pattern: Use isComplete state flag to show success screen instead of immediately calling onClose() - users need to see the result before the modal closes.
5. WizardFrame button: Pass nextButtonText='' to hide the Next button on steps that have their own submit (e.g. PhenomenologicalReportInput).


## 2026-02-19 09:50
OMC local skill placement: ~/.claude/skills/<name>/SKILL.md (NOT ~/.claude/skills/omc-learned/<name>/SKILL.md). The omc-learned dir is itself a skill, not a container.


## MANUAL
<!-- User content. Never auto-pruned. -->
### 2026-02-20 22:40
## Session Workflow Reminder
After feature implementation:
1. Update STATUS.md with what changed and current state
2. Push to GitHub when ready (feature branch, then PR to main)
3. Mark tasks as completed (bd close <id>)

For this session:
- Coherence Audit Wizard fully implemented ✅
- Build verified (0 errors) ✅
- TODO: Update STATUS.md and create PR when ready


