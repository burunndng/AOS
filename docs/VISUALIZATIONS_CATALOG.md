# Visualization Components Catalog

Complete catalog of all visualization components in the AOS (Aura ILP) project.

---

## 📊 Statistics

- **Total Visualizations**: 8
- **Combined Size**: ~197KB
- **Technologies**: D3.js (2), Three.js (4), React/CSS (2)
- **Added**: December 2024 (PR #508)
- **Location**: `/components/visualizations/`

---

## 🎨 Component Directory

### 1. 📚 ILPKnowledgeGraph
**Interactive force-directed graph of all ILP concepts**

- **File**: `ILPKnowledgeGraph.tsx` (54KB)
- **Tech**: D3.js force simulation
- **Type**: 2D Network Graph
- **Interactive**: ✅ Drag, zoom, pan
- **Content**: 100+ nodes across 5 categories

**What it shows**:
- Core ILP concepts (Body, Mind, Spirit, Shadow modules)
- Practice relationships and dependencies
- Concept importance ratings
- Detailed descriptions via tooltips

**Features**:
- Force-directed layout with collision detection
- Color-coded by category
- Node size based on importance
- Zoomable and pannable
- Draggable nodes with physics

**Use cases**:
- Learning ILP framework
- Understanding practice relationships
- Discovering new practices
- Visual reference for concept dependencies

---

### 2. 🧠 ConsciousnessGraph
**Comparative visualization of consciousness models**

- **File**: `ConsciousnessGraph.tsx` (34KB)
- **Tech**: Three.js 3D + React
- **Type**: 3D Comparative Model
- **Interactive**: ✅ Toggle views, select levels
- **Content**: Leary's 8 Circuits + Wilber's States

**What it shows**:
- Timothy Leary's 8-Circuit Model of Consciousness
- Ken Wilber's States of Consciousness
- Relationships and differences between models
- Stage interpretations and insights

**Features**:
- 3D rotating rings visualization
- View modes: Both, Leary-only, Wilber-only
- Expandable detail cards
- Side-by-side comparison
- Color-coded by circuit/state

**Use cases**:
- Understanding consciousness models
- Comparing different frameworks
- Theoretical study
- Educational reference

---

### 3. 🎯 ILPGraphQuiz
**Gamified quiz system for ILP knowledge**

- **File**: `ILPGraphQuiz.tsx` (20KB)
- **Tech**: React + custom quiz engine
- **Type**: Interactive Quiz
- **Interactive**: ✅ Full quiz experience
- **Content**: Multiple categories and difficulty levels

**What it shows**:
- Quiz questions across ILP domains
- Score tracking and statistics
- Progress over time
- Category-specific performance

**Features**:
- Mission Control-style interface
- Themed quiz environments
- Enhanced question cards
- Progress tracking with localStorage
- Category stats (Body, Mind, Spirit, Shadow)
- Difficulty levels (Beginner, Intermediate, Advanced)
- Mission debrief with analysis

**Use cases**:
- Testing ILP knowledge
- Learning through repetition
- Tracking mastery progress
- Gamified education

---

### 4. 🔄 InsightOuroborosVisualizer
**3D visualization of 16 insight stages (Progress of Insight)**

- **File**: `InsightOuroborosVisualizer.tsx` (28KB)
- **Tech**: Three.js 3D
- **Type**: 3D Circular Path
- **Interactive**: ✅ Stage selection, orbital controls
- **Content**: 16 stages of insight meditation

**What it shows**:
- Progress of Insight map (Mahasi tradition)
- 4 phases of insight development
- Stage characteristics and transitions
- Circular nature of insight cycles

**Features**:
- 3D ouroboros (snake eating tail) visualization
- Phase-based color coding
- Interactive stage selection
- Smooth camera transitions
- Stage descriptions

**Phases**:
1. **Pre-Vipassana** (Stages 1-4): Cool blues
2. **Vipassana Begins** (Stages 5-6): Warm copper/peach
3. **Dark Night** (Stages 7-10): Deep rust/burgundy
4. **High Equanimity** (Stages 11-16): Bright teals/greens

**Use cases**:
- Understanding insight meditation progress
- Mapping personal practice experience
- Educational tool for meditation students
- Progress tracking reference

---

### 5. 🌀 JhanaSpiralVisualizer
**Simple 2D visualization of jhana states**

- **File**: `JhanaSpiralVisualizer.tsx` (9.2KB)
- **Tech**: React with CSS/SVG
- **Type**: 2D Spiral
- **Interactive**: ✅ Hover, select
- **Content**: 10 jhana levels

**What it shows**:
- Jhana progression from Access to 8th Jhana
- State characteristics
- Progression pathway

**Features**:
- Lightweight, fast-loading
- Color-coded states
- Hover descriptions
- Click to select
- Simple, clean design

**Use cases**:
- Quick jhana reference
- Mobile-friendly alternative
- Practice planning
- Light educational tool

---

### 6. 🎪 JhanaSpiralVisualizer3D
**3D upward spiral of jhana meditation states**

- **File**: `JhanaSpiralVisualizer3D.tsx` (19KB)
- **Tech**: Three.js 3D
- **Type**: 3D Vertical Spiral
- **Interactive**: ✅ Orbital controls, click selection
- **Content**: 10 jhana levels with 3D progression

**What it shows**:
- Material jhanas (1st-4th)
- Immaterial jhanas (5th-8th)
- Access and Momentary Concentration
- Upward progression through states

**Features**:
- 3D upward spiral path
- Metallic, sophisticated colors
- Interactive sphere nodes
- OrbitControls for camera
- Connecting tubes between states
- Emissive glow effects

**Used in**: `components/wizards/JhanaTracker.tsx`

**Use cases**:
- JhanaTracker visualization
- Understanding jhana progression
- Immersive learning experience
- Practice goal setting

---

### 7. 📅 PracticeFrequencyHeatmap
**Calendar heatmap of daily practice completions**

- **File**: `PracticeFrequencyHeatmap.tsx` (11KB)
- **Tech**: D3.js SVG heatmap
- **Type**: 2D Calendar Grid
- **Interactive**: ✅ Tooltips, module filtering
- **Content**: Practice completion history

**What it shows**:
- Daily practice completions (past 90 days)
- Module-based activity (Body, Mind, Spirit, Shadow)
- Completion frequency patterns
- Practice streaks

**Features**:
- GitHub-style contribution graph
- Module color coding
- Tooltip with date and practices
- Responsive design
- Legend with module names

**Module Colors**:
- 🟧 Body: Orange
- 🟦 Mind: Blue
- 🟪 Spirit: Purple
- ⬜ Shadow: Gray

**Use cases**:
- Tracking practice consistency
- Identifying module imbalances
- Visualizing streaks
- Progress monitoring

---

### 8. 🌈 SpiralDynamicsVisualization
**3D visualization of Spiral Dynamics developmental stages**

- **File**: `SpiralDynamicsVisualization.tsx` (22KB)
- **Tech**: Three.js 3D
- **Type**: 3D Developmental Spiral
- **Interactive**: ✅ Stage selection, orbital camera
- **Content**: 8 Spiral Dynamics stages (BEIGE → TURQUOISE)

**What it shows**:
- Spiral Dynamics developmental model
- Tier 1 and Tier 2 evolution
- Stage characteristics and worldviews
- Consciousness evolution pathway

**Features**:
- 3D upward spiral
- Traditional SD colors
- Interactive stage cards
- Tier distinction
- Smooth transitions
- Detailed stage information

**Stages**:
- **Tier 1**: BEIGE, PURPLE, RED, BLUE, ORANGE, GREEN
- **Tier 2**: YELLOW, TURQUOISE

**Used in**: `components/tabs/AqalTab.tsx`

**Use cases**:
- Understanding developmental psychology
- AQAL framework reference
- Leadership development
- Cultural analysis

---

## 🔧 Technical Details

### Dependencies

```json
{
  "d3-selection": "^3.x",
  "d3-force": "^3.x", 
  "d3-zoom": "^3.x",
  "d3-drag": "^3.x",
  "three": "^0.160.x",
  "lucide-react": "^0.x"
}
```

### Browser Support

| Browser | D3 Visualizations | Three.js (3D) |
|---------|-------------------|---------------|
| Chrome 90+ | ✅ | ✅ WebGL 2.0 |
| Firefox 88+ | ✅ | ✅ WebGL 2.0 |
| Safari 14+ | ✅ | ✅ WebGL 2.0 |
| Edge 90+ | ✅ | ✅ WebGL 2.0 |
| Mobile Chrome | ✅ | ⚠️ Reduced quality |
| Mobile Safari | ✅ | ⚠️ Reduced quality |

### Performance

| Visualization | Load Time | GPU Usage | CPU Usage | Mobile Ready |
|---------------|-----------|-----------|-----------|--------------|
| ILPKnowledgeGraph | ~500ms | Low | Medium | ✅ |
| ConsciousnessGraph | ~300ms | Medium | Low | ⚠️ |
| ILPGraphQuiz | ~200ms | None | Low | ✅ |
| InsightOuroborosVisualizer | ~250ms | Medium | Low | ⚠️ |
| JhanaSpiralVisualizer | ~100ms | None | Low | ✅ |
| JhanaSpiralVisualizer3D | ~200ms | Medium | Low | ⚠️ |
| PracticeFrequencyHeatmap | ~150ms | Low | Low | ✅ |
| SpiralDynamicsVisualization | ~250ms | Medium | Low | ⚠️ |

---

## 📱 Mobile Considerations

### Fully Mobile-Optimized
- ✅ JhanaSpiralVisualizer (2D)
- ✅ ILPGraphQuiz
- ✅ PracticeFrequencyHeatmap

### Mobile-Friendly with Caveats
- ⚠️ ILPKnowledgeGraph (touch controls work, but complex)
- ⚠️ ConsciousnessGraph (simplified on small screens)
- ⚠️ InsightOuroborosVisualizer (performance may vary)
- ⚠️ JhanaSpiralVisualizer3D (works but consider 2D fallback)
- ⚠️ SpiralDynamicsVisualization (orbital controls need tuning)

---

## 🎓 Educational Value

### Beginner-Friendly
- **ILPKnowledgeGraph**: Visual overview of entire framework
- **JhanaSpiralVisualizer**: Simple jhana reference
- **PracticeFrequencyHeatmap**: Easy progress tracking

### Intermediate
- **ILPGraphQuiz**: Test and reinforce knowledge
- **SpiralDynamicsVisualization**: Developmental theory
- **JhanaSpiralVisualizer3D**: Immersive jhana learning

### Advanced
- **ConsciousnessGraph**: Compare complex models
- **InsightOuroborosVisualizer**: Deep meditation theory

---

## 🚀 Integration Guide

### Lazy Loading (Recommended)

```typescript
// In App.tsx or main component
const ConsciousnessGraph = lazy(() => 
  import('./components/visualizations/ConsciousnessGraph.tsx')
);

// Usage with Suspense
<Suspense fallback={<LoadingSpinner />}>
  {showGraph && <ConsciousnessGraph onClose={() => setShowGraph(false)} />}
</Suspense>
```

### Direct Import

```typescript
// In tabs or wizards
import { SpiralDynamicsVisualization } from 
  '../visualizations/SpiralDynamicsVisualization';

// Usage
<SpiralDynamicsVisualization onClose={handleClose} />
```

### With Props

```typescript
// Heatmap with data
<PracticeFrequencyHeatmap
  completionHistory={history}
  findModuleKey={findModule}
  onClose={handleClose}
/>

// Jhana with selection
<JhanaSpiralVisualizer3D
  selectedJhana={selected}
  onSelectJhana={setSelected}
/>
```

---

## 📋 Maintenance Checklist

### Regular Updates
- [ ] Check for D3.js version updates
- [ ] Check for Three.js version updates
- [ ] Test on latest browsers
- [ ] Optimize bundle sizes
- [ ] Review accessibility

### Performance Monitoring
- [ ] Monitor load times
- [ ] Check GPU usage on mobile
- [ ] Profile CPU usage
- [ ] Audit bundle splits

### Content Updates
- [ ] Update ILP knowledge graph data
- [ ] Add new quiz questions
- [ ] Refresh stage descriptions
- [ ] Update color palettes if needed

---

## 🔗 Related Documentation

- [Quick Reference Guide](./VISUALIZATIONS_QUICK_REFERENCE.md)
- [Main Documentation](../NEWLY_CREATED_VISUALIZATIONS.md)
- [Testing Guide](./TESTING_GUIDE.md)
- [Architecture Analysis](../ARCHITECTURE_ANALYSIS.md)

---

## 📞 Support

For issues with visualizations:
1. Check browser console for errors
2. Verify WebGL support (for 3D)
3. Test in different browsers
4. Check if data is loading correctly
5. Review component props

---

*Last Updated*: December 19, 2024  
*Maintained By*: AOS Development Team  
*Version*: 1.0.0
