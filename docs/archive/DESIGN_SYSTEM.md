# AOS Design System
**Version**: 1.0 | **Last Updated**: January 6, 2026 | **Status**: Active

---

## Table of Contents
1. [Quick Reference](#quick-reference)
2. [Color System](#color-system)
3. [Typography](#typography)
4. [Spacing](#spacing)
5. [Shadows & Depth](#shadows--depth)
6. [Components](#components)
7. [Responsive Design](#responsive-design)
8. [Accessibility](#accessibility)
9. [Animation](#animation)

---

## Quick Reference

### File Locations
- **Theme Configuration**: `theme.ts` - All design tokens & utilities
- **CSS Animations**: `index.css` - Keyframes and global styles
- **Types**: `types.ts` - TypeScript interfaces
- **Components**: `src/components/` - React components

### Key Exports
```typescript
// Color & styling
import { theme, colors } from './theme.ts';
import { spacingClasses, typography, touchTargets } from './theme.ts';
import { getCardClasses, getModuleTheme, getGradientText } from './theme.ts';

// Usage example
<div className={getCardClasses('mind')} />
<h1 className={typography.h1}>Page Title</h1>
<button className={spacingClasses.buttonPadding}>Click</button>
```

---

## Color System

### Module Color Palette
The design uses 4 semantic modules, each with a distinct color for visual clarity:

| Module | Primary Color | Hex | Usage | Contrast Ratio | WCAG AA | WCAG AAA |
|--------|---------------|-----|-------|-----------------|---------|----------|
| **Mind** | Cyan | #22d3ee | Intellectual/Clarity concepts | 10.2:1 | ✓ | ✓ |
| **Shadow** | Purple | #c084fc | Mystery/Subconscious work | 7.8:1 | ✓ | ✗ |
| **Body** | Orange | #fb923c | Physical/Vitality practices | 6.1:1 | ✓ | ✗ |
| **Spirit** | Yellow | #facc15 | Transcendence/Unity concepts | 13.5:1 | ✓ | ✓ |

**Base Colors**:
- Background: `#0a0a0f` (neutral-950, deep black)
- Text Primary: `#f5f5f5` (neutral-50, bright white)
- Text Secondary: `#a3a3a3` (neutral-400, medium gray)
- Borders: `rgba(64, 64, 64, 0.3)` (subtle dark gray)

### CSS Variables

All colors are available as CSS variables in `:root`:

```css
/* Module Colors */
--mind-primary: #22d3ee;
--mind-secondary: #0ea5e9;
--mind-glow: rgba(34, 211, 238, 0.25);
--mind-border: rgba(34, 211, 238, 0.3);
--mind-border-hover: rgba(34, 211, 238, 0.6);

--shadow-primary: #c084fc;
--shadow-secondary: #a855f7;
--shadow-glow: rgba(192, 132, 252, 0.25);
--shadow-border: rgba(192, 132, 252, 0.3);
--shadow-border-hover: rgba(192, 132, 252, 0.6);

--body-primary: #fb923c;
--body-secondary: #f97316;
--body-glow: rgba(251, 146, 60, 0.25);
--body-border: rgba(251, 146, 60, 0.3);
--body-border-hover: rgba(251, 146, 60, 0.6);

--spirit-primary: #facc15;
--spirit-secondary: #14b8a6;
--spirit-glow: rgba(250, 204, 21, 0.25);
--spirit-border: rgba(250, 204, 21, 0.3);
--spirit-border-hover: rgba(250, 204, 21, 0.6);

/* Base Colors */
--bg-deep: #0a0a0f;
--bg-elevated: #14141f;
--bg-card: #1a1a24;
--border-base: rgba(64, 64, 64, 0.3);
--border-hover: rgba(115, 115, 115, 0.5);
```

### Using Module Colors

```tsx
// Using theme helper
import { getModuleTheme } from './theme.ts';

const mindTheme = getModuleTheme('mind');
<div style={{ borderColor: mindTheme.primary }}>
  Mental practice card
</div>

// Using CSS variables directly
<div style={{ color: 'var(--mind-primary)' }}>
  Mind module text
</div>

// Using Tailwind classes
<div className="text-cyan-400 border-b-4 border-cyan-500/30">
  Mind content
</div>
```

---

## Typography

### Scale & Sizing

The typography system uses a responsive 3-tier scale (mobile, tablet, desktop) to ensure readability across all devices.

| Element | Mobile | Tablet | Desktop | Weight | Leading | Letter Spacing |
|---------|--------|--------|---------|--------|---------|-----------------|
| **h1** | 24px | 28px | 36px | Bold (600) | 1.2 | -0.02em |
| **h2** | 20px | 24px | 28px | Semibold (600) | 1.2 | -0.02em |
| **h3** | 18px | 20px | 24px | Semibold (600) | 1.2 | -0.02em |
| **h4** | 16px | 18px | 20px | Medium (500) | 1.3 | -0.015em |
| **h5** | 14px | 16px | 18px | Medium (500) | 1.3 | -0.015em |
| **h6** | 12px | 14px | 16px | Medium (500) | 1.4 | -0.01em |
| **Body** | 14px | 16px | 16px | Normal (400) | 1.6 | -0.01em |
| **Body Small** | 12px | 14px | 14px | Normal (400) | 1.5 | 0em |
| **Body Large** | 16px | 18px | 18px | Normal (400) | 1.6 | -0.01em |
| **Label** | 12px | 14px | 14px | Medium (500) | 1.4 | 0em |
| **Caption** | 12px | 12px | 12px | Normal (400) | 1.4 | 0em |

### Font Families

```css
/* IBM Plex Sans - Main body text */
--font-sans: 'IBM Plex Sans', system-ui, sans-serif;

/* Cormorant Garamond - Headings (serif, sophisticated) */
--font-serif: 'Cormorant Garamond', serif;

/* JetBrains Mono - Code blocks */
--font-mono: 'JetBrains Mono', monospace;
```

### Usage Examples

```tsx
import { typography } from './theme.ts';

// Using predefined classes
<h1 className={typography.h1}>Page Title</h1>
<p className={typography.body}>Body text paragraph.</p>
<p className={typography.caption}>Small caption text</p>

// Using CSS directly
<h2 style={{
  fontSize: '1.5rem',
  fontFamily: 'Cormorant Garamond',
  fontWeight: 600,
  letterSpacing: '-0.02em'
}}>
  Custom heading
</h2>
```

### Typography Guidelines

1. **Headings** always use Cormorant Garamond (serif)
2. **Body text** uses IBM Plex Sans (sans-serif)
3. **Code** uses JetBrains Mono
4. **Maximum line length**: 65-75 characters for readability
5. **Minimum font size**: 12px (for captions), never smaller
6. **Text hierarchy**: Use color, weight, and size together

---

## Spacing

### Spacing Scale

A systematic scale ensures consistent spacing throughout the UI. All values are in REM (relative to 16px base):

```typescript
xs:  0.25rem (4px)
sm:  0.5rem  (8px)
md:  0.75rem (12px)
lg:  1rem    (16px)
xl:  1.5rem  (24px)
2xl: 2rem    (32px)
```

### Component Spacing

**Cards**:
- Desktop: `p-6` (24px padding)
- Tablet: `sm:p-5` (20px padding)
- Mobile: `p-4` (16px padding)

**Modal/Dialog**:
- All sizes: `p-4 sm:p-6` (responsive)

**Sections**:
- Desktop: `space-y-6` (24px between items)
- Tablet: `sm:space-y-5` (20px between items)
- Mobile: `space-y-4` (16px between items)

**Buttons**:
- Standard: `px-4 py-2.5` (padding)
- Small: `px-3 py-2`
- Large: `px-6 py-3`

**Container**:
- Standard: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Narrow: `max-w-4xl mx-auto px-4 sm:px-6`

### Usage Examples

```tsx
import { spacingClasses, mobileSpacing } from './theme.ts';

// Predefined spacing
<div className={spacingClasses.card}>Card content</div>
<div className={spacingClasses.section}>
  <div>Item 1</div>
  <div>Item 2</div>
</div>

// Responsive spacing
<div className={`${mobileSpacing.cardMobile} ${mobileSpacing.cardTablet} ${mobileSpacing.cardDesktop}`}>
  Content with responsive padding
</div>

// Manual Tailwind classes
<div className="p-4 sm:p-5 lg:p-6">Responsive padding</div>
<div className="space-y-4 sm:space-y-5 lg:space-y-6">
  <item />
  <item />
</div>
```

---

## Shadows & Depth

### Shadow Scale

Used to create visual hierarchy and depth. Applied consistently across card, button, and modal components.

| Depth | Usage | CSS Value |
|-------|-------|-----------|
| **Small** | Subtle UI elements, subtle elevation | `0 2px 8px rgba(0, 0, 0, 0.4)` |
| **Medium** | Standard cards, inputs | `0 8px 32px rgba(0, 0, 0, 0.7)` |
| **Large** | Elevated cards, drawers | `0 16px 48px rgba(0, 0, 0, 0.9)` |
| **Glow** | Atmospheric glow effect | `0 0 24px rgba(255, 255, 255, 0.03)` |

### Module-Specific Glows

Each module has a color-specific glow for hover states:

```css
/* Mind Module Glow */
--mind-glow: rgba(34, 211, 238, 0.25);
box-shadow: 0 16px 48px rgba(0, 0, 0, 0.9), 0 0 32px var(--mind-glow);

/* Shadow Module Glow */
--shadow-glow: rgba(192, 132, 252, 0.25);
box-shadow: 0 16px 48px rgba(0, 0, 0, 0.9), 0 0 32px var(--shadow-glow);
```

### Usage

```tsx
import { effects } from './theme.ts';

<div className={effects.shadowMedium}>Card with medium shadow</div>
<div className={`${effects.glass} ${effects.shadowLarge}`}>
  Glass card with large shadow
</div>

// Or using CSS directly
<div style={{
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.7), inset 0 1px 1px rgba(255, 255, 255, 0.03)'
}}>
  Card with glass effect
</div>
```

---

## Components

### Card Classes

**Base Glass Card**:
```tsx
<div className={getCardClasses()}>
  Content with neutral border
</div>
```

**Module-Specific Accent Card**:
```tsx
<div className={getCardClasses('mind')}>
  Cyan border for Mind module
</div>

<div className={getCardClasses('shadow')}>
  Purple border for Shadow module
</div>
```

### Button Standards

All buttons must meet WCAG 2.1 AA compliance with **minimum 44x44px touch targets**.

**Button Variants**:
- **Primary**: `bg-neutral-800/80 hover:bg-neutral-700/90` + border
- **Secondary**: `bg-neutral-900/40 hover:bg-neutral-800/60` + border
- **Ghost**: `bg-transparent` + transparent border, appears on hover

**Button Sizing**:
- **Small**: `min-h-[36px] px-3 py-1.5`
- **Medium**: `min-h-[44px] px-4 py-2` (default, meets touch target)
- **Large**: `min-h-[48px] px-6 py-3`

### Focus States

All interactive elements must have visible focus indicators for keyboard navigation:

```css
button:focus-visible,
a:focus-visible,
[role="button"]:focus-visible {
  outline: 2px solid rgba(192, 132, 252, 0.8);
  outline-offset: 2px;
  border-radius: 0.375rem;
}
```

---

## Responsive Design

### Breakpoints

The design uses Tailwind's standard breakpoints with mobile-first approach:

| Breakpoint | Width | Typical Device |
|-----------|-------|-----------------|
| `mobile` | 320px–639px | Small phones |
| `sm` | 640px | Tablets, large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Laptops, desktops |
| `xl` | 1280px | Large desktops |
| `2xl` | 1536px | Extra large screens |

### Mobile-First Approach

Write styles for mobile first, then use Tailwind prefixes for larger screens:

```tsx
// Good: Mobile-first
<div className="text-sm sm:text-base lg:text-lg">
  Mobile text, scales up on larger screens
</div>

// Good: Responsive padding
<div className="p-4 sm:p-5 lg:p-6">
  Padding adapts to screen size
</div>

// Avoid: Desktop-first (not mobile-optimized)
<div className="text-lg sm:text-sm">❌ Wrong direction</div>
```

### Grid Responsiveness

```tsx
// Auto-responsive grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <Card />
  <Card />
  <Card />
</div>

// Grid with explicit columns
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {items.map(item => <Item key={item.id} {...item} />)}
</div>
```

### Touch Target Sizing on Mobile

All interactive elements must be **at least 44x44px** to meet WCAG 2.1 AA standards:

```tsx
import { touchTargets } from './theme.ts';

// Standard button
<button className={touchTargets.buttonBase}>Standard Button</button>

// Icon-only button (square 44x44px)
<button className={touchTargets.iconButton}>
  <IconComponent />
</button>

// List item (minimum height 44px)
<div className={touchTargets.listItem}>List item with 44px height</div>
```

---

## Accessibility

### Color Contrast

All text must meet **WCAG 2.1 AA** standards minimum:

- **Primary text** (`neutral-50` on `#0a0a0f`): 15.8:1 ratio ✓ WCAG AAA
- **Secondary text** (`neutral-400` on `#0a0a0f`): 5.2:1 ratio ✓ WCAG AA (body text only)
- **Module colors**: All safe for body text at 14px+

**Rule**: Don't use `neutral-400` for body text smaller than 14px. Use `neutral-300` or lighter.

### Keyboard Navigation

1. **Tab order** must be logical and follow visual flow
2. **Focus indicators** are always visible (purple outline at 2px offset)
3. **Escape key** closes modals and dropdowns
4. **Enter key** submits forms and activates buttons
5. **Arrow keys** navigate within tabs and select lists

### Screen Reader Support

```tsx
// Modal with proper ARIA
<div role="dialog" aria-modal="true" aria-labelledby="dialog-title">
  <h2 id="dialog-title">Modal Title</h2>
  Content
</div>

// Icon-only button with label
<button aria-label="Close dialog">×</button>

// Form with associated label
<label htmlFor="email">Email Address</label>
<input id="email" type="email" />

// List with semantic markup
<nav aria-label="Main navigation">
  <ul>
    <li><a href="/">Home</a></li>
  </ul>
</nav>
```

### Reduced Motion

Users who prefer reduced motion get instant feedback without animations:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Animation

### Animation Timing

Standard durations for consistency:

- **Fast**: `0.3s` - Feedback animations (hover, focus)
- **Normal**: `0.5s–0.7s` - Page transitions, card entrance
- **Slow**: `0.8s–1.0s` - Background, continuous animations

### Animation Library

Predefined animations in `index.css`:

| Animation | Duration | Purpose |
|-----------|----------|---------|
| `fadeIn` | 0.6s | Fade in entrance |
| `fadeInUp` | 0.7s | Fade in from below |
| `slideInRight` | 0.6s | Slide in from left |
| `popIn` | 0.4s | Pop in with scale |
| `glowPulse` | 4s | Continuous glow effect |
| `shimmer` | 3s | Shimmer/loading effect |
| `float` | 6s | Floating animation |
| `bounce` | 0.8s | Bounce effect |
| `breathe` | 4s | Breathing scale effect |

### Usage

```tsx
// Using predefined animation classes
<div className="animate-fade-in-up">
  Fades in and slides up
</div>

<div className="animate-glow-pulse">
  Continuous glow pulse
</div>

// Using transition utility
<button className="transition-all duration-300 hover:scale-105">
  Scale on hover
</button>

// Conditional animation
<div className={isLoading ? 'animate-shimmer' : ''}>
  Content
</div>
```

---

## Best Practices

### Do's ✓

- Use `getCardClasses()` for consistent card styling
- Use typography utilities for all text
- Use spacing utilities from `spacingClasses`
- Use module colors for semantically related content
- Test focus states with keyboard navigation
- Test on mobile devices (44px touch targets)
- Prefer animations for feedback, not distraction

### Don'ts ✗

- Don't hardcode color values; use CSS variables or theme utilities
- Don't create custom button styles; use existing variants
- Don't make touch targets smaller than 44x44px
- Don't override spacing with inline styles
- Don't use animations excessively (can be overwhelming)
- Don't forget focus states for accessibility
- Don't assume users can see animations (respect `prefers-reduced-motion`)

---

## Example Components

### Card with Module Color

```tsx
import { getCardClasses, typography } from './theme.ts';

export function PracticeCard({ title, module, description }) {
  return (
    <div className={getCardClasses(module)}>
      <h3 className={typography.h3}>{title}</h3>
      <p className={typography.body}>{description}</p>
    </div>
  );
}
```

### Button with Proper Touch Target

```tsx
import { touchTargets, theme } from './theme.ts';

export function ActionButton({ onClick, children, variant = 'primary' }) {
  return (
    <button
      onClick={onClick}
      className={`${touchTargets.buttonBase} ${theme.button[variant]}`}
    >
      {children}
    </button>
  );
}
```

### Responsive Grid Layout

```tsx
export function CardGrid({ items }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map(item => (
        <Card key={item.id} {...item} />
      ))}
    </div>
  );
}
```

---

## Contributing to Design System

When adding new styles or components:

1. **Check if it exists** - Review existing utilities in `theme.ts` and `index.css`
2. **Use existing tokens** - Leverage color variables, spacing scale, typography
3. **Follow naming conventions** - Use module colors and semantic class names
4. **Test accessibility** - Ensure 44x44px touch targets, proper focus states
5. **Test responsiveness** - Verify mobile, tablet, and desktop layouts
6. **Document usage** - Add examples to this guide if it's a new pattern

---

## Questions?

For design system questions or to propose improvements:
1. Check this document first
2. Review `theme.ts` for available utilities
3. Look at existing components in `src/components/` for examples
4. Create an issue if you find inconsistencies

---

**Last Updated**: January 6, 2026
**Maintained by**: Design Team
