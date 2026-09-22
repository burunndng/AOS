# Audit Discipline

Audits are read-only. For each verifiable item, exactly one verdict:
- **aligned** — matches current code or canonical sources
- **drifted** — mismatched; state the current correct value
- **historical** — intentionally dated/archival (docs/ artifacts), not current
- **indeterminate** — insufficient evidence in files actually opened

Ground every verdict in inspected files. Never substitute plausibility.
For wizard-count audits: derive counts from `WizardRoutes.tsx`/`constants.ts`
first, then compare against prose — never trust a count without checking.

Theory-conformance audits check:
- states vs stages separated in prompts/schemas/UI
- no stage inference from partial data
- lines treated as semi-independent (no cross-line prediction)
- wizard developmental assumption matches its module
- Shadow prompts frame self-inquiry (disowned parts), not treatment (symptoms)

Output: verdict table per item, evidence file references, no edits unless
explicitly asked.
