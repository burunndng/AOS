# Visualizations Quick Reference

Quick lookup guide for all 8 newly created visualization components.

---

## At-a-Glance

| Visualization | Tech | Size | Purpose | Used In |
|--------------|------|------|---------|---------|
| **ILPKnowledgeGraph** | D3.js | 54KB | ILP concepts network | Standalone |
| **ConsciousnessGraph** | Three.js | 34KB | Leary vs Wilber models | App.tsx |
| **ILPGraphQuiz** | React | 20KB | Quiz system | Standalone |
| **InsightOuroborosVisualizer** | Three.js | 28KB | 16 insight stages | Via service |
| **JhanaSpiralVisualizer** | React/CSS | 9.2KB | 2D jhana states | Alternative |
| **JhanaSpiralVisualizer3D** | Three.js | 19KB | 3D jhana spiral | JhanaTracker |
| **PracticeFrequencyHeatmap** | D3.js | 11KB | Practice calendar | StreaksTab |
| **SpiralDynamicsVisualization** | Three.js | 22KB | SD stages 3D | AqalTab |

---

## By Technology

### D3.js Visualizations (2D)
1. **ILPKnowledgeGraph** - Force-directed graph
2. **PracticeFrequencyHeatmap** - Calendar heatmap

### Three.js Visualizations (3D)
1. **ConsciousnessGraph** - Rotating rings
2. **InsightOuroborosVisualizer** - Ouroboros circle
3. **JhanaSpiralVisualizer3D** - Upward spiral
4. **SpiralDynamicsVisualization** - Developmental spiral

### React/CSS Visualizations
1. **JhanaSpiralVisualizer** - Simple spiral
2. **ILPGraphQuiz** - Quiz interface

---

## By Content Area

### Meditation/Contemplation
- **JhanaSpiralVisualizer** (2D)
- **JhanaSpiralVisualizer3D** (3D)
- **InsightOuroborosVisualizer** (Progress of Insight)

### Developmental Models
- **ConsciousnessGraph** (Leary + Wilber)
- **SpiralDynamicsVisualization** (Spiral Dynamics)

### ILP Framework
- **ILPKnowledgeGraph** (All concepts)
- **ILPGraphQuiz** (Knowledge testing)

### Progress Tracking
- **PracticeFrequencyHeatmap** (Daily practices)

---

## Usage Patterns

### Import Examples

```typescript
// Lazy loading (recommended for large components)
const ConsciousnessGraph = lazy(() => 
  import('./components/visualizations/ConsciousnessGraph.tsx')
);

// Direct import
import { SpiralDynamicsVisualization } from 
  '../visualizations/SpiralDynamicsVisualization';

// Default export
import JhanaSpiralVisualizer3D from 
  '../visualizations/JhanaSpiralVisualizer3D.tsx';
```

### Common Props

```typescript
// Close handler (most visualizations)
interface CommonProps {
  onClose: () => void;
}

// Selection handler (jhana, stages, etc.)
interface SelectionProps {
  selectedItem: ItemType | null;
  onSelectItem: (item: ItemType) => void;
}

// Data props (heatmap)
interface DataProps {
  completionHistory: Record<string, string[]>;
  findModuleKey: (practiceId: string) => ModuleKey;
}
```

---

## File Paths

All located in `/components/visualizations/`:

```
components/visualizations/
├── ConsciousnessGraph.tsx
├── ILPGraphQuiz.tsx
├── ILPKnowledgeGraph.tsx
├── InsightOuroborosVisualizer.tsx
├── JhanaSpiralVisualizer.tsx
├── JhanaSpiralVisualizer3D.tsx
├── PracticeFrequencyHeatmap.tsx
└── SpiralDynamicsVisualization.tsx
```

---

## Key Features Matrix

| Feature | ILP Graph | Conscious | Quiz | Ouroboros | Jhana 2D | Jhana 3D | Heatmap | Spiral Dyn |
|---------|-----------|-----------|------|-----------|----------|----------|---------|------------|
| **Interactive** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **3D** | ❌ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ✅ |
| **Tooltips** | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Zoom/Pan** | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ✅ |
| **localStorage** | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | Reads | ❌ |
| **Color-coded** | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Animations** | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ |

---

## Color Palettes

### Module Colors (Used in multiple visualizations)
- **Body**: `#d97706` (Orange)
- **Mind**: `#3b82f6` (Blue)
- **Spirit**: `#a855f7` (Purple)
- **Shadow**: `#6b7280` (Gray)

### Jhana Colors (Bright palette in 2D, muted in 3D)
- Access: Purple/Lavender
- 1st-4th: Red → Orange → Yellow → Green
- 5th-8th: Teal → Blue → Indigo → Violet

### Spiral Dynamics (Traditional colors)
- BEIGE, PURPLE, RED, BLUE, ORANGE, GREEN, YELLOW, TURQUOISE

### Insight Stages (Gradient by phase)
- Pre-Vipassana: Cool blues
- Vipassana Begins: Warm copper/peach
- Dark Night: Deep rust/burgundy
- High Equanimity: Bright teals/greens

---

## Performance Notes

### Heavy Components (>20KB)
1. **ILPKnowledgeGraph** (54KB) - Use lazy loading
2. **ConsciousnessGraph** (34KB) - Already lazy loaded in App.tsx
3. **InsightOuroborosVisualizer** (28KB) - Consider lazy loading
4. **SpiralDynamicsVisualization** (22KB) - Monitor in AqalTab

### Optimization Tips
- Use `React.lazy()` for components >20KB
- Implement code splitting via `vite.config.ts`
- Three.js scenes: dispose geometries/materials on unmount
- D3 force simulations: limit iterations for large graphs

---

## Dependencies

### Required npm Packages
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

### Type Definitions
- `@types/d3` - D3 TypeScript types
- `@types/three` - Three.js TypeScript types
- Built-in React types

---

## Common Issues & Solutions

### Issue: Three.js scene not rendering
**Solution**: Ensure container ref is attached and has dimensions

### Issue: D3 force simulation too slow
**Solution**: Limit node count or reduce simulation iterations

### Issue: Mobile performance poor on 3D
**Solution**: Detect mobile and show 2D alternative (e.g., JhanaSpiralVisualizer instead of 3D)

### Issue: Visualizations not showing in production
**Solution**: Check lazy loading and ensure chunks are built correctly

---

## Testing Visualizations

### Manual Testing Checklist
- [ ] Component renders without errors
- [ ] Interactive elements respond to clicks
- [ ] Tooltips appear on hover
- [ ] Close button works
- [ ] Responsive to window resize
- [ ] No memory leaks on unmount
- [ ] Smooth animations/transitions

### Browser Testing
- [ ] Chrome/Edge (WebGL support)
- [ ] Firefox (D3 compatibility)
- [ ] Safari (Three.js rendering)
- [ ] Mobile browsers (touch controls)

---

## Adding New Visualizations

### Template Structure
```typescript
import React, { useRef, useEffect } from 'react';
import { X } from 'lucide-react';

interface MyVisualizationProps {
  onClose: () => void;
  // other props
}

export default function MyVisualization({ onClose }: MyVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialization
    return () => {
      // Cleanup
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/90 z-50">
      <button onClick={onClose} className="absolute top-4 right-4">
        <X className="w-6 h-6" />
      </button>
      <div ref={containerRef} className="w-full h-full">
        {/* Visualization content */}
      </div>
    </div>
  );
}
```

### Best Practices
1. Always include cleanup in useEffect return
2. Use refs for D3/Three.js containers
3. Implement proper TypeScript types
4. Add close handler for modal visualizations
5. Make responsive with container queries
6. Dispose of Three.js resources
7. Debounce resize handlers

---

*Last Updated*: December 19, 2024  
*Total Visualizations*: 8  
*Total Combined Size*: ~197KB
