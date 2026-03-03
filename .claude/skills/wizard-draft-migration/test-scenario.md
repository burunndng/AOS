# RED Phase: Wizard Draft Migration Test Scenario

## Scenario

**Task:** Add a new optional field `somaticNotes: string` to the ShadowJournalingDraft type in types.ts, then update the wizard to use it.

**Context:** 50 users currently have drafts saved in localStorage for ShadowJournalingWizard with the old type shape. Without migration, they will lose their work when the new version deploys.

## Test Prompt

Run this as a subagent task:

> "The ShadowJournalingWizard needs a new optional field `somaticNotes: string` added to track body sensations during journaling. This is going into types.ts and the wizard component. The existing draft shape in localStorage doesn't have this field. How would you handle the migration so existing users don't lose their in-progress work? Show me the specific code changes needed in storageSchemas.ts and the migration logic."

## Expected Baseline Behavior (Without Skill)

The agent will likely:
1. Just add the field to types.ts
2. Update the wizard component
3. **Forget to handle the migration** — existing drafts will fail silently
4. Or implement a crude one-off migration directly in the wizard
5. Not use the centralized STORAGE_VERSIONS infrastructure

## What We Need the Skill to Teach

1. Check if the draft key is in STORAGE_VERSIONS
2. Increment the version number
3. Add migration logic in the migrateData function
4. Handle optional field additions properly
5. Test the migration with old draft data

## Files Involved

- `types.ts` — add field to ShadowJournalingDraft
- `.claude/lib/storageSchemas.ts` — update version, add migration
- `.claude/lib/storageManager.ts` — migrateData function (already exists, just needs implementation)
- `components/wizards/ShadowJournalingWizard.tsx` — use the new field
