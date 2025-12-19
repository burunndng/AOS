# Newly Created Visualizations

This document catalogs the 8 visualization components that were recently added to the AOS (Aura ILP) project.

## Overview

All visualizations are located in `/components/visualizations/` and were added via PR #508 (copilot/add-practice-state-space-visualizer).

## Technologies Used

- **D3.js**: For 2D interactive graphs and data visualizations
- **Three.js**: For 3D visualizations and WebGL rendering
- **React**: Component framework
- **TypeScript**: Type safety

---

## Visualization Components

### 1. ILPKnowledgeGraph.tsx
**Size**: 54KB  
**Technology**: D3.js (force-directed graph)  
**Purpose**: Interactive knowledge graph of Integral Life Practice concepts

**Features**:
- Force-directed network visualization
- 4 main categories: Core Concepts, Body Module, Mind Module, Spirit Module, Shadow Module
- Interactive nodes with descriptions and importance ratings
- Drag & drop functionality with D3 force simulation
- Zoom and pan controls
- Dynamic node positioning based on relationships
- Detailed tooltips showing concept descriptions

**Usage**: Standalone visualization accessible from the app

**Key Data**:
- ~100+ nodes representing ILP concepts
- Categories include practices like sleep, resistance training, meditation, shadow work
- Links show relationships between concepts
- Importance ratings (1-10) for each concept

---

### 2. ConsciousnessGraph.tsx
**Size**: 34KB  
**Technology**: Three.js (3D) + React  
**Purpose**: Comparative visualization of consciousness models (Leary's 8-Circuit Model vs. Wilber's States)

**Features**:
- 3D sphere visualization with rotating rings
- Side-by-side comparison of two consciousness models
- Toggle between Leary-only, Wilber-only, or both views
- 8 levels of consciousness with detailed descriptions
- Interactive level selection
- Expandable detail cards for each level
- Relationship analysis between the two models

**Usage**: Imported in `App.tsx` as lazy-loaded component

**Models Covered**:
- **Leary's 8 Circuits**: Biosurvival, Emotional-Territorial, Semantic, Socio-Sexual, Neurosomatic, Metaprogramming, Morphogenetic, Non-Local Quantum
- **Wilber's States**: Gross, Subtle, Causal, Witnessing, Non-Dual, and variations interpreted through developmental stages

---

### 3. ILPGraphQuiz.tsx
**Size**: 20KB  
**Technology**: React + custom quiz engine  
**Purpose**: Gamified quiz system to test ILP knowledge

**Features**:
- Mission Control-style interface with themed environments
- Multiple quiz categories (Body, Mind, Spirit, Shadow, All)
- Difficulty levels (Beginner, Intermediate, Advanced)
- Score tracking and statistics
- Progress persistence via localStorage
- Enhanced question cards with visual feedback
- Mission debrief with performance analysis
- Category-specific stats tracking

**Usage**: Standalone quiz component

**Integration Points**:
- Uses MissionControlHub component
- ThemedQuizEnvironment for immersive experience
- EnhancedQuestionCard for question display
- MissionDebrief for results

---

### 4. InsightOuroborosVisualizer.tsx
**Size**: 28KB  
**Technology**: Three.js (3D visualization)  
**Purpose**: 3D visualization of the 16 stages of insight (Progress of Insight map)

**Features**:
- 3D ouroboros (circular) visualization
- 16 stages of insight mapped to a continuous loop
- Color-coded phases:
  - Pre-Vipassana (cool blues)
  - Vipassana Begins (warm copper/peach)
  - Dark Night (deep rust/burgundy)
  - High Equanimity (bright teals/greens)
- Interactive stage selection
- Orbital camera controls
- Animated transitions
- Stage descriptions and characteristics

**Usage**: Uses service from `services/insightOuroborosService`

**Stages Covered**: Mind and Body → Fruition → Reviewing Consciousness (16 total)

---

### 5. JhanaSpiralVisualizer.tsx
**Size**: 9.2KB  
**Technology**: React (2D CSS/SVG)  
**Purpose**: 2D visualization of jhana states in meditation

**Features**:
- Simple, elegant spiral layout
- 10 jhana levels from Access Concentration to 8th Jhana
- Color-coded states
- Hover interactions
- State selection capability
- Descriptions for each jhana level

**Usage**: Used as a simpler alternative to the 3D version

**Jhana Levels**:
1. Access Concentration
2. Momentary Concentration
3. 1st-8th Jhanas (Material and Immaterial)

---

### 6. JhanaSpiralVisualizer3D.tsx
**Size**: 19KB  
**Technology**: Three.js (3D visualization)  
**Purpose**: 3D spiral visualization of jhana meditation states

**Features**:
- 3D upward spiral representing progressive jhana states
- Metallic, elegant color palette
- Interactive sphere nodes for each jhana
- Orbital camera controls with Three.js OrbitControls
- Smooth animations and transitions
- Click-to-select jhana states
- Detailed descriptions on selection
- Path visualization showing progression

**Usage**: Imported in `components/wizards/JhanaTracker.tsx`

**Visual Design**:
- Muted, sophisticated colors
- Upward spiral representing deepening meditation
- Spheres with emissive glow
- Connecting tubes between states

---

### 7. PracticeFrequencyHeatmap.tsx
**Size**: 11KB  
**Technology**: D3.js (SVG heatmap)  
**Purpose**: Calendar heatmap showing practice completion frequency

**Features**:
- GitHub-style contribution heatmap
- Module-based coloring (Body, Mind, Spirit, Shadow)
- Daily practice tracking
- Tooltip showing date and practices completed
- Responsive design
- Past 90 days visualization
- Module legends with color coding

**Where to Find in AOS**:
- **Tab**: StreaksTab (Practice Streaks)
- **Location**: Header right side, purple "View Heatmap" button with Calendar icon
- **File**: `/components/tabs/StreaksTab.tsx` (lines 129-135, 221-228)
- **Import**: Lazy-loaded component (line 8)

**Usage**: Accepts `completionHistory` prop with practice data

**Module Colors**:
- Body: Orange (#d97706)
- Mind: Blue (#3b82f6)
- Spirit: Purple (#a855f7)
- Shadow: Gray (#6b7280)

---

### 8. SpiralDynamicsVisualization.tsx
**Size**: 22KB  
**Technology**: Three.js (3D visualization)  
**Purpose**: 3D visualization of Spiral Dynamics developmental stages

**Features**:
- 3D upward spiral representing consciousness evolution
- 8 stages of Spiral Dynamics (BEIGE → TURQUOISE)
- Tier 1 and Tier 2 distinction
- Interactive stage selection
- Detailed stage information cards
- Color-coded stages matching traditional Spiral Dynamics colors
- Orbital camera controls
- Smooth stage transitions

**Usage**: Imported in `components/tabs/AqalTab.tsx`

**Stages Visualized**:
- **Tier 1**: BEIGE (Survival), PURPLE (Tribal), RED (Power), BLUE (Order), ORANGE (Success), GREEN (Communitarian)
- **Tier 2**: YELLOW (Integral), TURQUOISE (Holistic)

---

## File Locations & Imports

### Direct Usage in App/Components:
```typescript
// App.tsx
const ConsciousnessGraph = lazy(() => import('./components/visualizations/ConsciousnessGraph.tsx'));

// components/tabs/AqalTab.tsx
import { SpiralDynamicsVisualization } from '../visualizations/SpiralDynamicsVisualization';

// components/wizards/JhanaTracker.tsx
import JhanaSpiralVisualizer3D from '../visualizations/JhanaSpiralVisualizer3D.tsx';
```

### Visualization Dependencies:
- **D3 Libraries Used**: d3-selection, d3-force, d3-zoom, d3-drag, d3-transition
- **Three.js Used**: Core library + OrbitControls
- **React**: Hooks (useState, useEffect, useRef, useCallback)

---

## Storage & Persistence

Several visualizations interact with localStorage:
- **ILPGraphQuiz**: Stores quiz sessions and results
- **PracticeFrequencyHeatmap**: Reads practice completion history

Storage keys used:
- `aura-ilp-quiz-sessions`
- `aura-ilp-quiz-results`
- Practice completion history (passed as props)

---

## Common Patterns

All visualizations follow these patterns:
1. **Modal/Standalone Components**: Most can be used as overlays or dedicated views
2. **Close Button**: X button in top-right corner (using Lucide-react icons)
3. **Responsive**: Adjust to container size
4. **TypeScript**: Fully typed with interfaces
5. **Dark Theme**: Designed for dark backgrounds
6. **Interactive**: Click, hover, or drag interactions

---

## Performance Considerations

- **Lazy Loading**: ConsciousnessGraph is lazy-loaded in App.tsx
- **Large File Sizes**: ILPKnowledgeGraph (54KB) is the largest
- **3D Rendering**: Three.js components use WebGL (GPU-accelerated)
- **D3 Force Simulation**: CPU-intensive, uses web workers where possible

---

## Integration Points

### With Tabs:
- **AqalTab**: Uses SpiralDynamicsVisualization
- **LibraryTab**: May reference visualizations
- **StreaksTab**: Uses PracticeFrequencyHeatmap (via "View Heatmap" button)

### With Wizards:
- **JhanaTracker**: Uses JhanaSpiralVisualizer3D

### With Services:
- **insightOuroborosService**: Provides data for InsightOuroborosVisualizer

---

## Future Enhancement Opportunities

1. **Loading States**: Add skeleton loaders for heavy 3D renders
2. **Mobile Optimization**: Touch controls for 3D visualizations
3. **Data Export**: Allow users to export visualization data
4. **Shareable Views**: Generate shareable links/images
5. **Accessibility**: Add ARIA labels and keyboard navigation
6. **Animation Controls**: Play/pause for animated visualizations
7. **Theme Variants**: Light mode support
8. **Performance**: Implement level-of-detail (LOD) for 3D scenes

---

## Summary

These 8 visualizations represent a comprehensive suite of educational and tracking tools for the Integral Life Practice framework. They combine:
- **Educational Content**: ILP concepts, consciousness models, developmental stages
- **Progress Tracking**: Practice heatmaps, quiz scores
- **Interactive Learning**: 3D/2D visualizations, quizzes
- **Multiple Technologies**: D3.js for 2D, Three.js for 3D

All were created as part of a single PR and are production-ready components integrated into the main application.

---

*Last Updated*: December 19, 2024  
*Created By*: PR #508 - Add Practice State Space Visualizer  
*Total Components*: 8  
*Total Size*: ~197KB combined
