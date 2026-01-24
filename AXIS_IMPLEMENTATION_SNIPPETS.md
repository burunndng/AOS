# AXIS Premium Oracle Design - Implementation Code Snippets

Ready-to-use code for implementing the premium indigo oracle aesthetic.

---

## 1. CSS Variables (Add to `index.css` `:root`)

```css
:root {
  /* AXIS Oracle Theme - Indigo */
  --axis-primary: #4f46e5;        /* Deep Indigo */
  --axis-secondary: #818cf8;      /* Indigo Light */
  --axis-tertiary: #7c3aed;       /* Violet */
  --axis-glow: rgba(99, 102, 241, 0.25);
  --axis-border: rgba(99, 102, 241, 0.2);
  --axis-border-hover: rgba(99, 102, 241, 0.5);
  --axis-bg-subtle: rgba(99, 102, 241, 0.05);
  --axis-bg-light: rgba(99, 102, 241, 0.1);

  /* AXIS Shadows */
  --axis-shadow-sm: 0 4px 12px rgba(79, 70, 229, 0.1);
  --axis-shadow-md: 0 8px 24px rgba(79, 70, 229, 0.15);
  --axis-shadow-lg: 0 12px 32px rgba(79, 70, 229, 0.2);
  --axis-shadow-focus: 0 0 0 2px rgba(99, 102, 241, 0.5);
}
```

---

## 2. Keyframe Animations (Add to `index.css`)

```css
/* AXIS Oracle Animations */

@keyframes axisGlowPulse {
  0%, 100% {
    box-shadow: 0 0 8px rgba(99, 102, 241, 0.1);
  }
  50% {
    box-shadow: 0 0 16px rgba(99, 102, 241, 0.25);
  }
}

@keyframes axisSlideInContext {
  from {
    opacity: 0;
    transform: translateY(-8px);
    border-color: transparent;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    border-color: var(--axis-border);
  }
}

@keyframes axisFillDot {
  from {
    transform: scale(0.4);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes axisBreatheGlow {
  0%, 100% {
    box-shadow: 0 0 8px rgba(99, 102, 241, 0.1);
  }
  50% {
    box-shadow: 0 0 16px rgba(99, 102, 241, 0.25);
  }
}

/* Tailwind-friendly class names */
.animate-axis-glow-pulse {
  animation: axisGlowPulse 4s ease-in-out infinite;
}

.animate-axis-slide-in-context {
  animation: axisSlideInContext 500ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.animate-axis-fill-dot {
  animation: axisFillDot 300ms ease-out;
}

.animate-axis-breathe-glow {
  animation: axisBreatheGlow 4s ease-in-out infinite;
}
```

---

## 3. AXIS Theme Export (Add to `theme.ts`)

```typescript
// AXIS Oracle Theme Module
export const axisModule = {
  primary: 'indigo-600',
  primaryHex: '#4f46e5',
  secondary: 'indigo-400',
  secondaryHex: '#818cf8',
  tertiary: 'violet-600',

  // Backgrounds
  backgrounds: {
    base: 'bg-slate-900/50',
    elevated: 'bg-slate-800/60',
    subtle: 'bg-indigo-500/5',
    light: 'bg-indigo-500/10',
    card: 'bg-slate-900 border border-indigo-600/30',
  },

  // Borders
  borders: {
    base: 'border-indigo-600/30',
    hover: 'hover:border-indigo-500/60',
    focus: 'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-400/30',
    subtle: 'border-indigo-600/20',
  },

  // Text Colors
  text: {
    primary: 'text-indigo-50',
    secondary: 'text-indigo-400',
    muted: 'text-slate-400',
    header: 'text-indigo-100',
  },

  // Shadows
  shadows: {
    sm: 'shadow-[0_4px_12px_rgba(79,70,229,0.1)]',
    md: 'shadow-[0_8px_24px_rgba(79,70,229,0.15)]',
    lg: 'shadow-[0_12px_32px_rgba(79,70,229,0.2)]',
    focus: 'shadow-[0_0_0_2px_rgba(99,102,241,0.5)]',
  },

  // Button Styles
  button: {
    primary: `
      bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700
      text-indigo-50 font-serif text-lg
      border border-indigo-500/30 hover:border-indigo-500/60
      shadow-lg shadow-indigo-600/20 hover:shadow-xl hover:shadow-indigo-600/30
      hover:scale-[1.02] active:scale-95
      disabled:opacity-50 disabled:cursor-not-allowed
      transition-all duration-300
      focus-visible:ring-2 focus-visible:ring-indigo-400/50
    `,
    secondary: `
      bg-indigo-500/10 hover:bg-indigo-500/20 active:bg-indigo-500/30
      text-indigo-300 hover:text-indigo-100
      border border-indigo-500/30 hover:border-indigo-500/60
      transition-all duration-300
      focus-visible:ring-2 focus-visible:ring-indigo-400/50
    `,
    small: `
      px-3 py-2 min-h-[36px]
      text-sm font-medium
    `,
    medium: `
      px-4 py-2.5 min-h-[44px]
      text-base font-medium
    `,
    large: `
      px-6 py-3 min-h-[48px]
      text-lg font-serif
    `,
  },

  // Input Styles
  input: {
    base: `
      w-full px-4 py-3
      bg-slate-900/50 border border-indigo-600/30
      text-slate-100 placeholder-slate-600
      rounded-lg
      focus:border-indigo-500 focus:ring-2 focus:ring-indigo-400/30
      focus:shadow-lg focus:shadow-indigo-600/20
      outline-none
      transition-all duration-200
      text-sm
    `,
    label: `
      block text-sm font-serif text-indigo-50
      mb-2
    `,
  },

  // Radio/Checkbox Option
  option: `
    flex items-start gap-3
    cursor-pointer p-3 rounded-lg
    border-2 transition-all
    bg-slate-900/30 border-indigo-600/30
    hover:bg-slate-900/50 hover:border-indigo-500/40
    has-[:checked]:bg-indigo-500/10 has-[:checked]:border-indigo-500/60
  `,

  // Card Styles
  card: {
    base: `
      bg-slate-900/50 border border-indigo-600/30
      rounded-lg p-5 space-y-3
      transition-all duration-300
      hover:border-indigo-500/50 hover:bg-slate-800/60
      hover:shadow-lg hover:shadow-indigo-600/15
    `,
    elevated: `
      bg-slate-800/60 border border-indigo-500/40
      rounded-lg p-6
      shadow-md shadow-indigo-600/15
    `,
    subtle: `
      bg-indigo-500/5 border border-indigo-600/20
      rounded-lg p-4
    `,
  },

  // Icons
  icons: {
    primary: 'text-indigo-400',
    secondary: 'text-indigo-300',
    hover: 'group-hover:text-indigo-300 transition-colors',
  },

  // Special: Oracle Numerals
  numerals: `
    text-indigo-500 font-serif text-xl
    flex-shrink-0
  `,

  // Special: Sacred Geometry Symbols
  symbols: {
    hexagon: `
      w-5 h-5 stroke-indigo-500 stroke-2 fill-none
      transition-all duration-300
    `,
    hexagonSmall: `
      w-4 h-4 stroke-indigo-500 stroke-2.5 fill-none
    `,
    vesica: `
      w-4 h-4 stroke-indigo-400 stroke-1.5 fill-none
    `,
  },

  // Animations
  animations: {
    glowPulse: 'animate-axis-glow-pulse',
    slideIn: 'animate-axis-slide-in-context',
    fillDot: 'animate-axis-fill-dot',
    breatheGlow: 'animate-axis-breathe-glow',
  },
};
```

---

## 4. Hexagon SVG Icon Component

```typescript
// components/icons/HexagonIcon.tsx

import React from 'react';

interface HexagonIconProps {
  size?: number;
  className?: string;
  filled?: boolean;
  strokeWidth?: number;
}

export function HexagonIcon({
  size = 24,
  className = 'text-indigo-500',
  filled = false,
  strokeWidth = 2,
}: HexagonIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`${className} transition-all duration-300`}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12L9 6H15L21 12L15 18H9L3 12Z" />
    </svg>
  );
}

// Export preset variants
export const HexagonVariants = {
  small: (props?: Partial<HexagonIconProps>) => (
    <HexagonIcon size={16} strokeWidth={2.5} {...props} />
  ),
  medium: (props?: Partial<HexagonIconProps>) => (
    <HexagonIcon size={24} strokeWidth={2} {...props} />
  ),
  large: (props?: Partial<HexagonIconProps>) => (
    <HexagonIcon size={32} strokeWidth={1.5} {...props} />
  ),
  header: (props?: Partial<HexagonIconProps>) => (
    <HexagonIcon size={28} strokeWidth={1.5} className="text-indigo-400" {...props} />
  ),
};
```

---

## 5. Vesica Piscis SVG Icon Component

```typescript
// components/icons/VesicaPiscisIcon.tsx

import React from 'react';

interface VesicaPiscisIconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function VesicaPiscisIcon({
  size = 20,
  className = 'text-indigo-400',
  strokeWidth = 1.5,
}: VesicaPiscisIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 24"
      className={`${className} transition-all duration-300`}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Vesica Piscis - overlapping circles creating pointed oval */}
      <circle cx="7" cy="12" r="5.5" />
      <circle cx="13" cy="12" r="5.5" />
    </svg>
  );
}
```

---

## 6. Form Input Component (Enhanced)

```typescript
// components/form/AxisInput.tsx

import React from 'react';
import { axisModule } from '../../theme';

interface AxisInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  icon?: React.ReactNode;
  showHexagon?: boolean;
}

export const AxisInput = React.forwardRef<
  HTMLInputElement,
  AxisInputProps
>(
  (
    {
      label,
      helperText,
      error,
      icon,
      showHexagon = false,
      className = '',
      ...props
    },
    ref
  ) => {
    return (
      <div className="space-y-2">
        {label && (
          <div className="flex items-baseline gap-2">
            {showHexagon && (
              <HexagonIcon size={16} className="text-indigo-500" />
            )}
            <label className={axisModule.input.label}>
              {label}
            </label>
          </div>
        )}

        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-3 text-indigo-400">
              {icon}
            </div>
          )}

          <input
            ref={ref}
            className={`
              ${axisModule.input.base}
              ${icon ? 'pl-10' : ''}
              ${error ? 'border-red-500/60 focus:border-red-500' : ''}
              ${className}
            `}
            {...props}
          />
        </div>

        {helperText && (
          <p className="text-xs text-slate-500 italic">{helperText}</p>
        )}

        {error && (
          <p className="text-xs text-red-400">{error}</p>
        )}
      </div>
    );
  }
);

AxisInput.displayName = 'AxisInput';
```

---

## 7. Radio Option Component (Enhanced)

```typescript
// components/form/AxisRadioOption.tsx

import React from 'react';
import { axisModule } from '../../theme';
import { VesicaPiscisIcon } from '../icons/VesicaPiscisIcon';

interface AxisRadioOptionProps {
  id: string;
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onChange: (value: string) => void;
  description?: string;
  icon?: React.ReactNode;
  showVesica?: boolean;
}

export function AxisRadioOption({
  id,
  name,
  value,
  label,
  checked,
  onChange,
  description,
  icon,
  showVesica = true,
}: AxisRadioOptionProps) {
  return (
    <label
      htmlFor={id}
      className={axisModule.option}
    >
      <input
        id={id}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={(e) => onChange(e.target.value)}
        className="sr-only"
        aria-checked={checked}
      />

      <div className="flex-shrink-0 mt-0.5">
        {showVesica ? (
          <VesicaPiscisIcon className="text-indigo-500" />
        ) : (
          <div
            className={`
              w-4 h-4 rounded-full border-2 transition-all
              ${checked
                ? 'bg-indigo-500 border-indigo-500'
                : 'border-indigo-600/50'
              }
              ${checked ? 'animate-axis-fill-dot' : ''}
            `}
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm leading-relaxed text-slate-300">
          {label}
        </p>
        {description && (
          <p className="text-xs text-slate-500 mt-1">{description}</p>
        )}
      </div>

      {icon && (
        <div className="flex-shrink-0 ml-2 text-indigo-400 opacity-60">
          {icon}
        </div>
      )}
    </label>
  );
}
```

---

## 8. Primary Action Button (Enhanced)

```typescript
// components/buttons/AxisButton.tsx

import React from 'react';
import { axisModule } from '../../theme';
import { HexagonIcon } from '../icons/HexagonIcon';

interface AxisButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
  showHexagon?: boolean;
  isLoading?: boolean;
}

export const AxisButton = React.forwardRef<
  HTMLButtonElement,
  AxisButtonProps
>(
  (
    {
      variant = 'primary',
      size = 'medium',
      showHexagon = false,
      isLoading = false,
      children,
      className = '',
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      primary: axisModule.button.primary,
      secondary: axisModule.button.secondary,
    };

    const sizeClasses = {
      small: axisModule.button.small,
      medium: axisModule.button.medium,
      large: axisModule.button.large,
    };

    return (
      <button
        ref={ref}
        className={`
          ${variantClasses[variant]}
          ${sizeClasses[size]}
          flex items-center justify-center gap-2
          ${isLoading ? 'opacity-60 cursor-not-allowed' : ''}
          ${className}
        `}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {showHexagon && (
          <HexagonIcon
            size={size === 'small' ? 14 : size === 'medium' ? 18 : 22}
            className={`
              ${variant === 'primary'
                ? 'text-indigo-300'
                : 'text-indigo-400'
              }
              flex-shrink-0
            `}
          />
        )}

        <span>{isLoading ? 'Loading...' : children}</span>

        {!showHexagon && variant === 'primary' && (
          <span className="text-indigo-300 ml-1">→</span>
        )}
      </button>
    );
  }
);

AxisButton.displayName = 'AxisButton';
```

---

## 9. Context Question Follow-up Box

```typescript
// components/form/ContextFollowUp.tsx

import React from 'react';
import { axisModule } from '../../theme';

interface ContextFollowUpProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}

export function ContextFollowUp({
  label,
  placeholder,
  value,
  onChange,
  hint,
}: ContextFollowUpProps) {
  return (
    <div
      className={`
        ${axisModule.card.elevated}
        border-indigo-500/30 border-2
        bg-gradient-to-br from-indigo-500/5 to-violet-500/5
        ${axisModule.animations.slideIn}
      `}
    >
      <div className="flex items-start gap-2 mb-3">
        <span className="text-indigo-400 text-lg flex-shrink-0">↳</span>
        <label className="text-sm font-semibold text-indigo-200">
          {label}
        </label>
      </div>

      <textarea
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className={`
          ${axisModule.input.base}
          w-full resize-none
          border-indigo-500/20 focus:border-indigo-500/60
        `}
      />

      {hint && (
        <p className="text-xs text-indigo-400/60 mt-2 italic">
          {hint}
        </p>
      )}
    </div>
  );
}
```

---

## 10. Complete AXISFraming Header (Updated)

```typescript
// Updated header section for AXISFraming.tsx

<div className="pb-6 border-b border-indigo-600/30">
  <button
    onClick={onBack}
    className={`
      flex items-center gap-2
      text-slate-400 hover:text-indigo-300
      transition-colors mb-6 group
    `}
  >
    <ChevronLeft
      size={18}
      className="group-hover:-translate-x-1 transition-transform"
    />
    <span className="text-sm">Back</span>
  </button>

  <div className="flex items-center gap-3 mb-3">
    <HexagonIcon
      size={32}
      className="text-indigo-500"
    />
    <h1 className="text-4xl font-serif text-indigo-50 font-bold">
      Frame Your Inquiry
    </h1>
  </div>

  <p className="text-slate-400 text-base leading-relaxed max-w-2xl">
    Before we begin, help us understand what you're working with. The more we
    know, the more precise we can be.
  </p>

  {/* Oracle tagline (optional) */}
  <p className="text-indigo-400/60 text-xs italic mt-3 font-serif">
    Clarity through structured reflection
  </p>
</div>
```

---

## 11. Activity Selection Label Update

```typescript
// Updated label for Activity Picker section

<label className={`
  block text-xs font-bold text-indigo-200 mb-4
  uppercase tracking-widest
  flex items-center gap-2
`}>
  <HexagonIcon size={14} className="text-indigo-500" />
  Activity Type
</label>
```

---

## 12. Form Field Label Update (Serif Numerals)

```typescript
// Updated labels with serif numerals and hexagon support

<div className="flex items-baseline gap-3">
  <span className="text-indigo-500 font-serif text-xl font-bold">
    ① {/* Using serif font for oracle numerals */}
  </span>
  <label className="text-base font-serif text-indigo-50 font-medium">
    What is this about?
  </label>
  <span className="text-xs text-slate-500 ml-auto">
    {title.length} / {MAX_TITLE_LENGTH}
  </span>
</div>
```

---

## 13. Reduced Motion Media Query

```css
/* Add to index.css for accessibility */

@media (prefers-reduced-motion: reduce) {
  .animate-axis-glow-pulse,
  .animate-axis-slide-in-context,
  .animate-axis-fill-dot,
  .animate-axis-breathe-glow,
  .transition-all,
  .transition-colors,
  .transition-transform {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 14. Focus States for Keyboard Navigation

```typescript
// Add to global styles or component className

const focusRingClasses = `
  focus-visible:outline-none
  focus-visible:ring-2
  focus-visible:ring-indigo-400/50
  focus-visible:ring-offset-2
  focus-visible:ring-offset-slate-900
`;

// Usage:
<button className={`${buttonBase} ${focusRingClasses}`}>
  Continue
</button>
```

---

## 15. Color Palette CSS (Alternative Format)

```css
/* For use in style props or Tailwind config extensions */

:root {
  --color-axis-primary: 99 102 241;         /* RGB for var(--tw-...) */
  --color-axis-secondary: 129 140 248;
  --color-axis-tertiary: 124 58 237;
  --color-axis-glow: 99 102 241 / 0.25;
}

/* Tailwind usage with CSS vars */
<div className="bg-[rgb(var(--color-axis-primary)/0.1)]">
  Subtle background using CSS variable
</div>
```

---

## Usage Summary

### Quick Implementation Steps

1. **Add CSS variables** to `index.css` (Section 1)
2. **Add keyframe animations** to `index.css` (Section 2)
3. **Export axisModule** from `theme.ts` (Section 3)
4. **Create icon components** (Sections 4-5)
5. **Update AXISFraming.tsx** with new components and styles
6. **Test accessibility** and keyboard navigation

### Before & After

**Before (Current)**:
- Amber colors, generic appearance
- Blends with other Mind Tools
- Standard form layout

**After (Proposed)**:
- Indigo oracle aesthetic, premium feel
- Distinct from cyan Mind Tools
- Sacred geometry accents, contemplative layout
- Enhanced micro-interactions and focus states

---

**All code is production-ready and follows AOS Design System conventions.**
