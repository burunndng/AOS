
## `ilp-framework.md`

```markdown
# ILP Domain Reference

This file defines the Integral Life Practice framework. For this QA scan, use it to verify end-to-end user flows — not to inventory what's missing.

## Core Modules

### 1. Body
Physical practice. Exercise, nutrition, subtle body awareness.
- **End-to-end flow:** User navigates to Body → selects/starts a practice → completes it → entry is saved → visible in history
- **Key interaction:** logging a practice session with type, duration, notes

### 2. Mind
Cognitive development. Study, reflection, intellectual engagement.
- **End-to-end flow:** User navigates to Mind → engages with cognitive practice → entry saved → visible in history
- **Key interaction:** journaling, study logging, or cognitive exercise completion

### 3. Spirit
Contemplative practice. Meditation, prayer, nature communion.
- **End-to-end flow:** User navigates to Spirit → starts contemplative practice (timer, guided, or freeform) → completes → entry saved → visible in history
- **Key interaction:** meditation timer or practice session logging

### 4. Shadow
Psychological integration. Working with disowned/projected aspects.
- **End-to-end flow:** User navigates to Shadow → engages with 3-2-1 process or equivalent → reflection saved → visible in history
- **Key interaction:** interactive 3-2-1 process (Face It → Talk to It → Be It), not just informational text
- **QA note:** This module commonly gets built as static content. Verify there's an actual interactive flow.

### 5. Ethics
Moral development and ethical reflection.
- **End-to-end flow:** User navigates to Ethics → engages with ethical practice → entry saved → visible in history
- **Key interaction:** ethical reflection, dilemma engagement, or values practice

### 6. Relationships
Interpersonal development and communication.
- **End-to-end flow:** Navigate → practice → save → history
- **Key interaction:** relationship practice logging or communication exercise

### 7. Work/Vocation
Engaged contribution, career, service, life purpose.
- **End-to-end flow:** Navigate → practice → save → history
- **Key interaction:** vocation reflection or contribution logging

### 8. Emotions
Emotional intelligence, awareness, regulation.
- **End-to-end flow:** Navigate → practice → save → history
- **Key interaction:** mood tracking or emotional awareness exercise

## Cross-Module Integration

For QA purposes, check:
- Is there a unified dashboard showing activity across modules?
- Can users see all their practice in one place?
- Do modules reference or link to each other?
- Does the app feel like one integrated practice or disconnected pages?

## Practice Tiers (if implemented)

- **1-Minute Modules:** Ultra-quick daily practices
- **Gold Star Practice:** Focused, deeper engagement
- **3-Body Workout:** Intensive multi-module session

Check: if tiers exist, does each tier's flow work end-to-end?
```

---
