# Component tree

> **Status:** generated 2026-09-20 — may lag current code; verify against source before citing.

This index describes the repository’s primary frontend component groups.

## App shell and root UI

- `App.tsx`
- `components/TabRoutes.tsx`
- `components/WizardRoutes.tsx`
- `components/ModalRoutes.tsx`
- `components/GateScreen.tsx`
- `components/AuthCallback.tsx`
- `components/CheckoutReturn.tsx`

## Shared components

`components/shared/`

Contains the shared system used across the app:

- navigation (`NavSidebar`, `BottomNavBar`, `SettingsFloatingButton`)
- overlays and alerts (`ToastContext`, `ErrorBoundary`, `OfflineIndicator`, `StorageQuotaWarning`)
- loading states (`LoadingFallback`, `EmptyState`)
- onboarding and gating UI (`AppOnboarding`, `GateScreen`)
- sacred geometry and module icons (`SacredNavIcons`)

## Tabs and experience screens

`components/tabs/`

Covers primary product views such as dashboard, learning, tools, library, forum, profile, and insight reporting.

## Wizards

`components/wizards/`

Contains the heavy concentration of current product functionality. Examples include:

- `IFSWizard.tsx`
- `ThreeTwoOneWizard.tsx`
- `BiasDetectiveWizard.tsx`
- `SubjectObjectWizard.tsx`
- `SomaticGeneratorWizard.tsx`
- `ChronobiologyProtocolWizard.tsx`
- `RealityTunnelWizard.tsx`
- `AXIS/` subfolder and its hooks
- `SchemaReflectionWizard/`

## Visualizations and geometry

`components/visualizations/`

Includes responsive graphs, sacred geometry icons, dashboards, and pattern visualizers used throughout the app.

## Learning components

`src/components/learning/`

Maintains a learning-architecture surface that supplements the main app tabs and promotes deeper framework exploration.

## Design rule

The component tree is intentionally organized by domain function rather than by a single flat “UI” folder, which helps keep the app coherent while allowing a large number of wizard-specific workflows to coexist.
