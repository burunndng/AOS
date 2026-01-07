# AOS Component Types

Detailed patterns for each component type.

## Wizard

**Definition**: Multi-step practice tool with state management, optional LLM integration, and session persistence.

**Examples**: IFS Session, Shadow Journaling, Memory Reconsolidation, Goal Tracking

### Structure

```
src/
├── Component.tsx          # Main wizard component
├── types.ts              # WizardState, Step, Session interfaces
├── storage.ts            # Load/save sessions to localStorage
├── schemas.ts            # Zod schemas for LLM responses
└── index.ts
```

### Pattern: Multi-Step Wizard

```typescript
// types.ts
export interface WizardStep {
  id: string;
  title: string;
  instruction: string;
  userResponse?: string;
  llmAnalysis?: string;
}

export interface WizardSession {
  id: string;
  createdAt: Date;
  steps: WizardStep[];
  currentStepIndex: number;
  status: 'in-progress' | 'completed';
}

// Component.tsx
export const MyWizard: React.FC = () => {
  const [session, setSession] = useState<WizardSession | null>(null);
  const [loading, setLoading] = useState(false);

  const currentStep = session?.steps[session.currentStepIndex];

  const handleStepComplete = async (userInput: string) => {
    if (!session || !currentStep) return;

    setLoading(true);
    try {
      // Call LLM for analysis
      const analysis = await callGrokThenGeminiJson(
        'MyWizard',
        createPrompt(currentStep, userInput),
        'gemini-2.5-flash',
        MyWizardResponseSchema
      );

      // Update step with analysis
      setSession(prev => prev ? {
        ...prev,
        steps: prev.steps.map((s, i) =>
          i === session.currentStepIndex
            ? { ...s, userResponse: userInput, llmAnalysis: analysis.text }
            : s
        )
      } : null);

      // Move to next step
      if (session.currentStepIndex < session.steps.length - 1) {
        setSession(prev => prev ? {
          ...prev,
          currentStepIndex: prev.currentStepIndex + 1
        } : null);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>{currentStep?.title}</h2>
      <p>{currentStep?.instruction}</p>
      <textarea onChange={e => /* track input */} />
      <button onClick={() => handleStepComplete(/* input */)}>
        {loading ? 'Analyzing...' : 'Continue'}
      </button>
    </div>
  );
};
```

### LLM Integration

Wizards typically call LLM to:
- Analyze user responses
- Provide reflective guidance
- Detect patterns
- Generate insights

Schema example:

```typescript
// schemas.ts
export const MyWizardResponseSchema = z.object({
  text: z.string().describe('Reflective guidance'),
  theme: z.string().describe('Detected pattern or theme'),
  nextSuggestion: z.string().describe('Suggestion for next step'),
});
```

### Storage Pattern

```typescript
// storage.ts
const STORAGE_KEY = 'aura-my-wizard-sessions';

export const loadSessions = (): WizardSession[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load sessions:', e);
    return [];
  }
};

export const saveSessions = (sessions: WizardSession[]): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    return true;
  } catch (e) {
    if ((e as DOMException).name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded. Consider archiving old sessions.');
      return false;
    }
    throw e;
  }
};
```

---

## Tab

**Definition**: Top-level navigation section with independent UI and state.

**Examples**: Dashboard, Insights, Library, Settings

### Structure

```
src/
├── Component.tsx          # Tab container and layout
├── types.ts              # TabState, any data models
└── storage.ts            # Optional: persist tab state
```

### Pattern: Content Tab

```typescript
// Component.tsx - Simple tab with no complex state
export const MyTab: React.FC = () => {
  return (
    <div className="tab-container">
      <h1>Tab Title</h1>
      <div className="tab-content">
        {/* Tab UI */}
      </div>
    </div>
  );
};
```

### Pattern: Stateful Tab

```typescript
// Complex tab with filters, sorting, etc.
export const DataTab: React.FC = () => {
  const [filter, setFilter] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'title'>('date');
  const [data, setData] = useState<DataItem[]>([]);

  useEffect(() => {
    const saved = loadTabState();
    setData(saved);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      saveTabState({ filter, sortBy });
    }, 500);
    return () => clearTimeout(timeout);
  }, [filter, sortBy]);

  return (
    <div>
      <input
        placeholder="Filter..."
        value={filter}
        onChange={e => setFilter(e.target.value)}
      />
      {/* Render filtered/sorted data */}
    </div>
  );
};
```

### Integration with App.tsx

Tabs are typically registered in App.tsx routing or tab navigation:

```typescript
// In App.tsx or routing component
const tabs = [
  { id: 'dashboard', label: 'Dashboard', component: Dashboard },
  { id: 'my-tab', label: 'My Tab', component: () => lazy(() => import('./MyTab')) },
];
```

---

## Component

**Definition**: Standalone utilities, visualizations, or reusable UI elements.

**Examples**: Visualization charts, utility widgets, form components

### Structure

```
src/
├── Component.tsx          # Main component
├── types.ts              # Component-specific types (optional)
└── schema.ts             # Zod schema (if component processes data)
```

### Pattern: Visualization Component

```typescript
// Component.tsx - D3/Three.js visualization
interface Props {
  data: DataPoint[];
  onHover?: (point: DataPoint) => void;
}

export const MyVisualization: React.FC<Props> = ({ data, onHover }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    // D3 code to render visualization
    const svg = d3.select(svgRef.current);
    // ...
  }, [data]);

  return (
    <svg ref={svgRef} width={800} height={400} />
  );
};
```

### Pattern: Utility Component

```typescript
// Simple utility wrapper with optional state
interface Props {
  title: string;
  onSubmit: (value: string) => void;
}

export const InputWidget: React.FC<Props> = ({ title, onSubmit }) => {
  const [value, setValue] = useState('');

  return (
    <div>
      <label>{title}</label>
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
      />
      <button onClick={() => onSubmit(value)}>Submit</button>
    </div>
  );
};
```

---

## Lazy Loading Considerations

Components should be lazy loaded if they:
- Are >50KB in size
- Are not immediately needed on app load
- Are within tabs or modals (loaded on user interaction)

```typescript
// In App.tsx
const MyWizard = React.lazy(() => import('./wizards/MyWizard'));

<Suspense fallback={<LoadingSpinner />}>
  <MyWizard />
</Suspense>
```

## Error Boundaries

Wrap wizards and complex components:

```typescript
<ErrorBoundary fallback={<div>Error loading component</div>}>
  <MyComponent />
</ErrorBoundary>
```
