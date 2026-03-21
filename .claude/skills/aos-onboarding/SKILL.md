---
name: aos-onboarding
description: Design and improve AOS onboarding flows and first-session experiences — covers slide design, gateway wizard selection, storage flags, return-user handling, and first-session quality standards.
---

# AOS Onboarding Development

AOS onboarding is the critical first-impression layer — a 5-slide bottom-sheet modal that guides new users from the GateScreen through module introduction to their first ILP practice. Every design decision must balance sacred aesthetic tone with speed-to-insight.

## When to Use This Skill

- Creating or modifying onboarding slides in `AppOnboarding.tsx`
- Selecting or changing gateway wizards (quadrant entry points)
- Adding first-run tooltips, coach marks, or welcome prompts
- Handling second-visit or re-engagement flows
- Improving time-to-first-insight for new users
- Debugging onboarding state or storage flag issues

## First Session Philosophy

### Core Principles

- **One decision per slide** — never present more than one call-to-action per step; cognitive overload kills conversion
- **Emotional resonance first, information second** — sacred geometry and deliberate language create the "this is serious" feeling before explaining features
- **First insight within 10 minutes** — the gateway wizard must be completable quickly and generate a real, personalized insight
- **Progressive disclosure** — introduce the 4-module framework early (Slide 1); delay account creation pitch until Slide 3 when trust is established
- **Sacred aesthetic signals quality** — the GateScreen Merkaba icon sets tone and expectation before a single word is read
- **No dead ends** — every exit path (ESC, skip, close) must call `handleComplete()` and set the onboarding flag; never leave a user in a broken state

## Current Architecture

```
GateScreen (rendered by App.tsx)
    ↓ user clicks enter
App.tsx sets sessionStorage['aura-gate'] = '1' → hides GateScreen
    ↓
App.tsx loads → AppOnboarding checks localStorage['aura-has-onboarded']
    ↓ (if not onboarded)
Slide 0: Welcome          (Merkaba icon, amber accent)
Slide 1: Four Modules     (2×2 grid, teal accent)
Slide 2: Intelligence Hub (HyperTesseract icon, purple accent)
Slide 3: Ready to Begin?  (AscensionFlame icon, emerald) ← account creation pitch
Slide 4: Quadrant Entry   (4 gateway cards, slate)        ← isQuadrantSlide: true
    ↓
User clicks gateway card → handleComplete() + onStartWizard(wizardId)
    ↓
Wizard completes → IntegratedInsight generated → stored in localStorage
    ↓
StorageManager.setUntyped('aura-has-onboarded', true)
```

### Key Files

| File | Role |
|------|------|
| `components/shared/AppOnboarding.tsx` | 5-slide modal, slide data array, animation logic |
| `components/GateScreen.tsx` | Session gate UI; App.tsx sets `sessionStorage['aura-gate'] = '1'` on entry |
| `App.tsx` | Renders `<AppOnboarding>`, wires `onStartWizard` prop |
| `.claude/lib/storageManager.ts` | All localStorage reads/writes (`getUntyped`/`setUntyped`) |
| `contexts/NavigationContext.tsx` | `setActiveWizard` — the only correct way to launch wizards |
| `constants.ts` | Wizard IDs and practice definitions referenced in quadrantPaths |

### Key Props

```tsx
// AppOnboarding receives:
interface AppOnboardingProps {
  onStartWizard?: (wizardId: string) => void;
  // Called when user selects a gateway card on the quadrant slide
}
```

## Slide Design Patterns

### Slide Object Shape

```tsx
interface OnboardingSlide {
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  accentBorder: string;    // Tailwind border class e.g. 'border-amber-500/30'
  accentDot: string;       // Tailwind bg class e.g. 'bg-amber-500'
  subtitleColor: string;   // Tailwind text class e.g. 'text-amber-300'
  gradient: string;        // Tailwind gradient classes
  isQuadrantSlide?: boolean; // true only for the gateway selection slide
}
```

### Visual Specifications

- **Icon sizing**: 72px for hero slides; 28px for module grid icons
- **Minimum height**: `min-h-[380px]` for informational slides
- **Background gradient**: `from-[color]-600/10 via-stone-900 to-stone-950`
- **Description length**: 2–3 sentences max; one idea per sentence

### Module Accent Colors

| Module | Accent | Border class | Dot class | Subtitle class |
|--------|--------|-------------|-----------|---------------|
| Spirit | amber | `border-amber-500/30` | `bg-amber-500` | `text-amber-300` |
| Mind | teal | `border-teal-500/30` | `bg-teal-500` | `text-teal-300` |
| Shadow | purple | `border-purple-500/30` | `bg-purple-500` | `text-purple-300` |
| Body | emerald | `border-emerald-500/30` | `bg-emerald-500` | `text-emerald-300` |

### Framer Motion Animation

```tsx
// Staggered entrance per slide element:
icon:        { delay: 0.10 }
title:       { delay: 0.15 }
subtitle:    { delay: 0.20 }
description: { delay: 0.25 }

// Transition config (expo-out curve):
transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] }

// AnimatePresence must use mode="wait" to prevent slide overlap
<AnimatePresence mode="wait">
  <motion.div key={currentSlide}>...</motion.div>
</AnimatePresence>
```

### Adding a New Slide

```tsx
// Add to slides array in AppOnboarding.tsx
{
  title: "Your slide title",
  subtitle: "Supporting frame",
  description: "One paragraph, 2-3 sentences max. What this means for the user.",
  icon: (
    <div className="text-[module-color]-400 mb-4">
      <[IconName]Icon size={72} color="currentColor" />
    </div>
  ),
  accentBorder: 'border-[module-color]-500/30',
  accentDot: 'bg-[module-color]-500',
  subtitleColor: 'text-[module-color]-300',
  gradient: 'from-[module-color]-600/10 via-stone-900 to-stone-950',
},
```

> **Note**: Progress dots are auto-derived from `slides.length` — no manual update needed when adding slides.

## Gateway Wizard Selection Criteria

A good gateway wizard must satisfy all of the following:

1. **Completable in ≤ 8 minutes** for a first-time user with no prior knowledge
2. **Generates a real, personalized insight** — not a canned response; the AI must use user input
3. **Maps clearly to its ILP quadrant** — one of Body / Mind / Shadow / Spirit
4. **Requires no prior knowledge** of ILP or therapeutic frameworks
5. **Has a clear promise** — the card copy must answer "what will I discover?"

### Current Gateway Cards

| Card Label | Wizard ID | Module | Why It Works |
|------------|-----------|--------|-------------|
| Understand Yourself | `kegan` | Mind | Developmental stage assessment — concrete, measurable result |
| Meet Your Unconscious | `ifs` | Shadow | IFS parts work — visceral first contact with shadow material |
| Come Home to Your Body | `integral-body-architect` | Body | Somatic grounding — delivers a concrete body awareness plan |
| Go Deeper | `contemplative-inquiry` | Spirit | Open inquiry — accessible with no prior meditation experience |

### Evaluating a Candidate Wizard

Before adding a wizard as a gateway option, verify:

```
□ Median completion time tested at < 8 min (real user timing, not estimate)
□ AI insight references specific user input (not template filler)
□ Module assignment matches wizard content (not just theme)
□ Card copy tested for clarity with someone unfamiliar with ILP
□ Wizard handles empty/minimal input gracefully without crashing
□ wizardId exists in constants.ts and is routable via NavigationContext
```

## Return User Patterns

### Storage Flag Lifecycle

```
First visit:      localStorage['aura-has-onboarded'] = undefined (not set)
Onboarding shown: flag still unset during the flow
Exit (any path):  StorageManager.setUntyped('aura-has-onboarded', true)
Return visits:    AppOnboarding skips; app goes straight to dashboard
```

### What Triggers the Onboarding Flag

All of these exit paths must call `StorageManager.setUntyped(ONBOARDING_KEY, true)`:
- User clicks a gateway wizard card (primary success path)
- User presses ESC at any slide
- User clicks the skip/close button
- User navigates away without completing

### Re-engagement (Not in AppOnboarding)

- **Never re-show the full 5-slide flow** to returning users
- Use targeted nudges instead: banner, toast, or contextual prompt
- Second-visit hook idea: detect first wizard completion → surface Intelligence Hub intro
- Long-gap re-engagement: show a prompt after 7+ days of inactivity on the dashboard
- Check returning user state: `> 0` wizard session keys in localStorage history

## Implementation Checklist

Before shipping any onboarding change, verify all items:

### Functionality
```
□ ONBOARDING_KEY ('aura-has-onboarded') tested by clearing → confirm 5-slide flow shows
□ All exit paths call handleComplete() and set the onboarding storage flag
□ onStartWizard prop wired in App.tsx via NavigationContext.setActiveWizard
□ Gateway wizard completes without error and generates an insight
□ StorageManager.setUntyped(ONBOARDING_KEY, true) called on ALL exit paths
□ No direct localStorage calls — use StorageManager.getUntyped / .setUntyped only
```

### UI & Animation
```
□ New slides tested in isolation (reset: localStorage.removeItem('aura-has-onboarded'))
□ Slide count reflected in progress dots (auto-derived from slides.length)
□ Framer Motion AnimatePresence mode="wait" wraps slide content
□ Staggered entrance delays applied per element (icon 0.1, title 0.15, etc.)
□ Tested at 375px mobile width — bottom-sheet must not overflow viewport
```

### Accessibility
```
□ aria-labelledby="onboarding-title" present on dialog root element
□ Keyboard: ESC closes with handleComplete()
□ Next/primary button auto-focused on slide mount
□ Focus trap inside modal while open
□ Color accent not the sole information carrier (icon + text both convey module)
```

## Protected Files

These files have system-wide impact — ask before modifying:

| File | Why Protected |
|------|--------------|
| `App.tsx` | Onboarding rendered here; prop wiring changes break wizard launch |
| `constants.ts` | Wizard IDs in `quadrantPaths` must exist here; removing breaks routing |
| `contexts/NavigationContext.tsx` | `setActiveWizard` is the only correct wizard launch mechanism |
| `types.ts` | Don't add onboarding-specific types; use existing `Practice` / `IntegratedInsight` |
| `.claude/lib/storageSchemas.ts` | New onboarding storage flags require schema entry + migration |

## Common Mistakes to Avoid

- **Direct localStorage**: Never call `localStorage.setItem/getItem` directly — always use `StorageManager`
- **Skipping exit paths**: If any exit path skips `handleComplete()`, users get re-shown onboarding on return
- **Overloaded slides**: More than one CTA per slide violates the one-decision principle
- **Slow gateway wizards**: A gateway that takes 15+ minutes will crater first-session completion rates
- **Hardcoded slide count**: Don't hardcode the number of progress dots — derive from `slides.length`
- **Missing AnimatePresence**: Removing `mode="wait"` causes slides to animate simultaneously
- **Breaking the quadrant slide**: The `isQuadrantSlide: true` flag triggers special rendering logic — don't remove it from Slide 4
