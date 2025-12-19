# Where to Find Visualizations in AOS

Quick guide to locate each visualization component in the AOS application.

---

## 🗺️ Navigation Map

### Visualizations Accessible from Tabs

#### 1. StreaksTab → PracticeFrequencyHeatmap ✅ ACTIVE
**Path**: Main App → Practice Streaks Tab → "View Heatmap" Button

**How to Access**:
1. Open AOS application
2. Navigate to the "Practice Streaks" tab (Zap icon)
3. Look for the purple button in the top-right corner of the header
4. Button text: "View Heatmap" with Calendar icon
5. Click to open the calendar heatmap visualization

**Button Location**: `components/tabs/StreaksTab.tsx` lines 129-135
```typescript
<button
  onClick={() => setShowHeatmap(true)}
  className="...purple-600/20..."
>
  <Calendar size={20} />
  <span className="font-semibold">View Heatmap</span>
</button>
```

**What it Shows**:
- Past 90 days of practice completions
- GitHub-style contribution grid
- Color-coded by module (Body/Mind/Spirit/Shadow)
- Daily completion tooltips

---

#### 2. AqalTab → SpiralDynamicsVisualization ✅ ACTIVE
**Path**: Main App → AQAL Tab → Spiral Dynamics Section

**How to Access**:
1. Open AOS application
2. Navigate to the "AQAL" tab
3. Spiral Dynamics visualization is integrated into the tab content

**Integration**: `components/tabs/AqalTab.tsx` line 4
```typescript
import { SpiralDynamicsVisualization } from '../visualizations/SpiralDynamicsVisualization';
```

**What it Shows**:
- 3D upward spiral of developmental stages
- BEIGE through TURQUOISE stages
- Interactive stage selection
- Tier 1 and Tier 2 distinction

---

### Visualizations in Wizards

#### 3. JhanaTracker → JhanaSpiralVisualizer3D ✅ ACTIVE
**Path**: Main App → Wizards → Jhana Tracker → 3D Visualization

**How to Access**:
1. Open AOS application
2. Access the Jhana Tracker wizard
3. 3D spiral visualization is integrated into the tracker

**Integration**: `components/wizards/JhanaTracker.tsx`
```typescript
import JhanaSpiralVisualizer3D from '../visualizations/JhanaSpiralVisualizer3D.tsx';
```

**What it Shows**:
- 3D upward spiral of jhana states
- Access Concentration → 8th Jhana
- Interactive sphere nodes
- Orbital camera controls

---

### Standalone Visualizations

#### 4. ConsciousnessGraph ⚠️ LAZY-LOADED
**Path**: Main App → [Trigger Required]

**Status**: Lazy-loaded in `App.tsx` but needs trigger button

**Import**: `App.tsx` line 71
```typescript
const ConsciousnessGraph = lazy(() => import('./components/visualizations/ConsciousnessGraph.tsx'));
```

**Expected Access**: 
- Likely triggered from a button or menu (implementation needed)
- Could be in Library, Mind tab, or a dedicated Consciousness Models section

**What it Shows**:
- Leary's 8-Circuit Model vs Wilber's States
- 3D rotating rings
- Comparative analysis
- Toggle between models

---

#### 5. ILPKnowledgeGraph 📍 LOCATION NEEDED
**Status**: Created but not yet integrated into UI

**File**: `/components/visualizations/ILPKnowledgeGraph.tsx`

**Suggested Locations**:
- Library Tab (educational resource)
- Mind Tab (learning tool)
- Help/About section
- Standalone "Knowledge Map" button

**What it Shows**:
- Force-directed graph of all ILP concepts
- 100+ nodes with relationships
- Interactive zoom/pan/drag
- Category-based coloring

---

#### 6. ILPGraphQuiz 📍 LOCATION NEEDED
**Status**: Created but not yet integrated into UI

**File**: `/components/visualizations/ILPGraphQuiz.tsx`

**Suggested Locations**:
- Mind Tab (learning/testing)
- Library Tab (educational)
- Dedicated "Quiz" or "Mastery" section
- Practice Tab (knowledge reinforcement)

**What it Shows**:
- Mission Control-style quiz interface
- Multiple categories and difficulties
- Score tracking
- Progress analytics

---

#### 7. InsightOuroborosVisualizer 📍 LOCATION NEEDED
**Status**: Created, uses service, not yet integrated into UI

**File**: `/components/visualizations/InsightOuroborosVisualizer.tsx`
**Service**: `/services/insightOuroborosService.ts`

**Suggested Locations**:
- Spirit Tab (meditation practice)
- Meditation Wizard
- Progress tracking section
- Insight stages reference

**What it Shows**:
- 3D ouroboros of 16 insight stages
- Progress of Insight map
- Phase-based coloring
- Interactive stage selection

---

#### 8. JhanaSpiralVisualizer (2D) 📍 LOCATION NEEDED
**Status**: Created as lightweight alternative, not yet integrated

**File**: `/components/visualizations/JhanaSpiralVisualizer.tsx`

**Suggested Locations**:
- Meditation Wizard (mobile-friendly option)
- Spirit Tab (quick reference)
- Jhana Tracker (2D fallback)
- Practice planning tools

**What it Shows**:
- Simple 2D spiral of jhana states
- Lightweight, fast-loading
- Mobile-optimized
- Quick reference tool

---

## 📊 Integration Status Summary

| Visualization | Status | Location | Access Method |
|--------------|--------|----------|---------------|
| **PracticeFrequencyHeatmap** | ✅ **Active** | StreaksTab | "View Heatmap" button (purple, top-right) |
| **SpiralDynamicsVisualization** | ✅ **Active** | AqalTab | Integrated in tab content |
| **JhanaSpiralVisualizer3D** | ✅ **Active** | JhanaTracker | Integrated in wizard |
| **ConsciousnessGraph** | ⚠️ **Lazy-loaded** | App.tsx | Needs trigger implementation |
| **ILPKnowledgeGraph** | 📍 **Not integrated** | None yet | Awaiting UI integration |
| **ILPGraphQuiz** | 📍 **Not integrated** | None yet | Awaiting UI integration |
| **InsightOuroborosVisualizer** | 📍 **Not integrated** | None yet | Awaiting UI integration |
| **JhanaSpiralVisualizer** | 📍 **Not integrated** | None yet | Awaiting UI integration |

---

## 🎯 Quick Access Guide

### To Access PracticeFrequencyHeatmap:
1. **Tab**: Click "Practice Streaks" (Zap icon)
2. **Button**: Top-right purple "View Heatmap" with Calendar icon
3. **Opens**: Full-screen calendar heatmap overlay

### To Access SpiralDynamicsVisualization:
1. **Tab**: Click "AQAL"
2. **View**: Integrated 3D visualization in tab content
3. **Interact**: Click stages, use orbital controls

### To Access JhanaSpiralVisualizer3D:
1. **Wizard**: Open "Jhana Tracker"
2. **View**: Integrated 3D spiral in wizard interface
3. **Interact**: Click jhana nodes, rotate camera

### To Access ConsciousnessGraph:
⚠️ **Currently requires code trigger** - no UI button yet
- Component is lazy-loaded in App.tsx
- Awaiting implementation of trigger button

### To Access Other Visualizations:
📍 **Not yet accessible from UI** - require integration work
- Files exist and are functional
- Need buttons/menu items added to appropriate tabs/wizards

---

## 🔧 Implementation Recommendations

### High Priority Integrations

#### 1. ILPKnowledgeGraph
**Recommended Location**: Library Tab
**Implementation**:
```typescript
// In LibraryTab.tsx
const ILPKnowledgeGraph = lazy(() => import('../visualizations/ILPKnowledgeGraph.tsx'));

// Add button
<button onClick={() => setShowGraph(true)}>
  <Network size={20} />
  <span>Knowledge Graph</span>
</button>
```

#### 2. ILPGraphQuiz
**Recommended Location**: Mind Tab or new Mastery section
**Implementation**:
```typescript
// In MindTab.tsx or new MasteryTab.tsx
const ILPGraphQuiz = lazy(() => import('../visualizations/ILPGraphQuiz.tsx'));

// Add button
<button onClick={() => setShowQuiz(true)}>
  <Trophy size={20} />
  <span>Test Your Knowledge</span>
</button>
```

#### 3. InsightOuroborosVisualizer
**Recommended Location**: Spirit Tab or Meditation Wizard
**Implementation**:
```typescript
// In SpiritTab.tsx or MeditationWizard.tsx
const InsightOuroborosVisualizer = lazy(() => 
  import('../visualizations/InsightOuroborosVisualizer.tsx')
);

// Add button
<button onClick={() => setShowInsight(true)}>
  <Zap size={20} />
  <span>Insight Stages</span>
</button>
```

#### 4. ConsciousnessGraph Trigger
**Recommended Location**: Mind Tab or Library Tab
**Implementation**:
```typescript
// Already imported in App.tsx, just need trigger
// In MindTab.tsx
<button onClick={() => setShowConsciousnessGraph(true)}>
  <Brain size={20} />
  <span>Consciousness Models</span>
</button>
```

---

## 📱 Mobile Considerations

### Mobile-Ready Visualizations (Safe to integrate)
- ✅ PracticeFrequencyHeatmap (already mobile-tested in StreaksTab)
- ✅ ILPGraphQuiz (responsive design)
- ✅ JhanaSpiralVisualizer (lightweight 2D)

### Mobile-Friendly with Caveats (Test on mobile)
- ⚠️ SpiralDynamicsVisualization (already integrated, working)
- ⚠️ JhanaSpiralVisualizer3D (already integrated, working)
- ⚠️ ILPKnowledgeGraph (touch controls need testing)
- ⚠️ ConsciousnessGraph (3D performance varies)
- ⚠️ InsightOuroborosVisualizer (3D performance varies)

---

## 🔍 Finding Visualizations in Code

### Search Commands

Find all imports:
```bash
grep -r "from.*visualizations" components/
```

Find lazy loads:
```bash
grep -r "lazy.*visualizations" .
```

Find all visualization files:
```bash
ls components/visualizations/
```

Find usage of specific visualization:
```bash
grep -r "PracticeFrequencyHeatmap" components/
```

---

## 📞 User Support Guide

### "Where is the practice heatmap?"
**Answer**: 
1. Go to the "Practice Streaks" tab
2. Look for the purple "View Heatmap" button in the top-right
3. Click to open the calendar visualization

### "How do I see the Spiral Dynamics visualization?"
**Answer**:
1. Go to the "AQAL" tab
2. The 3D spiral is integrated into the tab content
3. Click on stages to learn more

### "Where is the ILP knowledge graph?"
**Answer**:
⚠️ Not yet accessible from the UI. Feature is built but awaiting integration.

### "Can I quiz myself on ILP concepts?"
**Answer**:
⚠️ Quiz system is built but not yet accessible from the UI. Feature awaiting integration.

---

*Last Updated*: December 19, 2024  
*Status*: 3/8 visualizations actively integrated and accessible  
*Next Steps*: Integrate remaining 5 visualizations into appropriate tabs/wizards
