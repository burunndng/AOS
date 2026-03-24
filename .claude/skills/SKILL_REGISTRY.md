# AOS Skills Registry

## Available Skills

### wizard-upgrade
**Status**: Published
**File**: `.claude/skills/wizard-upgrade/SKILL.md`
**Purpose**: Full autonomous audit → plan → implement → build → push pipeline for any wizard
**When to Use**: `/wizard-upgrade [WizardName]` to uplevel a wizard end-to-end without manual handoffs

### sacred-geometry-icon-generator
**Status**: Published
**File**: `.claude/skills/sacred-geometry-icon-generator.md`
**Purpose**: Generate new SVG sacred geometry icons for AOS
**When to Use**: Creating new icons for tools, wizards, or visualizations

**Key Features**:
- SVG structure with stroke hierarchy (2px → 1.5px → 1px → 0.5px)
- Automatic `currentColor` theming support
- Step-by-step generation workflow
- Template-based icon creation
- Integration with iconMap.ts and type system
- Design principles from existing icons (22 total)

**Quick Start**:
```
1. Define icon concept (name, symbolism, usage, category)
2. Design SVG paths using stroke hierarchy
3. Create file: components/visualizations/SacredGeometryIcons/[IconName]Icon.tsx
4. Export in index.ts
5. Register type in data/toolsData.ts IconName union
6. Add mapping in lib/iconMap.ts
7. Verify: npm run type-check && npm run build
```

**Icon Categories**:
- Universal/General (6): WorldEngine, VectorGate, Algorithm, Chronolith, Crucible, Aegis
- Body Module (3): VesselFrame, PulseMatrix, SenseMandala
- Mind Module (3): SynapseNetwork, EngramArchive, FocusAperture
- Spirit Module (2): AscensionFlame, InfiniteBridge
- Shadow Module (2): VoidEclipse, UmbraFragment
- Plus 6 originals (SET 1+2)

**Example Use Cases**:
- Generate MeditationIcon for meditation practices
- Create TransformationIcon for alchemy/shadow work
- Build IntegrationIcon for wholeness themes
- Design AwakeningIcon for consciousness work

**Related Documentation**:
- Icon directory: `components/visualizations/SacredGeometryIcons/`
- Type definitions: `data/toolsData.ts` (IconName type)
- Runtime mapper: `lib/iconMap.ts`

---

### aos-onboarding
**Status**: Published
**File**: `.claude/skills/aos-onboarding/SKILL.md`
**Purpose**: Build or improve AOS onboarding flows and first-session experiences
**When to Use**: Modifying AppOnboarding slides, changing gateway wizards, adding welcome flows, improving new-user time-to-insight

**Key Features**:
- 5-slide bottom-sheet architecture with Framer Motion transitions
- Gateway wizard selection criteria (completable ≤8 min, real personalized insight)
- Module color system (amber/teal/purple/emerald) per slide
- Return-user detection and re-engagement patterns
- Implementation quality checklist (a11y, storage, mobile)

**Quick Start**:
```
1. Read AppOnboarding.tsx to understand the slides array shape
2. Apply module accent colors: Spirit→amber, Mind→teal, Shadow→purple, Body→emerald
3. Use StorageManager.setUntyped for all storage writes (never direct localStorage)
4. Wire onStartWizard prop in App.tsx via NavigationContext.setActiveWizard
5. Reset onboarding to test: localStorage.removeItem('aura-has-onboarded')
```

**Related Files**:
- `components/shared/AppOnboarding.tsx` — 5-slide modal and slide data
- `components/GateScreen.tsx` — session gate screen
- `App.tsx` — onboarding orchestration and prop wiring
- `.claude/lib/storageManager.ts` — persistence layer

---

## Future Skills (Planned)

- **ai-prompt-tuning**: Optimize AI prompts for better LLM responses
- **test-generator-advanced**: Generate complex integration tests
- **performance-profiler**: Profile component rendering and identify bottlenecks
- **theme-generator**: Generate new color themes for AOS
- **visualization-builder-3d**: Create Three.js 3D visualizations
