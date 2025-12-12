# ILP Mastery Game - Design System
## Design Tokens & Visual Language

### Color System

#### Module-Specific Palettes
```css
/* Core - Amber/Gold (Center/Foundation) */
--core-primary: #F59E0B;
--core-light: #FCD34D;
--core-dark: #D97706;
--core-glow: rgba(245, 158, 11, 0.3);

/* Body - Red/Fire (Physical/Energy) */
--body-primary: #EF4444;
--body-light: #FCA5A5;
--body-dark: #DC2626;
--body-glow: rgba(239, 68, 68, 0.3);

/* Mind - Blue/Neural (Cognitive/Clarity) */
--mind-primary: #3B82F6;
--mind-light: #93C5FD;
--mind-dark: #2563EB;
--mind-glow: rgba(59, 130, 246, 0.3);

/* Spirit - Purple/Cosmic (Transcendence) */
--spirit-primary: #8B5CF6;
--spirit-light: #C4B5FD;
--spirit-dark: #7C3AED;
--spirit-glow: rgba(139, 92, 246, 0.3);

/* Shadow - Slate/Deep (Mystery/Depth) */
--shadow-primary: #64748B;
--shadow-light: #94A3B8;
--shadow-dark: #475569;
--shadow-glow: rgba(100, 116, 139, 0.3);

/* Theory - Teal/Knowledge (Integration) */
--theory-primary: #14B8A6;
--theory-light: #5EEAD4;
--theory-dark: #0F766E;
--theory-glow: rgba(20, 184, 166, 0.3);
```

#### Mastery Tiers
```css
/* Tier Colors */
--tier-bronze: #CD7F32;
--tier-bronze-glow: rgba(205, 127, 50, 0.4);

--tier-silver: #C0C0C0;
--tier-silver-glow: rgba(192, 192, 192, 0.4);

--tier-gold: #FFD700;
--tier-gold-glow: rgba(255, 215, 0, 0.5);

--tier-platinum: #E5E4E2;
--tier-platinum-glow: rgba(229, 228, 226, 0.5);
```

#### Feedback Colors
```css
/* Interaction Feedback */
--correct-primary: #10B981;
--correct-glow: rgba(16, 185, 129, 0.4);

--incorrect-primary: #EF4444;
--incorrect-glow: rgba(239, 68, 68, 0.4);

--hint-primary: #F59E0B;
--hint-glow: rgba(245, 158, 11, 0.3);

--xp-gain: #8B5CF6;
--xp-glow: rgba(139, 92, 246, 0.5);
```

---

### Typography Scale

```css
/* Display - Cormorant Garamond (already in project) */
.text-display-xl {
  font-family: 'Cormorant Garamond', serif;
  font-size: 4.5rem;    /* 72px */
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.text-display-lg {
  font-family: 'Cormorant Garamond', serif;
  font-size: 3.5rem;    /* 56px */
  line-height: 1.1;
  letter-spacing: -0.01em;
}

.text-display-md {
  font-family: 'Cormorant Garamond', serif;
  font-size: 2.5rem;    /* 40px */
  line-height: 1.2;
}

/* Body - IBM Plex Sans (already in project) */
.text-body-xl { font-size: 1.25rem; line-height: 1.7; }
.text-body-lg { font-size: 1.125rem; line-height: 1.7; }
.text-body-md { font-size: 1rem; line-height: 1.6; }
.text-body-sm { font-size: 0.875rem; line-height: 1.5; }

/* Mono - JetBrains Mono (already in project) */
.text-mono {
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 0.02em;
}
```

---

### Component Patterns

#### Module Pod
```tsx
/* Visual representation of each ILP module */
.module-pod {
  /* Base structure */
  position: relative;
  aspect-ratio: 1;
  border-radius: 1.5rem;
  overflow: hidden;

  /* Glass morphism */
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(20px);
  border: 2px solid rgba(255, 255, 255, 0.1);

  /* Interactive */
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.module-pod:hover {
  transform: translateY(-8px) scale(1.02);
  border-color: var(--module-color);
  box-shadow:
    0 20px 40px rgba(0, 0, 0, 0.4),
    0 0 40px var(--module-glow);
}

/* Active/selected state */
.module-pod.active {
  border-color: var(--module-color);
  box-shadow: 0 0 30px var(--module-glow);
}
```

#### Mastery Ring
```tsx
/* Circular progress indicator around module pods */
.mastery-ring {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  background: conic-gradient(
    var(--tier-color) calc(var(--progress) * 1%),
    rgba(255, 255, 255, 0.1) calc(var(--progress) * 1%)
  );
  padding: 3px;

  /* Glow effect */
  filter: drop-shadow(0 0 12px var(--tier-glow));

  /* Rotation animation */
  animation: rotate 20s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
```

#### XP Gain Animation
```tsx
/* Animated XP popup */
.xp-gain-popup {
  position: fixed;
  z-index: 9999;

  /* Typography */
  font-family: 'Cormorant Garamond', serif;
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--xp-gain);
  text-shadow: 0 0 20px var(--xp-glow);

  /* Animation */
  animation: xp-float 2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  pointer-events: none;
}

@keyframes xp-float {
  0% {
    opacity: 0;
    transform: translateY(0) scale(0.5);
  }
  20% {
    opacity: 1;
    transform: translateY(-40px) scale(1.2);
  }
  80% {
    opacity: 1;
    transform: translateY(-80px) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-120px) scale(0.8);
  }
}
```

#### Achievement Badge
```tsx
/* Unlockable achievement display */
.achievement-badge {
  width: 80px;
  height: 80px;
  border-radius: 50%;

  /* Metallic gradient based on rarity */
  background: linear-gradient(135deg,
    var(--badge-light),
    var(--badge-primary),
    var(--badge-dark)
  );

  /* Shine effect */
  position: relative;
  overflow: hidden;
}

.achievement-badge::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    45deg,
    transparent 30%,
    rgba(255, 255, 255, 0.3) 50%,
    transparent 70%
  );
  animation: shine 3s infinite;
}

@keyframes shine {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}

/* Rarity-specific styles */
.achievement-badge.common { --badge-primary: #94A3B8; }
.achievement-badge.rare { --badge-primary: #3B82F6; }
.achievement-badge.epic { --badge-primary: #8B5CF6; }
.achievement-badge.legendary { --badge-primary: #FFD700; }
```

#### Difficulty Heat Indicator
```tsx
/* Visual difficulty indicator on question cards */
.difficulty-heat {
  width: 4px;
  height: 100%;
  position: absolute;
  left: 0;
  top: 0;

  /* Gradient based on difficulty */
  background: linear-gradient(
    to bottom,
    var(--difficulty-color),
    transparent
  );

  /* Glow animation */
  box-shadow: 0 0 12px var(--difficulty-color);
  animation: pulse-glow 2s ease-in-out infinite;
}

@keyframes pulse-glow {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* Difficulty colors */
.difficulty-heat.beginner { --difficulty-color: #10B981; }
.difficulty-heat.intermediate { --difficulty-color: #F59E0B; }
.difficulty-heat.advanced { --difficulty-color: #EF4444; }
.difficulty-heat.ultra { --difficulty-color: #8B5CF6; }
```

---

### Animation Keyframes

```css
/* Correct answer burst */
@keyframes correct-burst {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 var(--correct-glow);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 30px 10px var(--correct-glow);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 var(--correct-glow);
  }
}

/* Incorrect shake */
@keyframes incorrect-shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-8px); }
  20%, 40%, 60%, 80% { transform: translateX(8px); }
}

/* Level up celebration */
@keyframes level-up-celebration {
  0% {
    transform: scale(0) rotate(0deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.2) rotate(180deg);
    opacity: 1;
  }
  100% {
    transform: scale(1) rotate(360deg);
    opacity: 1;
  }
}

/* Mastery tier promotion */
@keyframes tier-promotion {
  0%, 100% {
    transform: scale(1) rotateY(0deg);
  }
  50% {
    transform: scale(1.3) rotateY(180deg);
  }
}

/* Streak flame flicker */
@keyframes flame-flicker {
  0%, 100% {
    transform: scale(1) translateY(0);
    filter: brightness(1);
  }
  25% {
    transform: scale(1.05) translateY(-2px);
    filter: brightness(1.2);
  }
  75% {
    transform: scale(0.95) translateY(1px);
    filter: brightness(0.9);
  }
}

/* Particle burst (for correct answers) */
@keyframes particle-burst {
  0% {
    transform: translate(0, 0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(
      calc(var(--x) * 100px),
      calc(var(--y) * 100px)
    ) scale(0);
    opacity: 0;
  }
}
```

---

### Spacing System

```css
/* Consistent spacing scale */
--space-xs: 0.25rem;    /* 4px */
--space-sm: 0.5rem;     /* 8px */
--space-md: 1rem;       /* 16px */
--space-lg: 1.5rem;     /* 24px */
--space-xl: 2rem;       /* 32px */
--space-2xl: 3rem;      /* 48px */
--space-3xl: 4rem;      /* 64px */
--space-4xl: 6rem;      /* 96px */
```

---

### Shadow System

```css
/* Elevation shadows */
--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
--shadow-md: 0 4px 12px rgba(0, 0, 0, 0.4);
--shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.5);
--shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.6);

/* Glow shadows (colored) */
--glow-sm: 0 0 8px var(--glow-color);
--glow-md: 0 0 16px var(--glow-color);
--glow-lg: 0 0 32px var(--glow-color);
```

---

### Module Theme Environments

Each module gets a unique visual environment when taking the quiz:

#### Body Module Theme
```css
.quiz-environment.body {
  /* Training arena aesthetic */
  background: linear-gradient(135deg, #7F1D1D 0%, #1F2937 100%);

  /* Muscle fiber texture overlay */
  background-image:
    radial-gradient(circle at 20% 30%, rgba(239, 68, 68, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 70%, rgba(220, 38, 38, 0.15) 0%, transparent 50%);

  /* Animated energy particles */
  --particle-color: var(--body-primary);
}

.quiz-environment.body .question-card {
  background: rgba(127, 29, 29, 0.3);
  border-color: var(--body-primary);
  box-shadow: 0 0 30px var(--body-glow);
}
```

#### Shadow Module Theme
```css
.quiz-environment.shadow {
  /* Cave/underground aesthetic */
  background: radial-gradient(ellipse at top, #334155 0%, #0F172A 100%);

  /* Stone texture */
  background-image: url('data:image/svg+xml,...'); /* SVG noise pattern */

  /* Fog effect */
  position: relative;
}

.quiz-environment.shadow::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgba(100, 116, 139, 0.2) 50%,
    transparent 100%
  );
  animation: fog-drift 8s ease-in-out infinite;
  pointer-events: none;
}

@keyframes fog-drift {
  0%, 100% { opacity: 0.3; transform: translateY(0); }
  50% { opacity: 0.6; transform: translateY(20px); }
}
```

#### Mind Module Theme
```css
.quiz-environment.mind {
  /* Neural network visualization */
  background: radial-gradient(ellipse at center, #1E3A8A 0%, #0F172A 100%);

  /* Animated network connections */
  position: relative;
}

/* SVG neural network overlay */
.quiz-environment.mind .neural-network {
  position: absolute;
  inset: 0;
  opacity: 0.2;

  /* Animated synapses */
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  animation: synapse-fire 3s linear infinite;
}

@keyframes synapse-fire {
  to { stroke-dashoffset: 0; }
}
```

#### Spirit Module Theme
```css
.quiz-environment.spirit {
  /* Cosmic/ethereal */
  background: radial-gradient(ellipse at center, #581C87 0%, #0F172A 100%);

  /* Starfield */
  background-image: radial-gradient(white 1px, transparent 1px);
  background-size: 50px 50px;
  animation: starfield-drift 60s linear infinite;
}

@keyframes starfield-drift {
  from { background-position: 0 0; }
  to { background-position: 50px 50px; }
}

/* Floating particles */
.quiz-environment.spirit .particle {
  position: absolute;
  width: 2px;
  height: 2px;
  background: var(--spirit-light);
  border-radius: 50%;
  box-shadow: 0 0 6px var(--spirit-glow);
  animation: float-particle 10s ease-in-out infinite;
}
```

---

### Micro-Interaction Patterns

```tsx
/* Answer selection ripple */
.answer-option:active::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%);
  animation: ripple 0.6s ease-out;
}

@keyframes ripple {
  from {
    transform: scale(0);
    opacity: 1;
  }
  to {
    transform: scale(2);
    opacity: 0;
  }
}

/* Confidence meter interaction */
.confidence-slider::-webkit-slider-thumb {
  transition: all 0.2s;
}

.confidence-slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
  box-shadow: 0 0 12px var(--mind-glow);
}

/* Lifeline button activation */
.lifeline-button.active {
  animation: lifeline-pulse 1s ease-in-out infinite;
}

@keyframes lifeline-pulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 var(--hint-glow);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 20px 4px var(--hint-glow);
  }
}
```

---

### Accessibility Enhancements

```css
/* Focus visible states */
*:focus-visible {
  outline: 2px solid var(--module-color, #8B5CF6);
  outline-offset: 4px;
  border-radius: 4px;
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* High contrast mode support */
@media (prefers-contrast: high) {
  .module-pod {
    border-width: 3px;
  }

  .mastery-ring {
    filter: none;
  }
}
```

---

This design system provides the foundation for the ILP Mastery Game visual language. All components will reference these tokens for consistency.
