# Aura Storage Guide

localStorage management for AOS components.

## Overview

AOS uses browser localStorage exclusively for persistence (no database). All keys must use the `aura-` prefix to avoid conflicts with other applications.

**Quota**: ~5-10MB per origin (varies by browser)

## Key Naming Convention

```typescript
// Format: aura-<feature>-<variant>
const STORAGE_KEY = 'aura-my-wizard-sessions';      // Good
const STORAGE_KEY = 'aura-dashbaord-filters';       // Good
const STORAGE_KEY = 'my-wizard-sessions';           // ❌ Missing prefix
const STORAGE_KEY = 'aura_my_wizard_sessions';      // Use hyphens, not underscores
```

## Loading Data

Always handle missing/corrupted data gracefully:

```typescript
export const loadData = (): MyData[] => {
  try {
    const raw = localStorage.getItem('aura-my-key');
    if (!raw) return [];  // Key doesn't exist
    return JSON.parse(raw);
  } catch (e) {
    // localStorage entry is corrupted JSON
    console.error('Failed to parse stored data:', e);
    return [];  // Fall back to empty/default
  }
};
```

## Saving Data

Always catch quota exceeded errors:

```typescript
export const saveData = (data: MyData[]): boolean => {
  try {
    localStorage.setItem('aura-my-key', JSON.stringify(data));
    return true;  // Success
  } catch (e) {
    const error = e as DOMException;
    if (error.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded');
      // Strategy 1: Notify user
      // Strategy 2: Archive old data and retry
      // Strategy 3: Disable auto-save
      return false;  // Persist failed
    }
    // Unexpected error - re-throw
    throw e;
  }
};
```

## Auto-Save Pattern

Use debounce to avoid excessive writes:

```typescript
export const MyComponent: React.FC = () => {
  const [state, setState] = useState<MyState>(initialState);

  // Auto-save with 500ms debounce
  useEffect(() => {
    const timeout = setTimeout(() => {
      const success = saveData(state);
      if (!success) {
        // Handle quota exceeded
        console.error('Failed to save state');
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [state]);

  return (/* UI */);
};
```

## Data Migration

When changing data structure, handle old format:

```typescript
interface OldFormat {
  name: string;
  // Missing: id, metadata
}

interface NewFormat {
  id: string;
  name: string;
  metadata: {
    createdAt: Date;
    version: number;
  };
}

export const migrate = (raw: unknown): NewFormat[] => {
  const legacy = JSON.parse(raw as string) as OldFormat[];
  return legacy.map(item => ({
    id: crypto.randomUUID(),
    name: item.name,
    metadata: {
      createdAt: new Date(),
      version: 2,  // Mark as migrated
    },
  }));
};

export const loadData = (): NewFormat[] => {
  try {
    const raw = localStorage.getItem('aura-my-key');
    if (!raw) return [];

    const parsed = JSON.parse(raw);

    // Check if needs migration
    if (parsed[0] && !parsed[0].id) {
      const migrated = migrate(raw);
      saveData(migrated);  // Update storage
      return migrated;
    }

    return parsed;
  } catch (e) {
    console.error('Load/migration failed:', e);
    return [];
  }
};
```

## Quota Management

### Estimating Size

```typescript
const estimateSize = (data: unknown): number => {
  return new Blob([JSON.stringify(data)]).size;
};

const myData = [{ /* ... */ }];
console.log(`Estimated size: ${estimateSize(myData)} bytes`);
```

### Clearing Old Data

When quota is exceeded, offer user options:

```typescript
const handleQuotaExceeded = async () => {
  // Option 1: Let user delete old sessions
  const sessions = loadSessions();
  const oldSessions = sessions.filter(s =>
    new Date().getTime() - new Date(s.createdAt).getTime() > 30 * 24 * 60 * 60 * 1000
  );

  if (oldSessions.length > 0) {
    console.warn(`Found ${oldSessions.length} sessions older than 30 days`);
    // Prompt user: "Delete old sessions to free space?"
  }
};
```

## Debugging

### Check Current Usage

```javascript
// In browser console:
let total = 0;
for (let key in localStorage) {
  if (key.startsWith('aura-')) {
    const size = new Blob([localStorage[key]]).size;
    console.log(`${key}: ${(size / 1024).toFixed(2)}KB`);
    total += size;
  }
}
console.log(`Total aura-* usage: ${(total / 1024 / 1024).toFixed(2)}MB`);
```

### Clearing Aura Data

```javascript
// In browser console (CAREFUL!):
Object.keys(localStorage)
  .filter(k => k.startsWith('aura-'))
  .forEach(k => localStorage.removeItem(k));
```

## Best Practices

✅ **Do**:
- Use `aura-` prefix always
- Load with defaults (don't assume key exists)
- Catch `QuotaExceededError`
- Debounce auto-save
- Document data schema

❌ **Don't**:
- Access localStorage without try-catch
- Ignore quota exceeded errors
- Store large objects (>1MB per key)
- Keep old sessions indefinitely
- Assume data structure hasn't changed

## Related

See [aos-patterns.md](aos-patterns.md) for localStorage code patterns.
