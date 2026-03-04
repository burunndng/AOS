# Gaps & Wiring Audit

## Route Verification
- 47 wizards + 24 tabs all exist
- Navigation via activeTab/activeWizard context strings
- All wizards lazy-loaded via WizardRoutes.tsx
- Routes reachable from tab tool cards

## Navigation Issues
- TabRoutes.tsx has placeholder handlers: handleSaveAttachmentAssessment = () => {}
- Empty functions that may be dead code

## Form & Interaction
- Wizards use useWizardDraft for localStorage persistence
- onSave handlers wired to services
- WizardFrame provides consistent nav/progress

## TODO/FIXME Markers
| File | Line | Text | Blocks? |
|------|------|------|---------|
| .claude/lib/storageManager.ts | 176 | TODO: Run migration | No |
| src/services/dataSanitizer.ts | 35 | TODO: Consider libphonenumber-js | No |
| src/services/ilpRAGService.ts | 49 | TODO: Implement actual API call | **Yes** |

Total: 3 app TODOs (1 functional: RAG stubbed)

## Dead Code
- RAG service fully stubbed (returns null, console.warn)
- Empty placeholder handlers in TabRoutes.tsx

## Summary
95%+ wired. Core flows work. Gaps: RAG stubbed, placeholder handlers, debug console.logs (~200 instances).