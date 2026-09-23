# AuraOS — Context

## Current Task
Audit-driven refinement, phased with a commit per phase. P1 (3-2-1 fixes) and P2 (insight pipeline) are committed; P3 (persistence hygiene) pending.

## Key Decisions
- 3-2-1: practice wizardKey '3-2-1' → '321'; setActiveWizard canonicalizes via resolveWizardId (identity for valid ids); wizard resumes from 'aura-draft-321', not dead 'draft321' (405b3dec)
- Insight pipeline: single model retry path, generatedBy 'ai' (lineage union widened); STATES vs STAGES rule in prompt; ShadowJournaling duplicate + Meditation policy-dead insight calls removed, Meditation now persists to Supabase as 'meditation_finder' (e557b1ce)
- Deferred (needs owner decision): Zod/JSON insight validation + confidence field in wizardInsightSchema; crisis-level gating of insight generation; 'aqal' wizardKey routes to a tab; draft-key renames (would orphan user drafts without migration)

## Next Steps
- Phase 3: remove dead draft keys (draftMeditation/draftAttachment/draftBioenergetics/_draftAdaptiveCycle in useWizardState + WizardContext defaults) and correct PRODUCT.md module table to registry-derived counts (Shadow 11 / Mind 9 / Body 1 / Spirit 6; Meditation is Spirit)
- Then: type-check + build + full test suite + commit
- Historical audits stay under docs/ with date+status labels
