# Learning Tabs Design Patterns Analysis

**Purpose**: Document existing visual differentiation patterns in Learning tabs to inform the Tools tabs UI revamp while maintaining design system coherence.

**Analyzed Tabs**:
- Practice Ecology Map (`src/components/learning/PracticeEcologyMap.tsx`)
- Integral Theory (`src/components/learning/IntegralTheory.tsx`)
- Metamodern Bridge Builder (`src/components/learning/MetamodernBridgeBuilder.tsx`)

---

## 1. Practice Ecology Map

### Theme: "Living Systems Matrix"

| Attribute | Value |
|-----------|-------|
| **Dominant Color** | Emerald/teal (`emerald-400`, `teal-500`) |
| **Theme Identity** | Organic, growth, interconnection |
| **Background Pattern** | Subtle dot-grid evoking systems/network thinking |
| **Layout Preset** | `canvas` (full-width immersive) |

### Visual Patterns

```
┌─────────────────────────────────────────────────────────────┐
│  [Dot-grid SVG background - systems thinking visual]        │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ [Collapsible Panel - emerald border accent]         │   │
│  │  ┌──────┐                                           │   │
│  │  │ 🌱  │  Practice Ecology                         │   │
│  │  └──────┘  How practices ripple across quadrants    │   │
│  │                                                     │   │
│  │  [Living node cells with intensity-based glow]     │   │
│  │  [Frosted glass detail panels]                     │   │
│  │  [Quadrant dot badges for AQAL identity]           │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Key Design Elements

1. **Quadrant Accent System**:
   ```typescript
   const quadrantAccents: Record<QuadrantId, { dot: string; gradient: string }> = {
     I:   { dot: 'bg-purple-400',  gradient: 'from-purple-500 to-fuchsia-500' },
     WE:  { dot: 'bg-rose-400',    gradient: 'from-pink-500 to-rose-500' },
     IT:  { dot: 'bg-cyan-400',    gradient: 'from-blue-500 to-cyan-500' },
     ITS: { dot: 'bg-emerald-400', gradient: 'from-emerald-500 to-teal-500' },
   };
   ```

2. **Intensity-Based Cell Glow**:
   - Cells brighten based on practice intensity (0-5 scale)
   - `boxShadow: intensity > 0 ? inset 0 0 ${intensity * 3}px rgba(16, 185, 129, 0.15)`

3. **Panel Background Gradient**:
   ```css
   bg-gradient-to-br from-emerald-900/5 via-transparent to-teal-900/5
   ```

---

## 2. Integral Theory

### Theme: "Cosmology / Mandala / Prism"

| Attribute | Value |
|-----------|-------|
| **Dominant Color** | Purple/indigo (`indigo-400`, `purple-400`, `violet-400`) |
| **Theme Identity** | Cosmic, consciousness, depth |
| **Background Pattern** | Concentric ring SVG (mandala symmetry) |
| **Layout Preset** | `atlas` (asymmetric with left sidebar TOC) |

### Visual Patterns

```
┌─────────────────────────────────────────────────────────────┐
│  [Concentric ring SVG pattern - mandala/cosmic feel]        │
│  [Multiple radial gradient glows for cosmic depth]          │
│                                                             │
│  ┌────────────┐  ┌──────────────────────────────────────┐  │
│  │ Sidebar    │  │ [Collapsible Panel - indigo border]  │  │
│  │ TOC Nav    │  │  ┌──────┐                            │  │
│  │            │  │  │ 👁️  │  The Integral OS           │  │
│  │ • Hero     │  │  └──────┘                            │  │
│  │ • Altitude │  │                                      │  │
│  │ • Lines    │  │  [Prismatic accent highlights]       │  │
│  │ • States   │  │  [Radial expansion backgrounds]      │  │
│  │ • Shadow   │  │                                      │  │
│  │ • Mandala  │  └──────────────────────────────────────┘  │
│  └────────────┘                                             │
└─────────────────────────────────────────────────────────────┘
```

### Key Design Elements

1. **Concentric Ring Background SVG**:
   ```svg
   <pattern id="integral-mandala-rings" width="200" height="200">
     <circle cx="100" cy="100" r="20" stroke="indigo-400" />
     <circle cx="100" cy="100" r="40" stroke="purple-400" />
     <circle cx="100" cy="100" r="60" stroke="indigo-400" />
     <circle cx="100" cy="100" r="80" stroke="violet-400" />
     <circle cx="100" cy="100" r="95" stroke="purple-400" />
   </pattern>
   ```

2. **Ambient Radial Glows** (3 positioned strategically):
   ```css
   radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(139, 92, 246, 0.04) 30%, transparent 60%)
   ```

3. **Panel Header Gradient**:
   ```css
   bg-gradient-to-r from-indigo-900/30 via-purple-900/20 to-slate-900/30
   ```

4. **Left Sidebar Navigation**:
   - Sticky positioning (`sticky top-24`)
   - Active state: `bg-indigo-500/15 border-l-2 border-indigo-400`

---

## 3. Metamodern Bridge Builder

### Theme: "Bridge / Gradient / Dialog"

| Attribute | Value |
|-----------|-------|
| **Dominant Color** | Violet-to-amber gradient (cool ↔ warm bridge) |
| **Theme Identity** | Liminal, transitional, synthesis |
| **Background Pattern** | Horizontal flowing wave patterns |
| **Layout Preset** | `lab` (full-width workspace) |

### Visual Patterns

```
┌─────────────────────────────────────────────────────────────┐
│  [Horizontal wave SVG pattern - bridging/flow feel]         │
│  [Violet glow left, amber glow right - bridge effect]       │
│  ━━━━━━━━━━━━━━ [gradient bar] ━━━━━━━━━━━━━━               │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ [Collapsible Panel - violet border accent]          │   │
│  │  ┌──────┐                                           │   │
│  │  │ 🔗  │  Metamodern Bridge Builder                │   │
│  │  └──────┘  Translating Integral to metamodern       │   │
│  │                                                     │   │
│  │  ┌─────────────────┐  ┌─────────────────┐          │   │
│  │  │ Violet gradient │  │ Amber gradient  │          │   │
│  │  │ "Why Matters"   │  │ "How to Nav"    │          │   │
│  │  └─────────────────┘  └─────────────────┘          │   │
│  │                                                     │   │
│  │  [Liminal gradient callout: violet → amber]        │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Key Design Elements

1. **Flowing Wave Background SVG**:
   ```svg
   <pattern id="metamodern-waves" width="120" height="40">
     <path d="M0 20 Q30 10 60 20 T120 20" stroke="violet-400" />
     <path d="M0 30 Q30 20 60 30 T120 30" stroke="amber-400" />
   </pattern>
   ```

2. **Bridge Gradient** (violet ↔ amber):
   ```css
   linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(217, 119, 6, 0.08) 50%, rgba(139, 92, 246, 0.06) 100%)
   ```

3. **Horizontal Bridge Bar**:
   ```css
   linear-gradient(90deg, transparent 0%, rgba(139, 92, 246, 0.3) 30%, rgba(217, 119, 6, 0.3) 70%, transparent 100%)
   ```

4. **Panel Header Gradient**:
   ```css
   bg-gradient-to-r from-violet-900/20 via-slate-900/30 to-amber-900/15
   ```

---

## Shared Design System Components

### CollapsiblePanel Pattern

All three Learning tabs use a consistent CollapsiblePanel component:

```typescript
interface CollapsiblePanelProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;           // e.g., 'border-emerald-500'
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}
```

**Shared Styling**:
```css
/* Container */
.panel {
  @apply relative rounded-2xl overflow-hidden border-2 transition-all duration-300;
  /* Active: {color} border-opacity-40 */
  /* Inactive: border-slate-800/60 hover:border-slate-700/60 */
}

/* Background layers */
.panel-bg { @apply absolute inset-0 bg-slate-950/80-90; }
.panel-glow { /* Tab-specific gradient overlay when open */ }

/* Header button */
.panel-header {
  @apply relative w-full px-6 py-5 flex items-center justify-between transition-all duration-300;
  /* Active: bg-gradient-to-r [tab-specific] */
  /* Inactive: bg-slate-900/30 hover:bg-slate-800/40 */
}

/* Icon container */
.icon-badge {
  @apply p-2.5 rounded-xl transition-colors duration-300;
  /* Active: bg-{accent}/15 border border-{accent}/30 shadow-lg shadow-{accent}/10 */
  /* Inactive: bg-slate-800/50 border border-slate-700/50 */
}

/* Content animation */
.panel-content {
  @apply transition-all duration-500 ease-in-out;
  /* Open: max-h-[5000px] opacity-100 */
  /* Closed: max-h-0 opacity-0 overflow-hidden */
}
```

### TabShell Integration

All Learning tabs use the TabShell wrapper from `components/shared/TabShell.tsx`:

```typescript
<TabShell 
  tab="practice-ecology"
  subtitle="How practices ripple across AQAL quadrants over time"
>
  {/* Tab-specific SVG background */}
  {/* Tab-specific ambient glows */}
  {/* Tab content */}
</TabShell>
```

**Tab Theme Registry** (`components/shared/tabTheme.ts`):

| Tab | Accent | Header Gradient | Layout |
|-----|--------|-----------------|--------|
| practice-ecology | `emerald-400` | `from-emerald-950/30 via-slate-950 to-slate-950` | `canvas` |
| integral-theory | `indigo-400` | `from-indigo-950/40 via-slate-950 to-slate-950` | `atlas` |
| metamodern-bridge | `fuchsia-400` | `from-fuchsia-950/30 via-slate-950 to-slate-950` | `lab` |

---

## Tools Tabs Current State (Gap Analysis)

### Current Tools Tabs Structure

| Tab | File | Current Pattern |
|-----|------|-----------------|
| Mind Tools | `components/tabs/MindToolsTab.tsx` | Simple header + SectionDivider + ToolCard grid |
| Body Tools | `components/tabs/BodyToolsTab.tsx` | Same pattern, emerald-400 icons |
| Shadow Tools | `components/tabs/ShadowToolsTab.tsx` | Purple-400 theme, lg:col-span-3 variants |
| Spirit Tools | `components/tabs/SpiritToolsTab.tsx` | Amber-400 theme, featured gradient sections |

### Missing Features vs Learning Tabs

| Feature | Learning Tabs | Tools Tabs |
|---------|--------------|------------|
| TabShell wrapper | ✅ All use it | ❌ None use it |
| Distinctive SVG backgrounds | ✅ Unique per tab | ❌ None |
| Ambient radial glows | ✅ Themed per tab | ❌ None |
| CollapsiblePanel sections | ✅ Consistent pattern | ❌ Not implemented |
| Theme registry entries | ✅ Defined | ❌ Not defined |
| Layout presets | ✅ Applied via TabShell | ❌ Manual padding |

---

## Recommendations for Tools Tabs Revamp

### 1. Add TabShell Integration

Add theme entries to `tabTheme.ts`:

```typescript
'mind-tools': {
  label: 'Mind Tools',
  icon: Brain,
  accent: 'blue-400',
  headerBg: 'from-blue-950/30 via-slate-950 to-slate-950',
  pageBg: 'bg-gradient-to-b from-slate-950 via-blue-950/10 to-slate-950',
  surfaceBg: 'bg-slate-900/40 border-blue-800/25',
  preset: 'lab',
  texture: 'radial-gradient(ellipse at 50% 30%, rgba(59, 130, 246, 0.04) 0%, transparent 50%)',
},

'body-tools': {
  label: 'Body Tools',
  icon: Activity,
  accent: 'emerald-400',
  headerBg: 'from-emerald-950/30 via-slate-950 to-slate-950',
  pageBg: 'bg-gradient-to-b from-slate-950 via-emerald-950/10 to-slate-950',
  surfaceBg: 'bg-slate-900/40 border-emerald-800/25',
  preset: 'lab',
  texture: 'radial-gradient(ellipse at 50% 50%, rgba(16, 185, 129, 0.03) 0%, transparent 50%)',
},

'shadow-tools': {
  label: 'Shadow Tools',
  icon: Moon,
  accent: 'purple-400',
  headerBg: 'from-purple-950/40 via-slate-950 to-slate-950',
  pageBg: 'bg-gradient-to-br from-slate-950 via-purple-950/15 to-slate-950',
  surfaceBg: 'bg-slate-900/50 border-purple-800/30',
  preset: 'lab',
  glow: '0 0 40px rgba(167, 139, 250, 0.04)',
},

'spirit-tools': {
  label: 'Spirit Tools',
  icon: Sparkles,
  accent: 'amber-400',
  headerBg: 'from-amber-950/30 via-slate-950 to-slate-950',
  pageBg: 'bg-gradient-to-b from-slate-950 via-amber-950/10 to-slate-950',
  surfaceBg: 'bg-slate-900/40 border-amber-800/25',
  preset: 'lab',
  glow: '0 0 30px rgba(251, 191, 36, 0.03)',
},
```

### 2. Create Distinctive Background Patterns

| Tab | Pattern Theme | SVG Suggestion |
|-----|---------------|----------------|
| Mind Tools | Neural/Synaptic | Branching node network |
| Body Tools | Organic/Cellular | Honeycomb or organic shapes |
| Shadow Tools | Dark/Mysterious | Void circles or eclipse shapes |
| Spirit Tools | Sacred/Radiant | Sunburst or lotus patterns |

### 3. Implement CollapsiblePanel for Tool Sections

Group related wizards into collapsible sections:

```typescript
// Mind Tools sections
- Developmental Assessment (Kegan)
- Schema Therapy (Schema Detective)
- Metacognitive Wizards (Bias, S-O, Perspective, Polarity)
- Integral Analysis (8 Zones, Adaptive Cycle)
```

### 4. Add Ambient Glows

Match the Learning tabs pattern with positioned radial gradients:

```typescript
<div 
  className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full pointer-events-none -z-10"
  style={{
    background: 'radial-gradient(circle, rgba(59, 130, 246, 0.06) 0%, transparent 60%)'
  }}
/>
```

---

## Design Tokens Summary

### Color Palette by Tab Domain

| Domain | Primary | Secondary | Accent |
|--------|---------|-----------|--------|
| Learning: Ecology | emerald-500 | teal-500 | emerald-400 |
| Learning: Theory | indigo-500 | purple-500 | indigo-400 |
| Learning: Bridge | violet-500 | amber-500 | fuchsia-400 |
| Tools: Mind | blue-500 | cyan-500 | blue-400 |
| Tools: Body | emerald-500 | green-500 | emerald-400 |
| Tools: Shadow | purple-500 | indigo-500 | purple-400 |
| Tools: Spirit | amber-500 | yellow-500 | amber-400 |

### Opacity Levels (Consistent Across Tabs)

| Use Case | Opacity |
|----------|---------|
| Background glow | 0.03-0.08 |
| Panel overlay (open) | 0.20-0.30 |
| Border active | 0.40 |
| Border inactive | 0.60 |
| Icon badge bg (active) | 0.15 |
| Icon badge border (active) | 0.30 |
| Shadow glow | 0.10 |

---

## Implementation Priority

1. **Phase 1**: Add TabShell wrapper + theme registry entries
2. **Phase 2**: Add distinctive SVG background patterns
3. **Phase 3**: Implement CollapsiblePanel sections
4. **Phase 4**: Add ambient glow effects
5. **Phase 5**: Refine and iterate based on visual coherence

---

*Last updated: December 2025*
*Analysis covers: PracticeEcologyMap, IntegralTheory, MetamodernBridgeBuilder*
*Target: MindToolsTab, BodyToolsTab, ShadowToolsTab, SpiritToolsTab revamp*
