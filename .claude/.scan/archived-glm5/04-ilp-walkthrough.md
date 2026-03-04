# ILP User Walkthrough

## Module Walkthroughs

### Body (10 wizards)
- Navigate: ✅ BodyToolsTab → grid of cards → setActiveWizard
- Practice: ✅ Lazy-loaded via WizardRoutes, useWizardDraft
- Save: ✅ wizard_sessions table, insights via insightGenerator
- History: ✅ Tab shows saved reports, MyInsightsTab global
- Verdict: 🟢 WORKS

### Mind (17 wizards)
- Navigate: ✅ MindToolsTab → tiered sections
- Practice: ✅ Multi-step wizards (Likert + dialogue)
- Save: ✅ Supabase + localStorage fallback
- History: ✅ MyInsightsTab primary
- Verdict: 🟢 WORKS

### Shadow (9 wizards)
- Navigate: ✅ ShadowToolsTab → tiers (Foundational/Core/Support)
- Practice: ✅ Parts work, projection, reconsolidation
- Save: ✅ integrated_insights with lineage tracking
- History: ✅ Tab-local history + MyInsights
- Verdict: 🟢 WORKS (strongest history integration)

### Spirit (10 wizards)
- Navigate: ✅ SpiritToolsTab → sections
- Practice: ✅ AI-heavy (Advaita, TreeOfLife coaching)
- Save: ✅ As above
- History: ✅ Tab-specific + global MyInsights
- Verdict: 🟢 WORKS

## Cross-Module
- Unified dashboard: ✅ DashboardTab
- Practice overview: ✅ TrackerTab, StreaksTab
- Module cross-references: ✅ Recommendations link between modules
- Recommendations: ✅ Intelligence Hub synthesis

## End-to-End Verdict
All 4 ILP modules work end-to-end. User can navigate → practice → save → view history. Core insight pipeline functional.