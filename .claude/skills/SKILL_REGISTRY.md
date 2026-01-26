# AOS Skills Registry

## Available Skills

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

## Future Skills (Planned)

- **ai-prompt-tuning**: Optimize AI prompts for better LLM responses
- **test-generator-advanced**: Generate complex integration tests
- **performance-profiler**: Profile component rendering and identify bottlenecks
- **theme-generator**: Generate new color themes for AOS
- **visualization-builder-3d**: Create Three.js 3D visualizations
