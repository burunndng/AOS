# Page and UI surface map

> **Status:** generated 2026-09-20 — may lag current code; verify against source before citing.

This file tracks the main visual surfaces in the product.

## Root app surfaces

- `App.tsx` — top-level host for the app, providers, and lifecycle; also handles auth callback routing.
- `components/GateScreen.tsx` — user gating/auth gating layer.
- `components/AuthCallback.tsx` — Supabase OAuth callback handling.
- `components/CheckoutReturn.tsx` — purchase/checkout return flow.

## Shared UI layer

The shared UI layer is under `components/shared/` and includes:

- navigation (`NavSidebar.tsx`, `BottomNavBar.tsx`)
- loading and empty states (`LoadingFallback.tsx`, `EmptyState.tsx`)
- provider wrappers and toasts (`ToastContext.tsx`, `ErrorBoundary.tsx`)
- onboarding and system overlays (`AppOnboarding.tsx`, `StorageQuotaWarning.tsx`, `OfflineIndicator.tsx`)
- sacred geometry navigation/icons (`SacredNavIcons.tsx`)

## Tab screens

The app organizes primary experiences under `components/tabs/`:

- `DashboardTab.tsx`
- `PracticeHubTab.tsx`
- `StackTab.tsx`
- `BrowseTab.tsx`
- `TrackerTab.tsx`
- `InsightsHubTab.tsx`
- `RecommendationsTab.tsx`
- `AqalTab.tsx`
- `AQALLearningTab.tsx`
- `LearnHubTab.tsx`
- `ToolsHubTab.tsx`
- `ToolGuideTab.tsx`
- `MindToolsTab.tsx`
- `ShadowToolsTab.tsx`
- `BodyToolsTab.tsx`
- `SpiritToolsTab.tsx`
- `LibraryTab.tsx`
- `JourneyTab.tsx`
- `PrintReportTab.tsx`
- `MyInsightsTab.tsx`
- `ForumTab.tsx`
- `ProfileTab.tsx`

## Learning surfaces

Additional learning content live in `src/components/learning/` and cover:

- `IntegralTheory.tsx`
- `IntegralHistory.tsx`
- `MetamodernBridgeBuilder.tsx`
- `MetamodernFrameworksDeepDive.tsx`
- `PracticeEcologyMap.tsx`
- `SensemakingLab.tsx`
- `FrameworkEncyclopedia.tsx`

## Visual surfaces

- `components/visualizations/` — data visualizations, coaching graphs, sacred geometry modules
- `components/wizards/` — guided practices and assessment flows
