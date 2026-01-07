# AOS Code Patterns

Core patterns enforced in AOS components. Reference CLAUDE.md for complete conventions.

## localStorage Keys

Always use `aura-` prefix:

```typescript
const STORAGE_KEY = 'aura-my-component';

// Save with error handling
try {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
} catch (e) {
  if ((e as DOMException).name === 'QuotaExceededError') {
    console.warn('localStorage quota exceeded');
    // Fallback: prompt user to clear old sessions
  }
}

// Load with defaults
const raw = localStorage.getItem(STORAGE_KEY);
const data = raw ? JSON.parse(raw) : defaultValue;
```

## LLM Integration

All LLM calls use `callGrokThenGeminiJson<T>()` with Zod validation:

```typescript
import { callGrokThenGeminiJson } from '@/services/intelligenceHub';
import { ComponentResponseSchema } from './schemas';

const result = await callGrokThenGeminiJson<ComponentResponse>(
  'ComponentName',  // Wizard name for logging
  prompt,           // User or system prompt
  'gemini-2.5-flash',
  ComponentResponseSchema  // Zod schema for validation
);

if (result) {
  // Use result.analysis, result.insights, etc.
}
```

**Never**:
- Call fetch/APIs directly
- Use LLM responses without schema validation
- Hardcode API keys

## Component Structure

### Simple Component (Stateless/Read-only)

```typescript
interface Props {
  data: MyType;
  onAction?: (value: string) => void;
}

export const MyComponent: React.FC<Props> = ({ data, onAction }) => {
  return <div>{/* UI */}</div>;
};
```

### Complex Component (Stateful with Storage)

```typescript
import { useEffect, useState } from 'react';
import { loadFromStorage, saveToStorage } from './storage';

export const MyWizard: React.FC = () => {
  const [state, setState] = useState<MyState>(initialState);
  const [loading, setLoading] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    const data = loadFromStorage();
    setState(data);
  }, []);

  // Auto-save with debounce
  useEffect(() => {
    const timeout = setTimeout(() => {
      saveToStorage(state);
    }, 500);
    return () => clearTimeout(timeout);
  }, [state]);

  const handleLLMCall = async () => {
    setLoading(true);
    try {
      const result = await callGrokThenGeminiJson<ResponseType>(
        'MyWizard',
        prompt,
        'gemini-2.5-flash',
        schema
      );
      // Update state with result
    } finally {
      setLoading(false);
    }
  };

  return <div>{/* UI */}</div>;
};
```

## Type Definitions

Types go in `types.ts` in component, imported into main `types.ts`:

```typescript
// Component src/types.ts
export interface MyComponentState {
  sessions: Session[];
  currentSession: Session | null;
  metadata: {
    createdAt: Date;
    lastModified: Date;
  };
}

// Then in App types.ts or central types.ts:
// import { MyComponentState } from './path/to/component/types';
```

## Lazy Loading

Components >50KB must be lazy loaded:

```typescript
// In App.tsx or parent component
const MyWizard = React.lazy(() => import('./MyWizard'));

export function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MyWizard />
    </Suspense>
  );
}

// In vite.config.ts, manually chunk:
rollupOptions: {
  output: {
    manualChunks: {
      'my-wizard': ['./src/components/wizards/MyWizard.tsx']
    }
  }
}
```

## Error Handling

Wrap complex wizards in error boundaries:

```typescript
<ErrorBoundary fallback={<div>Error loading wizard</div>}>
  <MyWizard />
</ErrorBoundary>

// Component error boundary:
componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
  console.error('[MyWizard] Error:', error);
  console.error('[MyWizard] Stack:', errorInfo.componentStack);
}
```

## Code Style

- **Concise**: No filler, explain logic only when non-obvious
- **Professional**: Technical accuracy over politeness
- **No emojis**: Unless explicitly requested
- **TypeScript**: No `any` types—use `unknown` + type guard or generics
- **Naming**: Descriptive, consistent with existing wizards
- **Imports**: Prefer named exports, one style per module

## Anti-Patterns

Do NOT:
- Use `any` types (use generics instead)
- Hardcode localStorage keys without `aura-` prefix
- Call LLM without Zod schema validation
- Mutate state directly (use setState)
- Leave commented-out code
- Create utilities for one-off operations
