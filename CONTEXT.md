# AuraOS — Context

## Current Task
Audit-driven refinement: P1 (3-2-1) and P2 (insights) committed; P3 persistence hygiene implemented and validated.

## Key Decisions
- 3-2-1: practice wizardKey '3-2-1' → '321'; setActiveWizard canonicalizes via resolveWizardId (identity for valid ids); wizard resumes from 'aura-draft-321', not dead 'draft321' (405b3dec)
- Insight pipeline: single model retry path, generatedBy 'ai' (lineage union widened); STATES vs STAGES rule in prompt; ShadowJournaling duplicate + Meditation policy-dead insight calls removed, Meditation now persists to Supabase as 'meditation_finder' (e557b1ce)
- P3: removed four unused draft hooks, defaults, and handler clears; PRODUCT.md counts distinct practice wizardKeys (Shadow 11 / Mind 9 / Body 1 / Spirit 6) and places Meditation in Spirit. Mind's 'ps' is shared; 'aqal' opens a tab.

## Next Steps
- Owner decisions: insight JSON/Zod validation and confidence field; crisis-level insight gating.
- Decide 'aqal' routing and migration before renaming legacy draft keys.
- Verify schema ownership, logout draft clearing, and Reality Tunnel dual-store before changing them (see saved plan).
