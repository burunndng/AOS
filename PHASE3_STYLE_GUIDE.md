# Phase 3: Button, Form, Icon & Spacing Standards

## New CSS Utilities (Available in index.css)

### Button Size Standards
Use these classes for consistent button sizing:

```typescript
// Primary button (large CTAs)
<button className="btn-primary btn-luminous">...</button>  // py-3 px-6 rounded-xl

// Secondary button (standard actions)
<button className="btn-secondary">...</button>  // py-2 px-4 rounded-lg

// Small button (compact actions)
<button className="btn-small">...</button>  // py-1 px-3 rounded-md
```

### Form Input Standard
For consistent form styling:

```typescript
// Standard input/textarea
<input className="input-standard" placeholder="..." />
<textarea className="input-standard" />
<select className="input-standard" />

// Base styling: bg-neutral-800, border-neutral-700, rounded-lg, p-3
// Focus state: ring-2 ring-accent/50, border-accent
// Disabled state: opacity-50
```

### Icon Size Scale
Standardized icon sizing:

```typescript
// Extra small (16px) - breadcrumbs, compact badges
<Icon className="icon-xs" />

// Small (24px) - standard button icons, form icons
<Icon className="icon-sm" />

// Medium (32px) - section headers, emphasis icons
<Icon className="icon-md" />

// Large (48px) - hero sections, prominently featured icons
<Icon className="icon-lg" />

// Or use size prop: size={16}, size={24}, size={32}, size={48}
```

## Spacing Standards (Already Enforced)

### Vertical Spacing
- **Major sections**: `mb-8` (2rem) - between main content blocks
- **Medium sections**: `mb-6` (1.5rem) - between subsections
- **Minor spacing**: `mb-4` (1rem) - within sections

### Padding
- **Card/modal padding**: `p-6` (24px) - standard container padding
- **Compact padding**: `p-4` (16px) - dense sections
- **Dense padding**: `p-3` (12px) - form inputs, tight sections

### Grid/Flex Gaps
- **Tight grid**: `gap-4` (1rem) - compact layouts
- **Loose grid**: `gap-6` (1.5rem) - spacious layouts

## Current Usage Statistics

### Buttons
- Primary (py-3 px-6): Most CTAs
- Secondary (py-2 px-4): Dialog actions
- Small (py-1 px-3): Compact buttons
✅ **Status**: Mostly consistent, utilities ready for new components

### Form Inputs
- Pattern: `bg-neutral-800 border border-neutral-700 rounded-lg p-3`
- Focus: `focus:ring-2 focus:ring-accent focus:border-accent`
✅ **Status**: Good consistency, `.input-standard` utility available

### Icons
- Small (16-24px): Most common (50+ instances)
- Medium (32px): Section headers (12+ instances)
- Large (48px): Hero sections (rare)
✅ **Status**: Scattered sizing, new scale available for standardization

### Spacing
- Major sections: Mostly `mb-8` ✅
- Card padding: Mostly `p-6` ✅
- Grid gaps: Mostly `gap-4` or `gap-6` ✅
✅ **Status**: High consistency already achieved

## Phase 3 Completion Status

| Component | Status | Next Step |
|-----------|--------|-----------|
| Button sizes | ✅ Documented | Apply in new wizards |
| Form inputs | ✅ Documented | Apply in new forms |
| Icon scale | ✅ Documented | Standardize existing icons |
| Spacing | ✅ Verified | Maintain current pattern |

## Recommendations for New Code

1. **Always use new utility classes** for buttons, forms, icons
2. **Follow spacing scale** consistently
3. **Test responsive behavior** - all utilities are mobile-friendly
4. **Reference this guide** when building new wizards

---

**Generated**: Phase 3 Polish  
**Status**: Standards documented, utilities ready for adoption
