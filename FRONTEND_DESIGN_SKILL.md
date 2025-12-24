# Frontend Design Skill - Aura OS Edition

**Purpose**: Create distinctive, production-grade interfaces for consciousness exploration and personal transformation. Generates creative, polished code that serves Aura OS's mission: guiding users through self-directed growth using Integral Life Practice principles.

---

## Design Philosophy for Aura OS

Aura OS interfaces must reflect the **contemplative, introspective nature of consciousness work**. Design is not decoration—it's a tool for psychological transformation.

### Core Aesthetic Principles

**Dark Contemplative**: Deep blacks (neutral-950/900) with carefully chosen accent colors create psychological depth. This isn't minimalism—it's **intentional mystery**. The darkness invites inward exploration.

**Integral Module System**: The app's four pillars (Mind, Shadow, Body, Spirit) must be **visually and tonally distinct** while maintaining coherent design language. Each module should feel like a different room in a temple of self-discovery.

**Glass Morphism & Layering**: Use transparency (glass effect), blur, and depth to create psychological separation between levels of consciousness. Modals feel like portals. Overlays feel like fog lifting during meditation.

**Transformation Through Motion**: Every animation must serve the user's inner journey. Page transitions feel like breath cycles. Modal reveals feel like awakening. Hover states feel like touching wisdom.

---

## Design Direction: Choosing Your Aesthetic

Before building ANY interface for Aura OS, commit to ONE of these directions:

### For Wizard/Modal Interfaces (Shadow Work, IFS, 3-2-1, etc.)
**Direction**: Ritual Mysticism + Digital Minimalism
- **Tone**: Sacred, introspective, slightly archaic (respects the depth of shadow work)
- **Visual Language**: Vertical alignment (ascending consciousness), geometric mandala patterns, alchemical color accents (golds, deep purples, dark greens)
- **Typography**: Serif display font (Georgia, Noto Serif, Crimson Text) paired with clean sans-serif (Helvetica, Source Sans Pro)
- **Key Differentiator**: Each wizard step feels like a ritual, not a form. Progress bars become meditation cycles.

### For Practice/Stack Management (Browse, Tracker, Stack)
**Direction**: Athletic Clarity + Organic Growth
- **Tone**: Encouraging but honest, tracking like a runner's log, growth like a plant
- **Visual Language**: Horizontal flow (practice journey), botanical accents (leaf patterns, growth rings), earth-tone accents (sage, clay, deep greens)
- **Typography**: Geometric sans-serif (Space Mono for technical, Outfit for modern) with warm serif body (Merriweather, Crimson Text)
- **Key Differentiator**: Practice completion feels like achievement. Charts show organic growth, not machine optimization.

### For Analysis/Recommendations (AQAL, Intelligence Hub, Recommendations)
**Direction**: Cosmic Data Science + Sacred Geometry
- **Tone**: Expansive, synthesizing, suggesting patterns in chaos
- **Visual Language**: Orbital layouts (nodes and connections), sacred geometry (Flower of Life, spirals), deep space accents (indigos, teals, golds)
- **Typography**: Futuristic serif (IBM Plex Serif, Spectral) with geometric sans-serif for data (IBM Plex Mono)
- **Key Differentiator**: Data feels alive. Recommendations feel like whispered guidance, not algorithmic outputs.

### For Dashboard/Landing
**Direction**: Portal Minimalism + Intentional Breathing Space
- **Tone**: Welcoming, centered, inviting deep work
- **Visual Language**: Massive negative space, one focal point per screen, breathing room between elements, subtle animations (floating, pulsing, fading)
- **Typography**: Bold geometric or serif display font (Playfair Display, EB Garamond) with refined sans-serif (Inter, Source Sans Pro)
- **Key Differentiator**: Every element has room to breathe. The interface gets out of the way of introspection.

---

## Implementation Guidelines

### Typography
- **NEVER use**: Arial, Roboto, system fonts (they're invisible)
- **DO use distinctive choices that match Aura's journey themes**:
  - Display: Georgia, Crimson Text, Playfair Display, IBM Plex Serif, Noto Serif
  - Body: Source Sans Pro, Merriweather, Inter, Outfit
  - Mono: IBM Plex Mono, JetBrains Mono (for code/data)
- **Pair intentionally**: Serif + Sans creates dialog between analytical and intuitive

### Color & Module System
Use Aura OS's module-specific colors as ACCENT OPPORTUNITIES:
```
Mind:   Neutral-400 → Add insights of blue, silver, or clear white
Shadow: Neutral-500 → Add depth of purple, burgundy, or dark indigo
Body:   Neutral-400 → Add warmth of rust, clay, or terracotta
Spirit: Neutral-400 → Add luminosity of gold, silver, or pale green
```
- **Never flatten**: Use gradients that suggest depth (from-neutral-900 to module-color)
- **Always contrast**: Dark backgrounds demand bright, intentional accent use
- **Avoid visual noise**: Module colors should appear 1-3 times, not scattered everywhere

### Motion & Micro-interactions
Aura interfaces should feel like **guided breathing**:
- **Page Load**: Staggered reveals (animation-delay) - meditative entrance
- **Wizard Steps**: Fade/slide transitions that suggest moving through inner terrain
- **Practice Completion**: Subtle glow or bounce (never jarring) - celebrating achievement
- **Hover States**: Soft glow or lift, never aggressive color shifts
- **Modal Opens**: Soft blur of background, elegant scale-in of modal (not pop)

### Spatial Composition
- **Wizards**: Vertical centering (ascending), breathing room top/bottom
- **Dashboards**: Asymmetric layout with one dominant focal point
- **Cards**: Generous padding (especially for introspective content), subtle shadows suggesting depth
- **Grids**: Break the grid when it serves the message (unconventional placement = unconventional thought)

### Visual Details That Matter
- **Borders**: Subtle, color-coded by module, glow on hover (not color change)
- **Backgrounds**: Gradient meshes or noise textures (matches the contemplative aesthetic)
- **Shadows**: Deep, realistic (0_4px_24px_rgba(0,0,0,0.6)), suggesting depth
- **Custom Elements**: Decorative corners, subtle geometric patterns, breathing space indicators

---

## What NOT to Do

🚫 **Generic AI Aesthetics**:
- Don't use purple gradients on white (cliché AI design)
- Don't center everything (makes introspection feel sterile)
- Don't add effects that don't serve the journey
- Don't use Space Grotesk or overused modern fonts

🚫 **Ignoring Aura's Purpose**:
- Don't treat wizards like form submission (they're rituals)
- Don't make shadows work feel light or playful
- Don't obscure the deep work with skeuomorphism or 3D
- Don't add cheerful animations (introspection is serious)

🚫 **Visual Chaos**:
- Don't use all 4 module colors equally (overwhelming)
- Don't animate everything (meditation needs stillness)
- Don't sacrifice readability for aesthetics
- Don't repeat the same design across different modules

---

## Design Checklist for Every Interface

Before implementing:

- [ ] **Purpose**: Is this interface serving the user's inner journey? What transformation should it enable?
- [ ] **Module Alignment**: Does it belong to Mind/Shadow/Body/Spirit? Is that clear from visual treatment?
- [ ] **Tone**: Is the aesthetic matching the work (ritual, growth, analysis, or landing)?
- [ ] **Typography**: Are fonts distinctive and intentionally paired? Do they feel mature?
- [ ] **Motion**: Does animation serve introspection? Is there breathing room?
- [ ] **Contrast**: Is text readable? Are accents intentional and limited?
- [ ] **Details**: Are borders, shadows, and spacing precise? Does it feel finished?
- [ ] **Accessibility**: Can users with low vision navigate? Is motion not overwhelming?

---

## Code Quality Standard

Every frontend in Aura OS must be:

- **Production-grade**: No console errors, proper error handling, responsive
- **Accessible**: WCAG AA minimum, proper ARIA labels, keyboard navigation
- **Performant**: Lazy loading, optimized animations (CSS over JS when possible)
- **Maintainable**: Clean component structure, CSS variables for theming
- **Memorable**: One distinctive visual element someone will remember

---

## Module-Specific Guidance

### Mind Tools (8 Zones, Kegan, AQAL)
- **Aesthetic**: Cosmic clarity, sacred geometry
- **Color Accent**: Deep blue or silver on neutral-900
- **Animation**: Orbital motion, expanding circles, revealing connections
- **Spatial**: Nodes and connections, central focal point with radiating options

### Shadow Tools (IFS, 3-2-1, Journaling, Bias Detection)
- **Aesthetic**: Ritual introspection, transformative depth
- **Color Accent**: Deep purple or burgundy on neutral-900
- **Animation**: Gentle descending/ascending, fog clearing, veils lifting
- **Spatial**: Vertical progression, dialogue structure (two voices), mirror imagery

### Body Tools (Somatic, Workout, Bioenergetics)
- **Aesthetic**: Athletic clarity, organic warmth
- **Color Accent**: Warm rust or terracotta on neutral-900
- **Animation**: Growth motion, flowing progression, natural curves
- **Spatial**: Flowing curves, warmth radiating, embodied space

### Spirit Tools (Meditation, Jhana, Adaptive Cycle)
- **Aesthetic**: Luminous transcendence, breath and expansion
- **Color Accent**: Gold or pale green on neutral-900
- **Animation**: Breathing rhythm, luminous glow, ascending light
- **Spatial**: Centered calm, expanding breath, infinite space

---

## Remember

Every pixel in Aura OS is part of a user's journey toward self-understanding. Design is a guide. Make it beautiful, intentional, and true to the work.

**Not every interface needs to be maximalist or minimalist—it needs to be HONEST to its purpose and executed with precision.**

When in doubt: Would this design choice help someone feel safe exploring their inner world? If yes, proceed. If no, simplify.
