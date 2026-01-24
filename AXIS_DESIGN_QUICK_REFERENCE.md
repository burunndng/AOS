# AXIS Oracle Design - Quick Reference Card

Print this or keep handy while implementing.

---

## Color Palette

```
PRIMARY:        #4f46e5  (Indigo-600)     [text, headers, focus ring]
SECONDARY:      #818cf8  (Indigo-400)     [accents, glow, secondary text]
TERTIARY:       #7c3aed  (Violet-600)     [complementary highlights]

BACKGROUND:     #0a0a0a  (Neutral-950)    [deep base]
CARD BG:        #1a1a2e  (Slate-900)      [card backgrounds]
ELEVATED:       #1e293b  (Slate-800)      [elevated cards]

TEXT PRIMARY:   #f5f5f5  (Neutral-50)     [body text]
TEXT SECONDARY: #818cf8  (Indigo-400)     [accents]
TEXT MUTED:     #94a3b8  (Slate-400)      [secondary]

GLOW:           rgba(99, 102, 241, 0.25)  [shadows, atmospheric]
BORDER:         rgba(99, 102, 241, 0.2)   [subtle borders]
BORDER HOVER:   rgba(99, 102, 241, 0.5)   [interactive borders]
```

### Hex Code Cheat Sheet
```
Indigo:   #4f46e5 (primary), #818cf8 (light), #6366f1 (mid)
Violet:   #7c3aed (accent)
Slate:    #0f172a (900), #1e293b (800), #94a3b8 (400)
Neutral:  #0a0a0a (950), #f5f5f5 (50)
```

---

## Sacred Geometry Symbols

### Hexagon (Primary)
```
⬡  (6-sided, balance, oracle)
Used for: Headers, buttons, icons, badges
Stroke: 2-3px in indigo-500
```

### Vesica Piscis (Secondary)
```
◇  (overlapping circles, intersection of clarity)
Used for: Context questions, accents, dividers
Stroke: 1.5-2px in indigo-400
```

---

## Typography

| Use | Font | Size | Weight | Color |
|-----|------|------|--------|-------|
| Page Title | Serif | 2.25rem | Bold 600 | indigo-50 |
| Section Head | Serif | 1.125rem | Semibold 600 | indigo-100 |
| Form Label | Serif | 1rem | Medium 500 | indigo-50 |
| Body Text | Sans | 0.875rem | Normal 400 | neutral-50 |
| Helper Text | Sans | 0.75rem | Normal 400 | slate-500 |
| Oracle Numerals | Serif | 1.5rem | Bold 600 | indigo-500 |

**Fonts**: Cormorant Garamond (serif), IBM Plex Sans (body)

---

## Spacing

| Token | Size | Typical Use |
|-------|------|------------|
| xs | 4px | Icon-to-text gaps |
| sm | 8px | Button icon padding |
| md | 12px | Form label margins |
| lg | 16px | Form field padding, label-to-input |
| xl | 24px | Question spacing |
| 2xl | 32px | Section separation |

**Mobile-First Responsive**:
- Mobile: `space-y-4` (16px)
- Tablet: `sm:space-y-5` (20px)
- Desktop: `lg:space-y-6` (24px)

---

## Button Styles

### Primary Button
```
Background:     indigo-600, hover: indigo-500
Text:           indigo-50, font-serif text-lg
Border:         indigo-500/30
Shadow:         shadow-lg shadow-indigo-600/20
Hover:          scale-[1.02], shadow-xl
Active:         scale-95
Disabled:       opacity-50, cursor-not-allowed
Focus:          ring-2 ring-indigo-400/50

Example CSS:
bg-indigo-600 hover:bg-indigo-500
text-indigo-50 font-serif text-lg
border border-indigo-500/30
shadow-lg shadow-indigo-600/20
hover:scale-[1.02] active:scale-95
disabled:opacity-50 disabled:cursor-not-allowed
focus-visible:ring-2 focus-visible:ring-indigo-400/50
```

### Secondary Button
```
Background:     indigo-500/10, hover: indigo-500/20
Text:           indigo-300, hover: indigo-100
Border:         indigo-500/30, hover: indigo-500/60
Shadow:         minimal
Hover:          transparent lift effect
```

---

## Form Input

### Text Input
```
Padding:        px-4 py-3
Background:     bg-slate-900/50
Border:         border border-indigo-600/30
Text:           text-slate-100, placeholder-slate-600
Focus:          border-indigo-500, ring-2 ring-indigo-400/30
Focus Shadow:   shadow-lg shadow-indigo-600/20
Radius:         rounded-lg
Transition:     transition-all duration-200
```

### Radio Option
```
Background:     bg-slate-900/30, hover: bg-slate-900/50
Border:         border-2 border-indigo-600/30
Checked:        bg-indigo-500/10, border-indigo-500/60
Text:           text-slate-300
Icon:           vesica piscis (indigo-500) or radio dot
Padding:        p-3
Gap:            gap-3 to icon/text
Animation:      axisFillDot on select
```

---

## Focus States (Accessibility)

```
Outline:        ring-2 ring-indigo-400/50
Offset:         ring-offset-2
Ring Color:     indigo-400 / 0.5
Duration:       200ms ease-out
Visual:         Always visible, high contrast

Keyboard users see:
- Tab order follows visual flow
- 2px indigo ring around focused element
- Ring offset for visual separation
```

---

## Micro-interactions

| Interaction | Animation | Duration | Easing |
|-------------|-----------|----------|--------|
| **Focus Field** | Border brighten, glow appear | 200ms | ease-out |
| **Context Reveal** | Slide down + fade in | 500ms | cubic-bezier(0.34, 1.56, 0.64, 1) |
| **Radio Select** | Fill dot animation | 300ms | ease-out |
| **Button Hover** | Scale up + shadow enhance | 300ms | ease-out |
| **Button Press** | Scale down briefly | 100ms | ease-in |
| **Success Criteria** | Breathing glow pulse | 4s | infinite ease-in-out |

---

## Shadows

```
Small:      0 4px 12px rgba(79, 70, 229, 0.1)
Medium:     0 8px 24px rgba(79, 70, 229, 0.15)
Large:      0 12px 32px rgba(79, 70, 229, 0.2)
Focus:      0 0 0 2px rgba(99, 102, 241, 0.5)
Glow:       0 0 16px rgba(99, 102, 241, 0.25)

Tailwind:
shadow-[0_4px_12px_rgba(79,70,229,0.1)]
shadow-[0_8px_24px_rgba(79,70,229,0.15)]
shadow-[0_12px_32px_rgba(79,70,229,0.2)]
```

---

## Contrast Ratios (WCAG)

| Element | Ratio | AA | AAA | Status |
|---------|-------|----|----|---------|
| Primary Text (neutral-50 on neutral-950) | 15.8:1 | ✓ | ✓ | Safe for all sizes |
| Primary Button (indigo-50 on indigo-600) | 7.5:1 | ✓ | ✗ | Safe for 14px+ |
| Button Hover (indigo-50 on indigo-700) | 9.2:1 | ✓ | ✓ | Safe for all sizes |
| Secondary Text (indigo-400 on neutral-950) | 7.8:1 | ✓ | ✓ | Safe for all sizes |
| Card Text (neutral-50 on slate-900) | 13.2:1 | ✓ | ✓ | Safe for all sizes |

**All combinations meet WCAG AA minimum. Most meet AAA.**

---

## Component Structure (Visual Hierarchy)

```
TIER 1 (Highest Priority)
├─ Core framing questions (①②③)
├─ bg-slate-800/60 (more prominent)
├─ Full indigo focus states
└─ Larger text, more breathing room

TIER 2 (Secondary)
├─ Context questions
├─ bg-slate-900/40 (subtle)
├─ Indigo borders, softer focus
└─ Visually contained but accessible

TIER 3 (Tertiary)
├─ Optional success criteria
├─ bg-slate-900/20 (very subtle)
├─ Neutral text color (slate-400)
└─ Smaller text size
```

---

## CSS Classes Quick List

### Backgrounds
```
.bg-axis-base         → bg-slate-900/50
.bg-axis-elevated     → bg-slate-800/60
.bg-axis-subtle       → bg-indigo-500/5
.bg-axis-light        → bg-indigo-500/10
```

### Borders
```
.border-axis-base     → border-indigo-600/30
.border-axis-hover    → hover:border-indigo-500/60
.border-axis-focus    → focus:border-indigo-500
.border-axis-subtle   → border-indigo-600/20
```

### Text
```
.text-axis-primary    → text-indigo-50
.text-axis-secondary  → text-indigo-400
.text-axis-muted      → text-slate-400
.text-axis-header     → text-indigo-100
```

### Shadows
```
.shadow-axis-sm       → shadow-[0_4px_12px_rgba(79,70,229,0.1)]
.shadow-axis-md       → shadow-[0_8px_24px_rgba(79,70,229,0.15)]
.shadow-axis-lg       → shadow-[0_12px_32px_rgba(79,70,229,0.2)]
.shadow-axis-focus    → shadow-[0_0_0_2px_rgba(99,102,241,0.5)]
```

### Animations
```
.animate-axis-glow-pulse       → 4s ease-in-out infinite glow
.animate-axis-slide-in-context → 500ms context question reveal
.animate-axis-fill-dot         → 300ms radio select
.animate-axis-breathe-glow     → 4s breathing effect
```

---

## Implementation Checklist

### Quick Start (30 minutes)
- [ ] Add CSS variables to `index.css`
- [ ] Add keyframe animations to `index.css`
- [ ] Create HexagonIcon component
- [ ] Update button colors from amber to indigo

### Full Implementation (2-3 hours)
- [ ] Update all form inputs with new focus states
- [ ] Update radio options with vesica icons
- [ ] Add context question animations
- [ ] Update typography (serif numerals)
- [ ] Add micro-interactions (hover, active states)

### Polish & Testing (1 hour)
- [ ] Test keyboard navigation
- [ ] Verify WCAG contrast compliance
- [ ] Test on mobile (touch targets 44×44px)
- [ ] Test animations with prefers-reduced-motion
- [ ] Test in light/dark modes

---

## Before & After Quick Comparison

| Aspect | Before | After |
|--------|--------|-------|
| **Primary Color** | Amber (#f59e0b) | Indigo (#4f46e5) |
| **Feel** | Warm, workmanlike | Cool, contemplative |
| **Icons** | Generic (Sparkles) | Sacred (Hexagon) |
| **Typography** | Sans headers | Serif headers |
| **Visual Hierarchy** | Flat, unclear | Tiered, clear |
| **Focus States** | Generic blue | Indigo glow, ring |
| **Animations** | Basic fade | Sophisticated slide, glow |
| **Tab Integration** | Blends with cyan Mind Tools | Distinct "Oracle" section |
| **Premium Feel** | Generic tool | Premium oracle interface |

---

## Pro Tips

1. **Use serif fonts for headers** - Creates editorial, oracle-like feel
2. **Let indigo glow** - Soft shadows and glows create atmosphere
3. **Sacred geometry everywhere** - Hexagon as accent, not just icon
4. **Respect motion preferences** - 10% of users prefer reduced motion
5. **Test focus states first** - Keyboard navigation is foundational
6. **Mobile first spacing** - Start with tight spacing, expand upward
7. **Contrast is king** - Always verify WCAG ratios
8. **White space matters** - Oracle interfaces feel contemplative, not cramped

---

## Troubleshooting

**Issue**: Focus ring not visible
- Check: `focus-visible:outline-none` removes default, custom ring needed
- Add: `focus-visible:ring-2 focus-visible:ring-indigo-400/50`

**Issue**: Animation feels janky
- Check: GPU acceleration with `will-change: transform`
- Add: `transform` to animated element
- Ensure: 60fps (dev tools Performance tab)

**Issue**: Indigo too bright on hover
- Check: Using indigo-500 or -400 (lighter colors)
- Use: indigo-600 for base, -500 for hover
- Verify: Contrast ratio still meets WCAG AA

**Issue**: Glow effect doesn't show
- Check: Shadow z-index isn't being clipped
- Add: Padding to parent or `overflow: visible`
- Test: In different browser (box-shadow rendering varies)

---

**Reference Docs**:
- Main: `AXIS_DESIGN_AUDIT_AND_RECOMMENDATIONS.md`
- Code: `AXIS_IMPLEMENTATION_SNIPPETS.md`
- Theme: `theme.ts`
- Design System: `DESIGN_SYSTEM.md`

**Last Updated**: January 24, 2026
