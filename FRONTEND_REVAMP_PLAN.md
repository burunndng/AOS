# Aura OS Frontend Revamp Plan - Focused Edition

**Goal**: Fix critical design system issues without overhaul. High impact, minimal risk.

**Timeline**: 1-2 weeks of focused work

**Scope**: 5 core improvements that address 80% of the problems

---

## The Problem (Summary)

- **156 inline styles** scattered across components (maintenance nightmare)
- **Module colors don't work** - all 4 modules look identical (UX confusion)
- **Accessibility is minimal** - only 23 aria attributes across 78 components (compliance risk)
- **No reusable button/heading components** - dozens of repeated style patterns
- **Theme is fragmented** - styling rules in 3 different places

**Impact on users**: Confusing interface, missed visual cues about module identity, accessibility barriers

---

## Phase 1: Foundation (Days 1-3)

### 1A: Create `design-tokens.ts`
**What**: Single source of truth for design values

```typescript
// design-tokens.ts
export const colors = {
  neutral: {
    950: '#0a0a0a',
    900: '#1a1a1a',
    800: '#2d2d2d',
    // ... etc
  },
  modules: {
    mind: { primary: '#3b82f6', bg: 'rgb(30 58 138 / 0.2)', border: 'rgb(59 130 246 / 0.3)' },
    shadow: { primary: '#a855f7', bg: 'rgb(88 28 135 / 0.2)', border: 'rgb(168 85 247 / 0.3)' },
    body: { primary: '#10b981', bg: 'rgb(5 46 22 / 0.2)', border: 'rgb(16 185 129 / 0.3)' },
    spirit: { primary: '#f59e0b', bg: 'rgb(78 22 0 / 0.2)', border: 'rgb(245 158 11 / 0.3)' }
  }
};

export const shadows = {
  sm: '0 4px 12px rgba(0,0,0,0.4)',
  md: '0 4px 24px rgba(0,0,0,0.6)',
  lg: '0 8px 32px rgba(0,0,0,0.8)'
};

export const spacing = {
  xs: '4px', sm: '8px', md: '12px', lg: '16px', xl: '24px', '2xl': '32px'
};
```

**Files changed**: 1 new file
**Time**: 2-3 hours

---

### 1B: Create `utils/styles.ts`
**What**: Extract the 5 most-duplicated style patterns

```typescript
// utils/styles.ts
export const cardClasses = {
  base: 'bg-slate-800/50 border border-slate-700/80 rounded-lg p-6',
  hover: 'hover:border-accent/50 hover:shadow-lg transition-all duration-300',
  glass: 'backdrop-blur-sm bg-neutral-900/30',
};

export const buttonClasses = {
  primary: 'bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-md transition-colors',
  secondary: 'bg-slate-800/50 hover:bg-slate-700/50 text-white px-4 py-2 rounded-md',
};

export const flexCenter = 'flex items-center justify-center';
export const flexBetween = 'flex items-center justify-between';

export const getModuleClasses = (module: 'mind' | 'shadow' | 'body' | 'spirit') => {
  const moduleColors = {
    mind: 'text-blue-400 bg-blue-900/20 border-blue-500/30',
    shadow: 'text-purple-400 bg-purple-900/20 border-purple-500/30',
    body: 'text-green-400 bg-green-900/20 border-green-500/30',
    spirit: 'text-amber-400 bg-amber-900/20 border-amber-500/30',
  };
  return moduleColors[module];
};
```

**Files changed**: 1 new file + update ~20 components to use these instead of inline styles
**Time**: 4-5 hours

---

### 1C: Create `Button.tsx` and `Heading.tsx`
**What**: Reusable base components

```typescript
// components/shared/Button.tsx
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = ({ variant = 'primary', size = 'md', className = '', ...props }: ButtonProps) => {
  const baseClasses = 'rounded-md transition-colors font-medium';
  const variants = {
    primary: 'bg-slate-700 hover:bg-slate-600 text-white',
    secondary: 'bg-slate-800/50 hover:bg-slate-700/50 text-white',
    ghost: 'hover:bg-slate-800/30 text-slate-300 hover:text-white'
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
};

// components/shared/Heading.tsx
interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level: 1 | 2 | 3 | 4;
  module?: 'mind' | 'shadow' | 'body' | 'spirit';
}

export const Heading = ({ level, module, className = '', ...props }: HeadingProps) => {
  const baseClass = 'font-mono font-bold text-slate-100';
  const sizes = {
    1: 'text-4xl md:text-5xl',
    2: 'text-3xl md:text-4xl',
    3: 'text-2xl md:text-3xl',
    4: 'text-xl md:text-2xl'
  };

  const moduleColors = {
    mind: 'text-blue-400',
    shadow: 'text-purple-400',
    body: 'text-green-400',
    spirit: 'text-amber-400',
  };

  const Tag = `h${level}` as const;
  return (
    <Tag
      className={`${baseClass} ${sizes[level]} ${module ? moduleColors[module] : ''} ${className}`}
      {...props}
    />
  );
};
```

**Files changed**: 2 new files + update imports in 15+ components
**Time**: 3-4 hours

---

## Phase 2: Visual Identity (Days 4-7)

### 2A: Implement Module Color System
**What**: Give each module distinct visual identity

**Update `theme.ts`**:
```typescript
modules: {
  mind: {
    primary: 'blue-400',
    primaryHex: '#3b82f6',
    bg: 'bg-blue-900/20',
    border: 'border-blue-500/30',
    text: 'text-blue-400',
    gradient: 'from-blue-900 to-blue-800'
  },
  shadow: {
    primary: 'purple-400',
    primaryHex: '#a855f7',
    bg: 'bg-purple-900/20',
    border: 'border-purple-500/30',
    text: 'text-purple-400',
    gradient: 'from-purple-900 to-purple-800'
  },
  body: {
    primary: 'emerald-400',
    primaryHex: '#10b981',
    bg: 'bg-emerald-900/20',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
    gradient: 'from-emerald-900 to-emerald-800'
  },
  spirit: {
    primary: 'amber-400',
    primaryHex: '#fbbf24',
    bg: 'bg-amber-900/20',
    border: 'border-amber-500/30',
    text: 'text-amber-400',
    gradient: 'from-amber-900 to-amber-800'
  }
}
```

**Update components** (MindToolsTab, ShadowToolsTab, BodyToolsTab, SpiritToolsTab):
- Replace neutral-400 icon colors with module-specific colors
- Update card borders from neutral-700 to module-specific borders
- Update section headers to use module colors

**Example change**:
```tsx
// BEFORE
<Icon className="text-neutral-400" />

// AFTER
<Icon className={getModuleTheme('mind').text} /> // text-blue-400
```

**Files changed**: 8-10 components
**Time**: 4-5 hours

---

### 2B: Add Accessibility Baseline
**What**: Add ARIA labels and focus indicators where missing

**Create `focus-indicators.css`**:
```css
button:focus-visible,
a:focus-visible,
[role="button"]:focus-visible {
  outline: 2px solid #60a5fa;
  outline-offset: 2px;
}
```

**Add ARIA labels** to major interactive elements:
```tsx
// Before
<button onClick={() => setIsOpen(true)}>Start</button>

// After
<button
  onClick={() => setIsOpen(true)}
  aria-label="Start practice session"
>
  Start
</button>
```

**Add to key components**:
- All buttons (aria-label for icon-only buttons)
- Tab navigation (role="tablist", role="tab", aria-selected)
- Modals (role="dialog", aria-labelledby)
- Cards (role="region", aria-label for context)

**Files changed**: 15-20 components
**Time**: 3-4 hours

---

## Phase 1 Deliverables

✅ Single source of truth for design tokens (`design-tokens.ts`)
✅ Reusable utility classes (`utils/styles.ts`)
✅ Base Button and Heading components
✅ 20% reduction in inline styles
✅ Each module visually distinct (blue/purple/green/amber)
✅ Accessibility baseline (ARIA labels, focus indicators)

---

## What This Fixes

| Issue | Before | After |
|-------|--------|-------|
| Inline styles | 156 scattered | 50-60 (extracted) |
| Module confusion | All look the same | Each has distinct color |
| Button consistency | 8+ variations | 1 Button component |
| Accessibility | 23 aria attrs | 100+ aria attrs |
| Design consistency | Fragmented | 80% centralized |

---

## What This Does NOT Do

- Doesn't migrate Tailwind from CDN (lower priority)
- Doesn't consolidate theme.ts + index.html (minor benefit)
- Doesn't create Storybook (nice to have, not essential)
- Doesn't redesign wizards or complex components
- Doesn't change color scheme (uses existing palette + new module colors)

---

## Implementation Roadmap

**Day 1**: Create design-tokens.ts + utils/styles.ts
**Day 2**: Create Button.tsx + Heading.tsx, update 20 components
**Day 3**: Finish Phase 1, test build
**Day 4-5**: Update MindToolsTab, ShadowToolsTab, BodyToolsTab, SpiritToolsTab
**Day 6-7**: Add ARIA labels + focus indicators, test accessibility
**Day 8**: Code review, final polish, commit

---

## Files to Create

1. `/design-tokens.ts` - Design system constants
2. `/utils/styles.ts` - Reusable style utilities
3. `/components/shared/Button.tsx` - Button component
4. `/components/shared/Heading.tsx` - Heading component

## Files to Modify

- `theme.ts` - Update module colors
- `/components/tabs/MindToolsTab.tsx` - Apply module colors
- `/components/tabs/ShadowToolsTab.tsx` - Apply module colors
- `/components/tabs/BodyToolsTab.tsx` - Apply module colors
- `/components/tabs/SpiritToolsTab.tsx` - Apply module colors
- 15-20 other components - Replace inline styles with utility functions

## Expected Impact

**Developer Experience**:
- 30% less styling code duplication
- Clear patterns for new components
- Easier onboarding

**User Experience**:
- Each module immediately recognizable by color
- Keyboard navigation works smoothly
- Better accessibility compliance

**Codebase Health**:
- Single source of truth for design
- Easier to maintain consistent styling
- Foundation for future design improvements

---

## Success Criteria

- [ ] All 4 modules have distinct accent colors
- [ ] Button component used in 80%+ of button instances
- [ ] Zero console warnings about focus indicators
- [ ] Build passes with no errors
- [ ] Accessibility audit: WCAG AA on critical paths
- [ ] Code review approved

