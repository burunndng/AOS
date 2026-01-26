# 💠 Subagents

Specialized subagents handle complex, autonomous tasks. Spawn them with the `Task` tool.

---

## Icon Generator Subagent

**File:** `icon-generator.md`

### Quick Start

To create a new sacred geometry icon, use this pattern:

```typescript
// In Claude Code, spawn the icon-generator subagent
Task(
  description: "Create a [IconName]Icon for [concept/description]",
  prompt: "[Full contents of .claude/subagents/icon-generator.md]",
  subagent_type: "general-purpose",
  max_turns: 15
)
```

### Example Requests

```
1. Create a MeditationIcon for tracking meditation practice and mindfulness
2. Generate a VortexIcon representing energy spirals and movement dynamics
3. Design a NexusIcon symbolizing connection hubs and network centers
4. Create a SanctuaryIcon for representing protected inner space
5. Generate a TransformationIcon for alchemical transmutation processes
```

### What the Subagent Returns

```
✅ Icon Created: [Name]Icon

📁 File: components/visualizations/SacredGeometryIcons/[Name]Icon.tsx
📝 Registered in:
  - components/visualizations/SacredGeometryIcons/index.ts
  - data/toolsData.ts (IconName union)
  - lib/iconMap.ts (mapping)

🔍 Verification:
  - Type-check: ✅ PASS
  - Build: ✅ PASS

🎨 Design Summary:
  [Visual description of the icon]

📐 Geometry:
  - Anchor: (12, 12)
  - Symmetry: [type]
  - Primary shape: [description]

Usage:
{React.createElement(getIconComponent('[Name]') || 'div', { size: 32, className: 'text-amber-400' })}
```

### Integration After Creation

Once the subagent completes:

1. **Verify files exist** in correct locations
2. **Use the icon in components:**
   ```tsx
   {React.createElement(getIconComponent('MeditationIcon') || 'div', {
     size: 32,
     className: 'text-amber-400'
   })}
   ```
3. **Test at multiple sizes:** 24px, 64px, 256px, 256px
4. **Verify with color themes:** Test with different parent text colors

### Constraints the Subagent Enforces

- ✅ ViewBox: `0 0 24 24` (always)
- ✅ Grid center: `(12, 12)` (always)
- ✅ Colors: `{color}` prop only (never hardcoded)
- ✅ Stroke hierarchy: 2px → 1.5px → 1px → 0.5px → filled
- ✅ Safe bounds: coordinates 2–22 only
- ✅ No root SVG transforms
- ✅ All files registered (3 locations required)

### Common Patterns to Request

#### Energy/Chakra Icons
- "Create a ChakraIcon for chakra visualization and energy centers"
- "Generate a RadianceIcon for light, illumination, and spiritual radiance"
- "Design an AuraIcon for personal energy field representation"

#### Connection/Network Icons
- "Create a BridgeIcon for connection and communication between domains"
- "Generate a PortalIcon for gateways, transitions, and pathways"
- "Design a NexusIcon for connection hubs and convergence points"

#### Knowledge/Mind Icons
- "Create a LuminanceIcon for clarity, insight, and understanding"
- "Generate a SynapseIcon for neural networks and thought patterns"
- "Design a ArchiveIcon for knowledge storage and memory"

#### Growth/Transformation Icons
- "Create a BlossomIcon for growth, awakening, and unfolding"
- "Generate a CycleIcon for cycles, seasons, and renewal"
- "Design a TransmutationIcon for transformation and evolution"

#### Protection/Boundary Icons
- "Create a SanctuaryIcon for sacred space and protection"
- "Generate a VeiledIcon for mystery and the unknown"
- "Design a SheathIcon for boundaries and containment"

### Troubleshooting

**Icon doesn't render?**
- Check `iconMap.ts` has correct mapping
- Verify `IconName` type in `toolsData.ts` includes the new icon
- Run `npm run type-check` to see errors

**Type errors?**
- Ensure exact name match in all 3 registration files
- Check spelling (PascalCase)
- Verify export in `index.ts` matches filename

**Build fails?**
- Look for hardcoded colors in SVG (use `{color}` instead)
- Check for transforms on root `<svg>` element
- Verify coordinates within 2–22 range

---

## Future Subagents

Planned specialized subagents:

- **test-generator**: Autonomous test creation for components/services
- **refactor-coordinator**: Large-scale refactoring orchestration
- **db-migrator**: Database schema and migration management
- **performance-analyzer**: Automated performance profiling and optimization

---

## Creating New Subagents

To create a new subagent:

1. **Create file:** `.claude/subagents/[name].md`
2. **Structure:**
   - Clear mission statement
   - Constraints and rules (mandatory items)
   - Step-by-step execution protocol
   - Examples and error handling
   - Pre-completion checklist
3. **Update CLAUDE.md:** Add subagent reference to "Subagent Delegation" section
4. **Document:** Add to this README.md

---

## See Also

- **Main Agent Configuration:** `CLAUDE.md` → "Subagent Delegation"
- **Icon Skill Reference:** `.claude/skills/sacred-geometry-icon-generator.md`
- **Icon Output Directory:** `components/visualizations/SacredGeometryIcons/`
