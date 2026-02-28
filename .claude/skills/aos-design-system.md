---
name: aos-design-system
description: Guidelines for implementing the "Alchemical Void" UI theme, typography, iconography, and maintaining AOS's brand personality.
---

# AOS Design System & "Alchemical Void" Theme

This skill guides the creation of user interfaces in AOS, ensuring they align with the serious, intellectually credible, and profound aesthetic of the "Alchemical Void" theme.

## When to Use This Skill

- Creating new UI components or layouts
- Choosing colors, typography, or icons
- Auditing the design of existing components
- Ensuring accessibility and mobile responsiveness

## Core Philosophy: The Brand Personality

AOS is **Sacred, Rigorous, Mysterious, Empowering, and Clear**. 
Users open AOS in moments of intentional self-examination. The interface must meet that seriousness.

### Design Principles
1. **Depth over delight:** Every interaction should feel like it matters. Avoid playful or whimsical UI flourishes.
2. **Sacred containment:** Dark, bounded spaces create psychological safety for shadow work. Light = exposure; dark = depth.
3. **Credible gravity:** Typography, spacing, and copy must signal intellectual seriousness. No fluffy microcopy.
4. **Earned revelation:** Information unfolds progressively. Resist showing everything at once.
5. **Embodied precision:** Accessibility is non-negotiable.

## Aesthetic Direction & Conventions

### Color Palette & Typography
- **Theme:** "Alchemical Void"
- **Backgrounds:** Dark stone/slate (`bg-stone-950`, `bg-slate-950`)
- **Typography:** Cormorant Garamond (`font-serif`) for headings — provides an elegant, antiquarian weight.
- **Module Accents:**
  - **Mind:** Amber (`text-amber-500`, `bg-amber-500/10`)
  - **Body:** Emerald (`text-emerald-500`)
  - **Shadow:** Purple (`text-purple-500`)
  - **Spirit:** Teal (`text-teal-500`)
  - **Alerts/Crisis:** Rose (`text-rose-500`)

### Iconography
- **Use:** Sacred geometry icons located in `components/visualizations/SacredGeometryIcons/`.
- **Do NOT Use:** Standard tech/whimsical icons like Lucide Sparkles for AI actions.

### Accessibility & Responsiveness
- **Touch Targets:** Minimum 44px for all clickable elements (WCAG 2.1 AA).
- **Viewport:** Use `dvh` (dynamic viewport height) units instead of `vh` to account for mobile browser UI.
- **Approach:** Mobile-first always. Use `text-xs sm:text-sm` and `p-2 sm:p-3` for responsive scaling.

## Anti-Patterns (Explicitly Avoid)

- **Corporate wellness pastels:** No Calm, Headspace, or BetterHelp softness.
- **New-age kitsch:** No generic crystals-and-stars aesthetics; it must feel intellectually credible.
- **Clinical sterility:** This is not a medical product or a generic hospital app.

## Known Gotchas & Debugging

### Gotcha 1: Playful Microcopy
**Problem**: Writing button text like "Let's go!" or "Oops, something went wrong!"
**Solution**: Use clear, rigorous, and neutral language. E.g., "Begin Practice", "System Error".

### Gotcha 2: Using Lucide Sparkles for AI
**Problem**: Reaching for `Sparkles` from `lucide-react` to denote AI generation.
**Solution**: Use a relevant Sacred Geometry icon instead to maintain the "Alchemical" theme.

## Quick Reference Checklist

- [ ] Are backgrounds set to `stone-950` or `slate-950`?
- [ ] Do headings use the `font-serif` (Cormorant Garamond) class?
- [ ] Is the correct module accent color applied?
- [ ] Are all touch targets at least 44px?
- [ ] Are icons sourced from `SacredGeometryIcons` where appropriate?
