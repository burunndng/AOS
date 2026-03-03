# Storage Management Guide

## Overview

Aura ILP uses a robust localStorage management system with runtime validation using Zod schemas. This guide explains how to use the storage system and add new storage keys.

## Architecture

### Key Files

| File | Purpose |
|------|---------|
| `/lib/storageSchemas.ts` | Zod schemas for all localStorage keys + registries |
| `/lib/storageManager.ts` | Type-safe storage API with quota monitoring |
| `/components/shared/StorageQuotaWarning.tsx` | User-facing quota warning component |

### Design Principles

1. **Type Safety**: All storage operations are type-checked at compile time
2. **Runtime Validation**: Zod schemas validate data at runtime to prevent corruption
3. **Quota Monitoring**: Automatic 5MB limit tracking with 90% threshold warnings
4. **Smart Cleanup**: Automatic removal of expired cache and trimming of histories
5. **Version Tracking**: Every storage key has a version number for future migrations

## Usage

### Reading from Storage

```typescript
import { StorageManager } from './lib/storageManager';
import { STORAGE_KEYS } from './lib/storageSchemas';

// Type-safe get with automatic validation
const activeTab = StorageManager.get(STORAGE_KEYS.ACTIVE_TAB);
// Returns: 'dashboard' | 'stack' | 'browse' | ... | null

const sessions = StorageManager.get(STORAGE_KEYS.HISTORY_IFS);
// Returns: IFSSession[] | null

// Handle null case
const safeSessions = sessions || [];
```

### Writing to Storage

```typescript
import { StorageManager } from './lib/storageManager';
import { STORAGE_KEYS } from './lib/storageSchemas';

// Type-safe set with validation + quota check
const success = StorageManager.set(STORAGE_KEYS.ACTIVE_TAB, 'shadow-tools');
// Returns: boolean (true if successful)

const sessions = StorageManager.get(STORAGE_KEYS.HISTORY_IFS) || [];
const newSession = { id: '123', date: new Date().toISOString(), /* ... */ };
const saved = StorageManager.set(STORAGE_KEYS.HISTORY_IFS, [...sessions, newSession]);

if (!saved) {
  console.error('Failed to save session - quota exceeded or validation failed');
}
```

### Deleting from Storage

```typescript
import { StorageManager } from './lib/storageManager';
import { STORAGE_KEYS } from './lib/storageSchemas';

StorageManager.delete(STORAGE_KEYS.HISTORY_IFS);
```

### Export/Import

```typescript
import { StorageManager } from './lib/storageManager';

// Export all localStorage data for backup
const backup = StorageManager.exportAll();
const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
// ... download blob

// Import data from backup
const data = JSON.parse(fileContents);
StorageManager.importAll(data);
window.location.reload(); // Reload to sync state
```

## Adding New Storage Keys

### Step 1: Define Zod Schema

In `/lib/storageSchemas.ts`, add your schema:

```typescript
// Example: Adding a new "favorite practices" feature
export const FavoritePracticeSchema = z.object({
  practiceId: z.string(),
  addedAt: z.string(),
  notes: z.string().optional(),
});

export const FavoritePracticesArraySchema = z.array(FavoritePracticeSchema);
```

### Step 2: Add to STORAGE_KEYS Registry

```typescript
export const STORAGE_KEYS = {
  // ... existing keys
  FAVORITE_PRACTICES: 'favoritePractices',
} as const;
```

### Step 3: Add to STORAGE_SCHEMAS Mapping

```typescript
export const STORAGE_SCHEMAS = {
  // ... existing mappings
  [STORAGE_KEYS.FAVORITE_PRACTICES]: FavoritePracticesArraySchema,
} as const;
```

### Step 4: Add to STORAGE_VERSIONS

```typescript
export const STORAGE_VERSIONS = {
  // ... existing versions
  [STORAGE_KEYS.FAVORITE_PRACTICES]: 1, // Start at 1
} as const;
```

### Step 5: Use in Your Component

```typescript
import { StorageManager } from './lib/storageManager';
import { STORAGE_KEYS } from './lib/storageSchemas';

function MyComponent() {
  const [favorites, setFavorites] = useState(() => {
    return StorageManager.get(STORAGE_KEYS.FAVORITE_PRACTICES) || [];
  });

  const addFavorite = (practiceId: string) => {
    const newFavorite = {
      practiceId,
      addedAt: new Date().toISOString(),
    };
    const updated = [...favorites, newFavorite];
    setFavorites(updated);
    StorageManager.set(STORAGE_KEYS.FAVORITE_PRACTICES, updated);
  };

  // ...
}
```

## Storage Quota Management

### Automatic Monitoring

The `StorageQuotaWarning` component automatically:
- Checks storage usage every 30 seconds
- Shows warning when >80% of 5MB limit is used
- Provides one-click cleanup button

### Manual Cleanup

```typescript
import { StorageManager } from './lib/storageManager';

// Trigger cleanup manually
StorageManager.cleanup();

// Check current quota
const quota = StorageManager.getQuota();
console.log(`Using ${quota.percentUsed.toFixed(1)}% of ${quota.available} bytes`);
```

### Cleanup Strategy

StorageManager automatically:
1. **Removes expired cache**: Intelligence Hub cache older than 24 hours
2. **Trims histories**: Keeps only 50 most recent sessions per wizard
3. **Removes orphaned keys**: Deletes keys not in schema registry

## Migration Strategy

### Current State

- **App.tsx** still uses `useLocalStorage` hook (gradual migration)
- **Export/Import** handlers use StorageManager
- **New code** should use StorageManager directly

### Migrating Existing Code

```typescript
// BEFORE: Direct localStorage access
const [data, setData] = useState(() => {
  const raw = localStorage.getItem('myKey');
  return raw ? JSON.parse(raw) : null;
});

useEffect(() => {
  localStorage.setItem('myKey', JSON.stringify(data));
}, [data]);

// AFTER: StorageManager
import { StorageManager } from './lib/storageManager';
import { STORAGE_KEYS } from './lib/storageSchemas';

const [data, setData] = useState(() => {
  return StorageManager.get(STORAGE_KEYS.MY_KEY) || defaultValue;
});

const updateData = (newData) => {
  setData(newData);
  StorageManager.set(STORAGE_KEYS.MY_KEY, newData);
};
```

## Schema Versioning (Future)

### Version Tracking

Every storage key has a version number in `STORAGE_VERSIONS`. When you need to change a schema:

1. **Increment version**: `[STORAGE_KEYS.MY_KEY]: 2`
2. **Add migration logic** (placeholder in StorageManager):
```typescript
// In StorageManager.get():
if (parsed.version < currentVersion) {
  // Run migration from version X to Y
  const migrated = migrateMyKey(parsed.data, parsed.version, currentVersion);
  return migrated;
}
```

### Migration Example (Future)

```typescript
// storageSchemas.ts
export const STORAGE_VERSIONS = {
  [STORAGE_KEYS.MY_KEY]: 2, // Bumped from 1 to 2
};

// migrations.ts (future file)
export function migrateMyKey(data: any, fromVersion: number, toVersion: number) {
  if (fromVersion === 1 && toVersion === 2) {
    // Add new field 'category' with default value
    return data.map(item => ({
      ...item,
      category: 'uncategorized',
    }));
  }
  return data;
}
```

## Best Practices

### DO ✅

- Always use `STORAGE_KEYS` constants (no string literals)
- Define Zod schemas for all new storage keys
- Handle null returns from `StorageManager.get()`
- Check return value from `StorageManager.set()` for quota errors
- Use semantic versioning for schema changes

### DON'T ❌

- Don't use raw `localStorage.getItem()` for new code
- Don't skip schema validation
- Don't assume writes always succeed (check return value)
- Don't modify `STORAGE_SCHEMAS` without updating version
- Don't create storage keys outside the registry

## Troubleshooting

### Validation Errors

```typescript
// If validation fails, check schema and data
const data = StorageManager.get(STORAGE_KEYS.MY_KEY);
if (!data) {
  console.error('Validation failed - check schema in storageSchemas.ts');
  // Fallback to default value
}
```

### Quota Exceeded

```typescript
const success = StorageManager.set(STORAGE_KEYS.MY_KEY, largeData);
if (!success) {
  // Try cleanup first
  StorageManager.cleanup();
  
  // Retry
  const retrySuccess = StorageManager.set(STORAGE_KEYS.MY_KEY, largeData);
  if (!retrySuccess) {
    alert('Storage full - please export data and clear old sessions');
  }
}
```

### Corrupt Data

```typescript
// StorageManager handles corrupt data gracefully
const data = StorageManager.get(STORAGE_KEYS.MY_KEY);
if (!data) {
  // Data was corrupt or failed validation
  // Reset to default
  StorageManager.set(STORAGE_KEYS.MY_KEY, defaultValue);
}
```

## Performance Considerations

### Efficient Patterns

```typescript
// ✅ GOOD: Read once, modify, write once
const sessions = StorageManager.get(STORAGE_KEYS.HISTORY_IFS) || [];
const updated = [...sessions, newSession];
StorageManager.set(STORAGE_KEYS.HISTORY_IFS, updated);

// ❌ BAD: Multiple reads/writes in loop
for (const item of items) {
  const sessions = StorageManager.get(STORAGE_KEYS.HISTORY_IFS) || [];
  sessions.push(item);
  StorageManager.set(STORAGE_KEYS.HISTORY_IFS, sessions);
}
```

### Large Data Sets

For very large arrays (>100 items), consider:
1. Periodic archival to export file
2. Limiting history depth (e.g., 50 most recent)
3. Compression (future enhancement)

## Testing

### Manual Testing Checklist

- [ ] Add new storage key with schema
- [ ] Write data and verify in DevTools > Application > Local Storage
- [ ] Read data and verify validation works
- [ ] Trigger quota warning by filling storage
- [ ] Click cleanup button and verify data trimmed
- [ ] Export/import data and verify integrity
- [ ] Corrupt data manually and verify graceful handling

### Type Checking

```bash
npm run type-check
```

Should pass with no errors if schemas and usage are correct.

---

## Summary

The StorageManager provides:
- ✅ Type-safe storage access with autocomplete
- ✅ Runtime validation to prevent corruption
- ✅ Automatic quota monitoring and warnings
- ✅ Smart cleanup of old data
- ✅ Export/import for backup/restore
- ✅ Version tracking for future migrations

Use it for all new localStorage operations to ensure data integrity and user experience.
