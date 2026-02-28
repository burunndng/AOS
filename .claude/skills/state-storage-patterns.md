---
name: state-storage-patterns
description: Guidelines for managing state, localStorage, and Supabase database interactions within AOS.
---

# State & Storage Patterns

This skill covers how AOS manages data persistence, respecting strict privacy constraints between local browser storage and the Supabase cloud database.

## When to Use This Skill

- Saving or loading Wizard drafts
- Storing AI Coach conversations
- Querying or mutating data in Supabase
- Implementing offline fallback capabilities

## Core Architecture

AOS uses a dual-storage strategy:
1. **Supabase (Cloud):** Authenticated RLS data for cross-device sync (IntegratedInsights, Session history, Forum).
2. **localStorage (Browser):** High-privacy data, drafts, and caching.

### Key Components / Constraints / Architecture

- **Privacy Constraint:** AI Coach conversations MUST remain in localStorage ONLY. Never send them to Supabase.
- **Key Prefix:** All localStorage keys MUST be prefixed with `aura-*`.
- **Storage Manager:** Use `src/lib/storageManager.ts` for consistent local storage access.

## Protected Files (Ask Before Modifying)

- `src/lib/storageManager.ts`: Core utility for all localStorage interactions.
- `services/supabaseClient.ts`: Database client and auth configuration. Do not introduce Prisma.

## Domain-Specific Patterns

### Supabase Interactions

All database operations must be encapsulated in the `services/` directory.

```typescript
// Good example: Service layer database call
// services/insightDatabaseService.ts
import { supabase } from './supabaseClient';
import { IntegratedInsight } from '../types';

export const saveInsight = async (insight: IntegratedInsight) => {
  const { data, error } = await supabase
    .from('integrated_insights')
    .insert(insight)
    .select()
    .single();

  if (error) throw error;
  return data;
};
```

### localStorage Drafts

Use the `useWizardDraft` hook for persisting Wizard progress.

```typescript
// Good example: Using useWizardDraft in a component
import { useWizardDraft } from '../../hooks/useWizardDraft';

export const MyWizard = () => {
  // Key MUST be prefixed with 'aura-'
  const { draft, updateDraft, clearDraft } = useWizardDraft('aura-my-wizard-draft');

  const handleChange = (val: string) => {
    updateDraft({ ...draft, userNotes: val });
  };
  
  // ...
};
```

## Known Gotchas & Debugging

### Gotcha 1: AI Coach Privacy Leak
**Problem**: Saving AI Coach chat history to `wizard_sessions` or any Supabase table.
**Solution**: AI Coach data is strictly local. Verify it only utilizes `storageManager.ts` to write to `aura-coach-history`.

### Gotcha 2: Unbounded localStorage Growth
**Problem**: Storing endless sessions in localStorage causes QuotaExceeded errors.
**Solution**: History arrays in localStorage must auto-trim at 75 sessions per wizard type. `intelligentGuidanceCache` has a 24-hour TTL and must parse timestamps.

### Gotcha 3: Missing Offline Fallback
**Problem**: The app crashes if Supabase is unreachable or the user is anonymous.
**Solution**: Implement Supabase + localStorage fallback for core features like `IntegratedInsights`.

## Quick Reference Checklist

- [ ] Are all direct Supabase calls located inside `services/`?
- [ ] Do all localStorage keys begin with `aura-*`?
- [ ] Are AI Coach conversations strictly kept out of Supabase?
- [ ] Are localStorage arrays trimmed to prevent infinite growth?
