# Documentation Index

This directory holds the research, audit, implementation planning, and design-archive material for Aura OS. It is intentionally separate from the active product code so the app can evolve without burying the historical context.

## Core documentation

- `../README.md` — primary project overview and run/build instructions
- `../PRODUCT.md` — product positioning, feature summary, and AI/UX framing
- `../DESIGN.md` — visual design language, module colors, motion, and interaction rules
- `../.ai-codex/` — AI-focused repo indexes for route, page, component, schema, and library maps
- `../CONTEXT.md` — current project state and working notes

## Audit and research notes

- `2026-08-10-body-tools-wizard-audit.md`
- `2026-08-10-mind-tools-wizard-audit.md`
- `audit-shadow-wizards.md`
- `wizard-quality-audit.md`
- `wizard-audit-2026-08-12.md`
- `WIZARD_EPISTEMIC_CRUCIBLE.md`
- `EVIDENCE-relational-wizards.md`

## Plans and implementation work

- `plans/23Feb-implementation_plan.md`
- `plans/2026-02-16-three-two-one-elevation-design.md`
- `plans/2026-02-28-groq-removal-vector-migration.md`
- `plans/2026-02-28-integral-body-architect-redesign.md`
- `plans/2026-02-28-integral-practice-designer-redesign.md`
- `plans/2026-02-28-state-performance-refactor.md`
- `plans/2026-03-01-immunity-interoception-refinement.md`
- `plans/2026-08-10-body-tools-fixes.md`
- `plans/2026-08-10-body-tools-wizard-audit.md`
- `plans/2026-08-10-mind-tools-wizard-audit.md`
- `plans/2026-09-21-ai-intel-hub-refinement.md`
- `plans/2026-09-23-intelligence-reading-refinement-design.md` — Zod-validated guidance, evidence-cited analysis, single orchestrator
- `plans/2026-09-23-intelligence-reading-refinement-implementation.md` — 7-task implementation log (completed, PR #1183)
- `plans/2026-09-23-audit-refinement-fixes.md` — audit-driven fix plan (P1/P2/P3 committed; deferrals documented)
- `plans/2026-09-24-gate-high-fidelity-rendering.md` — first-open access gate rendering plan (Tasks 1–6 committed)

## Archived root audits

- `audits/` — 10 audit/verification reports moved here from the repository root on 2026-11-19 (2026-09-21 vintage), each with a status banner marking it historical.

## Platform and app notes

- `ANDROID_APK.md` — Android build and APK notes
- `icon-mapping.md` — icon migration and mapping reference for the Sacred Geometry sweep
- `metamodern_frameworks_polished.md` — learning-framework framing and synthesis notes

## How to use this folder

- Use the root project docs for current product facts and setup commands.
- Use the audit and planning notes for historical context, quality review, and change rationale.
- Use the platform notes for build, mobile/Android, and icon-system tasks.

## Recommended documentation conventions

- Prefer `README.md` at the top of a subsystem for local orientation.
- Keep implementation plans in `docs/plans/` and avoid mixing them into source folders.
- Keep design/product docs at the root, where they remain easy to find during onboarding.
- If a file is no longer current, mark it clearly or move it to an archive section rather than leaving stale guidance in active documentation.
