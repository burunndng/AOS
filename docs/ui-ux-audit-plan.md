# AuraOS UI/UX Audit Plan

> **Created:** 2026-09-21  
> **Scope:** Comprehensive frontend design audit against Alchemical Void design system  
> **Focus:** Design system adherence, visual consistency, interaction quality, accessibility

## Executive Summary

This audit evaluates AuraOS against its stated design principles: the Alchemical Void aesthetic, module color systems, sacred geometry iconography, ceremonial motion design, and ritual-like wizard experiences. The goal is to identify gaps between the design documentation and implementation, surface UX inconsistencies, and recommend concrete improvements.

## Audit Dimensions

### 1. Color System Adherence
**Validates:** OKLCH module accents, surface stacking, glass morphism, contrast ratios

**Checks:**
- [ ] Module accent colors match spec across all four modules (Shadow/Mind/Body/Spirit)
- [ ] CSS custom properties (`--module-accent`, `--module-glow`) consistently used
- [ ] Surface luminance stacking visible (stone-950 → surface-1 → surface-2 → surface-3)
- [ ] No pure black (`#000`) or pure white (`#fff`) on backgrounds
- [ ] Glass morphism blur range 20–32px with correct border `rgba(255,255,255,0.08)`
- [ ] Module inner glow values match design spec
- [ ] Contrast ratios ≥ 4.5:1 (preferably 7:1) for all text
- [ ] Text halation applied to headings per module

**Target files:**
- `src/index.css` — root color tokens
- `components/wizards/` — wizard-specific module theming
- `components/tabs/` — tab screens with module context
- `components/shared/` — shared components inheriting module colors

---

### 2. Typography System
**Validates:** Font usage, optical sizing, spacing, line-height, text wrapping

**Checks:**
- [ ] Cormorant Garamond on h1–h3 with `font-variation-settings: "opsz" 64`
- [ ] IBM Plex Sans on body copy
- [ ] JetBrains Mono on data/numeric fields
- [ ] Heading letter-spacing `-0.025em`
- [ ] Body line-height `1.6` with `max-width: 68ch`
- [ ] `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs
- [ ] Font feature settings `tnum`, `onum` on numeric data
- [ ] No font size smaller than 14px (except micro-labels at 12px)

**Target files:**
- `src/index.css` — typography base
- `components/wizards/WizardFrame.tsx` — wizard heading treatment
- `components/tabs/DashboardTab.tsx` — dashboard typographic hierarchy

---

### 3. Spacing & Layout
**Validates:** 8pt grid, golden ratio scaling, wizard breathing room, asymmetric balance

**Checks:**
- [ ] All spacing increments follow 8pt grid (8, 12, 16, 24, 32, 52, 120px)
- [ ] Wizard top margin ≥ 120px (`space-void`)
- [ ] Wizard side padding uses `space-phi` (~52px calculated as `2rem * 1.618`)
- [ ] Full-screen wizards: 48–64px breathing margin all sides
- [ ] Asymmetric balance — weight toward "void side" (right/bottom)
- [ ] Card padding minimum 32px (`space-8`)
- [ ] Between-section spacing consistent at 24px (`space-6`)

**Target files:**
- `components/wizards/` — all wizard flows
- `components/shared/WizardFrame.tsx` — frame spacing
- `components/tabs/` — tab layout patterns

---

### 4. Motion & Animation
**Validates:** Spring presets, damping rules, stagger timing, reduced motion support

**Checks:**
- [ ] Spring damping ≥ 20 (never bouncy)
- [ ] Duration range 180–600ms for wizard transitions
- [ ] Crisis/grief flows use damping ≥ 28
- [ ] Correct spring preset per module (mind/body/shadow/spirit/micro)
- [ ] `useReducedMotion()` guard present on all animated components
- [ ] `AnimatePresence mode="wait"` on wizard step transitions
- [ ] Stagger children timing 0.07s with 0.1s delay
- [ ] Hover scale 1.02, active scale 0.96
- [ ] CSS easing `cubic-bezier(0.23, 1, 0.32, 1)` for entry animations

**Target files:**
- `components/wizards/` — wizard step transitions
- `components/shared/` — shared interactive components
- `hooks/` — animation utility hooks

---

### 5. Iconography
**Validates:** Sacred geometry usage, Lucide ban enforcement, stroke consistency

**Checks:**
- [ ] Zero Lucide icon imports (ESLint rule enforced)
- [ ] All icons use `SacredGeometryIcons` or `SacredNavIcons`
- [ ] Icon stroke width 1.5px uniform
- [ ] Icons use `stroke="currentColor"` (no hardcoded colors)
- [ ] Sizes: 20px default UI, 24px action, 16px inline
- [ ] Hover states use path morph via Framer variants (not just scale)
- [ ] Icon construction follows geometry principles (triangle/circle/line)

**Target files:**
- `components/shared/SacredGeometryIcons.tsx`
- `components/shared/SacredNavIcons.tsx`
- `components/wizards/` — wizard icon usage
- `components/tabs/` — tab navigation icons

---

### 6. Loading & Empty States
**Validates:** Generative geometry, no spinners, contemplative pacing, empty state language

**Checks:**
- [ ] Loading uses generative sacred geometry (not spinner widgets)
- [ ] Loading duration 8–24s (ceremonial slowness)
- [ ] Stroke-only geometry: 0.8–1.5px, opacity 0.2–0.5
- [ ] `@keyframes draw` with `stroke-dasharray` animation
- [ ] Empty states: single sentence + subtle module-accent glow
- [ ] No illustrated characters in empty states
- [ ] Shadow module loading includes Perlin noise overlay at 4%

**Target files:**
- `components/shared/LoadingFallback.tsx`
- `components/shared/EmptyState.tsx`
- `components/wizards/` — wizard-specific loading states

---

### 7. Interaction States
**Validates:** Hover, focus, active, error, success states

**Checks:**
- [ ] Hover: `scale(1.02)` + glow shadow
- [ ] Active: `scale(0.96)` with 100ms duration
- [ ] Focus-visible: 2px offset ring in module accent (not default blue)
- [ ] Error states use purple Shadow fade (never red)
- [ ] Success states: quiet halation pulse (no confetti, no bright green)
- [ ] Toast: bottom-center, exit slide-up
- [ ] Crisis flows: no auto-dismiss toasts
- [ ] All buttons use `transition: all 280ms cubic-bezier(0.23, 1, 0.32, 1)`

**Target files:**
- `components/shared/ToastContext.tsx`
- `src/index.css` — button and interaction base styles
- `components/wizards/` — wizard button states

---

### 8. Module Context System
**Validates:** Color switching, `data-module` attribute usage, accent consistency

**Checks:**
- [ ] `data-module="shadow|mind|body|spirit"` attribute present on module screens
- [ ] Module accent colors switch correctly based on context
- [ ] CSS custom properties (`--module-accent`, `--module-glow`) respond to module
- [ ] Glass morphism inner glow matches module
- [ ] Text halation matches module
- [ ] Spring preset matches module context
- [ ] Each module feels like "a different room in the same temple"

**Target files:**
- `components/tabs/ShadowToolsTab.tsx`
- `components/tabs/MindToolsTab.tsx`
- `components/tabs/BodyToolsTab.tsx`
- `components/tabs/SpiritToolsTab.tsx`
- `components/wizards/` — module-specific wizards

---

### 9. Wizard Experience Quality
**Validates:** Ritual pacing, ceremonial feel, breathing room, never form-like

**Checks:**
- [ ] Wizards never feel like forms (not clinic-style)
- [ ] Each step has intentional motion and breathing room
- [ ] Step transitions use `AnimatePresence mode="wait"`
- [ ] Draft persistence via `useWizardDraft` working correctly
- [ ] Back/forward navigation preserves state
- [ ] Insight generation step feels contemplative (not loading bar)
- [ ] No rushed pacing or aggressive "Next" button prominence
- [ ] Exit/cancel paths clearly available but not intrusive

**Target files:**
- `components/wizards/WizardFrame.tsx`
- `components/wizards/IFSWizard.tsx`
- `components/wizards/ThreeTwoOneWizard.tsx`
- `hooks/useWizardDraft.ts`

---

### 10. Accessibility
**Validates:** Keyboard navigation, screen reader support, ARIA labels, reduced motion

**Checks:**
- [ ] All interactive elements keyboard-accessible
- [ ] Focus-visible states clearly defined (not default browser blue)
- [ ] ARIA labels on icon-only buttons
- [ ] `alt` text on all images and decorative SVGs marked `aria-hidden="true"`
- [ ] Color contrast ≥ 4.5:1 (WCAG AA minimum)
- [ ] `useReducedMotion()` implemented and respected
- [ ] Skip-to-content link available
- [ ] Form inputs have associated `<label>` elements
- [ ] Error messages programmatically linked to inputs

**Target files:**
- `components/shared/` — all shared interactive components
- `components/wizards/` — wizard forms and inputs
- `App.tsx` — root accessibility structure

---

### 11. Anti-Pattern Detection
**Validates:** Avoidance of wellness clichés, SaaS genericism, crypto aesthetics

**Checks:**
- [ ] No soft pastels or rounded blob shapes (Headspace/Calm style)
- [ ] No neon-on-black or aggressive gradients (crypto/Web3 style)
- [ ] No sterile form-like layouts (therapy clinic UX)
- [ ] No generic SaaS dashboard patterns (Linear, Notion cards)
- [ ] No cheerful/startup-casual language
- [ ] No bright green success flash or confetti animations
- [ ] No illustrated characters or mascot elements

**Target files:**
- Visual inspection across all components

---

### 12. Performance & Technical Debt
**Validates:** Render performance, unnecessary re-renders, code duplication

**Checks:**
- [ ] Large lists virtualized (if any)
- [ ] Framer Motion animations use GPU-accelerated properties (transform, opacity)
- [ ] No inline style objects in render (use CSS or styled variants)
- [ ] Sacred geometry icons memoized where reused
- [ ] Wizard state management efficient (no excessive localStorage writes)
- [ ] No duplicate component implementations
- [ ] CSS custom properties used instead of hardcoded colors

**Target files:**
- All component directories
- Performance profiling via React DevTools

---

## Audit Methodology

### Phase 1: Automated Checks (1–2 hours)
- Run ESLint and verify no Lucide imports
- Grep for hardcoded colors (hex codes not in design tokens)
- Grep for `#000`, `#fff`, `#ffffff` in stylesheets
- Search for missing `useReducedMotion()` guards
- Verify all `data-module` attributes present

### Phase 2: Visual Inspection (3–4 hours)
- Screenshot key screens in each module
- Verify color accuracy against OKLCH spec
- Check surface stacking visibility
- Validate typography hierarchy
- Measure spacing against 8pt grid
- Test hover/focus/active states

### Phase 3: Interaction Testing (2–3 hours)
- Navigate through 3–5 representative wizards
- Test draft persistence and recovery
- Verify reduced motion behavior
- Test keyboard navigation flows
- Check toast and error state behavior
- Validate loading state appearance

### Phase 4: Cross-Module Consistency (1–2 hours)
- Compare Shadow vs Mind vs Body vs Spirit screens
- Verify module accent system working correctly
- Check that each module feels distinct yet cohesive
- Validate "different rooms, same temple" principle

### Phase 5: Report & Recommendations (2 hours)
- Prioritize findings by severity (critical, high, medium, low)
- Group by effort (quick wins vs multi-day fixes)
- Provide concrete code examples for fixes
- Include before/after mockups where helpful

---

## Success Criteria

An audit is complete when:
1. All 12 dimensions have been evaluated
2. Findings are documented with severity and effort estimates
3. Concrete recommendations with code examples are provided
4. Quick wins (< 1 hour fixes) are clearly identified
5. Visual evidence (screenshots, recordings) supports findings

## Deliverables

1. **Audit Report** (`docs/ui-ux-audit-report.md`) — comprehensive findings
2. **Quick Wins List** (`docs/ui-ux-quick-wins.md`) — prioritized 1-hour fixes
3. **Visual Evidence** (`docs/audit-screenshots/`) — annotated screenshots
4. **Code Samples** — inline in report with before/after examples

---

## Next Steps

After reviewing this plan:
1. Confirm audit scope and priorities
2. Execute Phase 1 (Automated Checks)
3. Proceed through remaining phases
4. Deliver report with actionable recommendations
