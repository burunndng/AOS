# AXIS Layout Transformation - Visual Guide

Complete visual mockup of the redesigned AXISFraming component with annotations.

---

## Current vs. Proposed Layout

### BEFORE (Current - Functional but Plain)

```
╔════════════════════════════════════════════════════════════╗
║ [← Back]                                                   ║
║                                                            ║
║ Frame Your Inquiry                         (Amber serif)   ║
║ Before we begin, help us understand...                    ║
║ (Stone/neutral aesthetic)                                  ║
╚════════════════════════════════════════════════════════════╝

┌─ ACTIVITY TYPE ──────────────────────────────────────────┐
│ [Standard card buttons - generic]                        │
└──────────────────────────────────────────────────────────┘

┌─ ① What is this about? ──────────────────────────────────┐
│ [Input field - amber focus state]                        │
│ 0 / 100                                                   │
└──────────────────────────────────────────────────────────┘

┌─ ② What do you want to understand? ──────────────────────┐
│ [Textarea - amber focus state]                           │
│ 0 / 500                                                   │
└──────────────────────────────────────────────────────────┘

┌─ ③ How will you know? ───────────────────────────────────┐
│ [Input field - muted]                                    │
│ Optional                                                  │
└──────────────────────────────────────────────────────────┘

[Context questions feel like afterthought at bottom]
```

---

### AFTER (Proposed - Premium Oracle Interface)

```
╔════════════════════════════════════════════════════════════╗
║ [← Back]                  (Indigo hover, smooth return)   ║
║                                                            ║
║ ⬡ Frame Your Inquiry          (Hexagon + serif, indigo)  ║
║ Before we begin, help us understand what you're         ║
║ working with. The more we know, the more precise we     ║
║ can be.                                                    ║
║                                                            ║
║ Clarity through structured reflection    (Oracle tagline) ║
╚════════════════════════════════════════════════════════════╝
   (Contemplative, authoritative, clear visual hierarchy)

┌──────────────────────────────────────────────────────────┐
│ ⬡ ACTIVITY TYPE                (Hexagon icon accent)     │
│ [Premium card buttons - indigo borders, glow on hover]   │
└──────────────────────────────────────────────────────────┘
   (Visual separation, elevated presentation)

┌──────────────────────────────────────────────────────────┐
│ TIER 1: CORE QUESTIONS                                  │
│ (Maximum visual prominence, indigo focus, full attention)│
├──────────────────────────────────────────────────────────┤
│                                                          │
│ ① What is this about?           [Serif numeral]        │
│    The core subject or decision you're exploring       │
│                                                          │
│    [Input field - indigo focus state, glow ring]       │
│    [Hover: scale 1.01, shadow enhance]                 │
│    42 / 100                                             │
│                                                          │
├──────────────────────────────────────────────────────────┤
│                                                          │
│ ② What do you want to understand?                      │
│    Your goal for this conversation                      │
│                                                          │
│    [Textarea - indigo focus state, glow ring]          │
│    [On focus: border brightens, shadow appears]        │
│    127 / 500                                            │
│                                                          │
├──────────────────────────────────────────────────────────┤
│                                                          │
│ ③ How will you know you got what you needed?           │
│    Optional: Success looks like...                      │
│                                                          │
│    [Input field - subtle indigo, muted but present]    │
│    [Breathing glow: pulse on desktop, stops on focus]  │
│    22 / 200                                             │
│                                                          │
└──────────────────────────────────────────────────────────┘
   (Clear 3-step progression, visual rhythm)

┌──────────────────────────────────────────────────────────┐
│ TIER 2: DEEPER CONTEXT                                  │
│ (Secondary prominence, accessible but contained)         │
├──────────────────────────────────────────────────────────┤
│ ◇ Essential Context Questions ◇                         │
│ Helps us understand the bigger picture                  │
│                                                          │
│   ◇ What kind of help do you want?                    │
│      [Radio options in subtle cards]                    │
│      ☐ Help me make a decision                          │
│      ☐ Help me understand myself / the pattern         │
│      ☐ Help me see what I'm not seeing                 │
│      ☐ Help me reframe this entirely                   │
│      ☐ Help me process emotions / vent safely          │
│      ☐ Other → [input appears on select]               │
│                                                          │
│   ◇ How hard should I be challenged?                   │
│      [Radio options]                                    │
│      ☐ Be gentle — I'm raw or new to this             │
│      ☐ Be direct — no sugarcoating                    │
│      ☐ Push me hard — provoke, contradict             │
│      ☐ Other                                            │
│                                                          │
│   ◇ How urgent is this?                                │
│      [Radio options]                                    │
│      ☐ Just exploring — no timeline                    │
│      ☐ Need clarity soon (days/weeks)                 │
│      ☐ This is pressing — I'm suffering               │
│      ☐ Other                                            │
│                                                          │
│   ◆ Is there broader/historical context?               │
│      [Radio options with conditional reveal]            │
│      ☐ No — this issue stands alone                    │
│      ☐ Yes — childhood pattern / trauma               │
│      ☐ Yes — recurring theme across life domains      │
│      ☐ Yes — health / hormones / neurodivergence      │
│      ☐ Yes — recent major life event                  │
│      ☐ Yes — spiritual / existential crisis           │
│      ☐ Other                                            │
│                                                          │
│      [When selected, follow-up appears with animation]  │
│      ┌─────────────────────────────────────┐           │
│      │ ↳ Describe the context:             │           │
│      │ [Textarea with gradient bg]         │           │
│      │ [Indigo border, gentle glow]        │           │
│      │                                     │           │
│      │ This helps us understand the        │           │
│      │ deeper pattern                      │           │
│      │                                     │           │
│      │ [animated-slide-in-context]         │           │
│      └─────────────────────────────────────┘           │
│                                                          │
└──────────────────────────────────────────────────────────┘
   (Thoughtful, organized, secondary but important)

┌──────────────────────────────────────────────────────────┐
│                                                          │
│ ⬡ Continue →            [Hexagon icon + serif button]  │
│ [Full width, indigo gradient, hover glow & scale]       │
│ [Active: scale-95 for tactile feedback]                 │
│                                                          │
│ [Disabled: opacity-50, grayscale-30%, not-allowed]     │
│                                                          │
└──────────────────────────────────────────────────────────┘
   (Primary action, premium presentation, clear call-to-action)
```

---

## Color Application Map

### Header Section
```
⬡ Frame Your Inquiry
├─ Icon: Hexagon in indigo-500
├─ Title: Serif, indigo-50, text-4xl, bold
├─ Subtitle: Slate-400, text-base
└─ Tagline: Indigo-400/60, italic, serif
```

### Core Questions (Tier 1)
```
① What is this about?
├─ Numeral: Serif, indigo-500, text-xl
├─ Label: Serif, indigo-50, text-base, font-medium
├─ Helper: Slate-500, italic
└─ Input:
   ├─ Default: bg-slate-900/50, border-indigo-600/30
   ├─ Hover: border-indigo-500/40
   ├─ Focus: border-indigo-500, ring-2 ring-indigo-400/30
   ├─ Shadow: shadow-lg shadow-indigo-600/20
   └─ Animation: 200ms transition on all
```

### Context Questions (Tier 2)
```
◇ What kind of help do you want?
├─ Vesica Icon: Indigo-400, stroke-1.5
├─ Label: Font-semibold, text-indigo-200
├─ Radio Option:
│  ├─ Default: bg-slate-900/30, border-indigo-600/30
│  ├─ Hover: bg-slate-900/50, border-indigo-500/40
│  ├─ Checked: bg-indigo-500/10, border-indigo-500/60
│  ├─ Dot Animation: axisFillDot on select (300ms)
│  └─ Gap: md (12px) to vesica icon
└─ Animation: Fade in on mount (fade-in-up 0.7s)
```

### Follow-up Box (Context Reveal)
```
┌─ Context Follow-up ──────────────┐
│ Background: from-indigo-500/5    │
│            to-violet-500/5       │
│                                  │
│ Border: indigo-500/30, border-2  │
│                                  │
│ Arrow: Indigo-400, text-lg       │
│ Label: Font-semibold,            │
│        text-indigo-200           │
│                                  │
│ Textarea: Input styles           │
│           border-indigo-500/20   │
│           focus:border-indigo-500│
│                                  │
│ Hint: text-xs,                   │
│       text-indigo-400/60, italic │
│                                  │
│ Animation: slide-in-context      │
│            500ms cubic-bezier    │
│            (0.34, 1.56, 0.64, 1)│
└──────────────────────────────────┘
```

### Continue Button
```
Button: Full width, px-6 py-4
├─ Default: bg-indigo-600, text-indigo-50
├─ Hover: bg-indigo-500, scale-[1.02], shadow-enhance
├─ Active: scale-95, shadow-decrease
├─ Disabled: opacity-50, grayscale-30%, not-allowed
├─ Focus: ring-2 ring-indigo-400/50
├─ Shadow: shadow-lg shadow-indigo-600/20
└─ Icon: Hexagon in indigo-300, size-18
```

---

## Visual Hierarchy Diagram

```
VISUAL PROMINENCE

HIGH     ┏━━━━━━━━━━━━━━━━━━━━━━━━┓
         ┃ ⬡ Frame Your Inquiry  ┃  Header (Hexagon + serif)
         ┣━━━━━━━━━━━━━━━━━━━━━━━━┫
         ┃ ① ② ③ Core Questions  ┃  Tier 1 (Full indigo focus)
         ┃ (Prominent styling)    ┃
         ┣━━━━━━━━━━━━━━━━━━━━━━━━┫
         ┃ ◇ Context Questions    ┃  Tier 2 (Subtle, contained)
         ┃ (Nested, secondary)    ┃
         ┣━━━━━━━━━━━━━━━━━━━━━━━━┫
         ┃ ③ Optional Criteria    ┃  Tier 3 (Muted, exploratory)
         ┣━━━━━━━━━━━━━━━━━━━━━━━━┫
         ┃ ⬡ Continue →          ┃  Action (Primary button)
         ┗━━━━━━━━━━━━━━━━━━━━━━━━┛
LOW
```

---

## Responsive Behavior

### Desktop (lg: 1024px+)
```
┌─────────────────────────────────────────────────┐
│ [← Back]                                        │
│                                                  │
│ ⬡ Frame Your Inquiry                           │
│ Detailed description with ample whitespace     │
│                                                  │
│ [Activity Cards - 3 wide grid]                 │
│                                                  │
│ [Core Questions - 1 column, generous spacing]  │
│                                                  │
│ [Context Section - full width, nested layout]  │
│                                                  │
│ [Continue Button - full width]                 │
└─────────────────────────────────────────────────┘
Spacing: space-y-6 (24px between sections)
Card padding: p-6 (24px)
```

### Tablet (sm: 640px - md: 768px)
```
┌──────────────────────────────────────┐
│ [← Back]                             │
│                                      │
│ ⬡ Frame Your Inquiry                │
│ Description                         │
│                                      │
│ [Activity Cards - 2 wide grid]      │
│                                      │
│ [Core Questions - 1 column]         │
│ [Context - single column, indented] │
│                                      │
│ [Continue Button - full width]      │
└──────────────────────────────────────┘
Spacing: space-y-5 (20px between sections)
Card padding: sm:p-5 (20px)
```

### Mobile (320px - 639px)
```
┌──────────────────┐
│ [← Back]         │
│                  │
│ ⬡ Frame Your    │
│   Inquiry        │
│ Concise desc     │
│                  │
│ [Activity - 1]   │
│ [Activity - 2]   │
│ [Activity - 3]   │
│                  │
│ [Question ①]     │
│ [Input]          │
│ [Question ②]     │
│ [Textarea]       │
│ [Question ③]     │
│ [Input]          │
│ [Context]        │
│ [Options]        │
│                  │
│ [Continue]       │
└──────────────────┘
Spacing: space-y-4 (16px between sections)
Card padding: p-4 (16px)
Font sizes: Text slightly reduced
```

---

## Focus State Visualization

### Input Focus
```
BEFORE FOCUS:
┌─────────────────────────────────────┐
│ [Input field with subtle border]   │
│ text-slate-100                      │
│ bg-slate-900/50                     │
│ border-indigo-600/30 (30% opacity) │
│ no shadow                           │
└─────────────────────────────────────┘

ON FOCUS (200ms transition):
┌━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ [Input field with bright border]   ┃
┃ text-slate-100 (unchanged)         ┃
┃ bg-slate-900/50 (unchanged)        ┃
┃ border-indigo-500 (100% opacity)   ┃
┃ ring-2 ring-indigo-400/30 (glow)   ┃
┃ shadow-lg shadow-indigo-600/20     ┃
┃                                    ┃
┃ ✨ Cursor blinking inside          ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

Animation: transition-all duration-200
Easing: ease-out (responsive feel)
```

### Radio Option Selection
```
BEFORE SELECT:
┌─────────────────────────────────────────┐
│ ◇ Help me make a decision              │
│ bg-slate-900/30                        │
│ border-indigo-600/30                   │
└─────────────────────────────────────────┘

ON HOVER (300ms):
┌─────────────────────────────────────────┐
│ ◇ Help me make a decision              │
│ bg-slate-900/50 (brightened)           │
│ border-indigo-500/40 (more visible)    │
│ cursor-pointer (hand icon)             │
└─────────────────────────────────────────┘

ON SELECT (300ms animation):
┌━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ ✓ Help me make a decision              ┃
┃ bg-indigo-500/10 (filled)              ┃
┃ border-indigo-500/60 (bright)          ┃
┃                                        ┃
┃ Vesica icon fills with axisFillDot     ┃
┃ animation: scale(0.4 → 1), opacity     ┃
┃ duration 300ms ease-out                ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

## Animation Timeline

### Page Load
```
Time    |  Header  |  Activity |  Questions  |  Context  |  Button
        |          |           |             |           |
0ms     | [fade]   |           |             |           |
        |          |           |             |           |
200ms   | ✓ visible|           |             |           |
        |          | [fade]    |             |           |
400ms   |          | ✓ visible | [fade-up]   |           |
        |          |           |             | [fade]    |
600ms   |          |           | ✓ visible   |           | [fade]
        |          |           |             | ✓ visible |
800ms   |          |           |             |           | ✓ visible
```

### Context Question Selection
```
User clicks "Yes — childhood pattern"
│
├─ 0ms:    Question selected (radio dot animates)
│          axisFillDot: scale(0.4) → 1, 300ms
│
├─ 100ms:  Follow-up box appears
│          slideInContext: translateY(-8px) → 0
│          opacity: 0 → 1
│          500ms cubic-bezier(0.34, 1.56, 0.64, 1)
│
└─ 500ms:  Follow-up box fully visible
           Ready for user input
```

---

## Color Transitions

### Button Hover State
```
DEFAULT:
bg: linear-gradient(to-r, #4f46e5, #4f46e5)
shadow: shadow-lg shadow-indigo-600/20
transform: scale(1)

│
├─ 150ms (halfway):
│  bg: linear-gradient(to-r, #4f46e5, #4f46e5)  [starting to blend]
│  shadow: shadow-lg shadow-indigo-600/25 [brightening]
│  transform: scale(1.01) [slight lift]
│
└─ 300ms (complete):
   HOVERED:
   bg: linear-gradient(to-r, #4f46e5, #4f46e5) [bright]
   shadow: shadow-xl shadow-indigo-600/30
   transform: scale(1.02)
   ✨ Visual feedback: "I'm interactive"
```

---

## Accessibility Features Visualized

### Focus Ring Visibility
```
KEYBOARD FOCUS (Tab key):

Normal State:
┌─────────────────────────────┐
│ Button Text                 │
└─────────────────────────────┘
No visible indicator

Focused State (visible to keyboard user):
    ┌──────────────────────────────┐
    │  ┌─────────────────────────┐ │
    │  │ Button Text             │ │  ← 2px indigo ring
    │  └─────────────────────────┘ │
    │  ← 2px ring offset           │
    └──────────────────────────────┘

Ring color: rgba(99, 102, 241, 0.5)  [Indigo semi-opaque]
Ring width: 2px
Ring offset: 2px (breathing room)
High contrast: Passes WCAG AAA
```

### Screen Reader Announcement
```
When user Tabs to form field:

Screen Reader says:
"What is this about? — edit text — 42 of 100 characters"

ARIA Implementation:
<label htmlFor="title">What is this about?</label>
<input
  id="title"
  aria-label="What is this about"
  aria-describedby="title-hint"
  maxLength={100}
  ...
/>
<span id="title-hint" className="text-xs text-slate-500 ml-8 italic">
  The core subject or decision you're exploring
</span>
```

---

## Summary: Visual Transformation

### Emotional Journey

**Before**:
```
User thinks: "This is a form to fill out."
Visual feeling: Functional, workmanlike, secondary
Priority feeling: "This is nice but not critical"
Engagement level: Moderate
```

**After**:
```
User thinks: "This is an oracle interface for deep thinking."
Visual feeling: Contemplative, premium, primary
Priority feeling: "This deserves my full attention"
Engagement level: High (drawn into experience)
```

### Key Design Changes

| Aspect | Before | After | Impact |
|--------|--------|-------|--------|
| **Color** | Amber (warm, secondary) | Indigo (cool, premium) | Elevates visual hierarchy |
| **Icons** | Generic Sparkles | Sacred Hexagon | Signals purpose + intention |
| **Typography** | Sans everywhere | Serif headers | Feels editorial, oracle-like |
| **Hierarchy** | Flat, unclear | 3-tier, clear | Guides attention naturally |
| **Micro-interactions** | Minimal | Purposeful (glow, slide, fill) | Delights & guides user |
| **Spacing** | Tight | Generous | Contemplative atmosphere |
| **Focus States** | Generic blue | Indigo glow + ring | Accessible + beautiful |

---

**All visual specifications are production-ready and ready for implementation.**

See `AXIS_IMPLEMENTATION_SNIPPETS.md` for exact CSS code.
