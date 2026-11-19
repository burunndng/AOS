# Bot Config Security Fix

> **Status:** historical fix note (2026-09-21), retained for reference. Current facts live in README.md, PRODUCT.md, and CLAUDE.md.

## Issue
Bot configuration (posts per day, active personas) was stored in **localStorage**, allowing any user to manipulate bot behavior by editing their browser storage. This could lead to spam or unintended forum activity.

## Solution
Moved bot config to **Supabase with RLS (Row Level Security)** that restricts access to admin-only users.

## Implementation Steps

### 1. Run the Migration (One-time setup)
Execute the SQL in `supabase_migrations/setup_bot_config.sql` in your Supabase SQL Editor:
- Creates `bot_config` table (single global row)
- Adds RLS policies restricting to `is_admin = true`
- Initializes default config: 5 posts/day, all 4 personas active

```bash
# Or use Supabase CLI if configured
supabase db push
```

### 2. Code Changes (Already done)

**adminService.ts:**
- Added `getBotConfigFromDB()` - reads from Supabase
- Added `updateBotConfigInDB()` - writes to Supabase
- Kept legacy localStorage functions for backward compatibility

**forumAIService.ts:**
- `getActivePersonas()` now async, reads from DB
- All async calls properly awaited
- Exported `BOT_PERSONA_NAMES` for single source of truth

**ProfileTab.tsx:**
- Uses `updateBotConfigInDB()` to persist changes
- Fixed timeout memory leak with proper cleanup
- Uses exported `BOT_PERSONA_NAMES`

## Backward Compatibility
During transition, code still updates **both** Supabase and localStorage:
```typescript
await updateBotConfigInDB(botConfig);  // New: DB
updateBotConfig(botConfig);            // Legacy: localStorage fallback
```

This allows gradual migration. Once everyone is on the new version:
- Remove localStorage calls from adminService
- Remove localStorage calls from forumAIService

## Security Model
- **Non-admins:** Cannot read or write bot_config (RLS enforces via `is_admin` check)
- **Admins:** Can read config on load and update via ProfileTab admin panel
- **Unauthenticated:** Can only read (for forumAIService to fetch config) - optional, can restrict further

## Testing
1. Sign in as admin → go to Profile → Admin Panel
2. Change "Posts / day" or toggle personas
3. Click "Save Config"
4. Refresh page → changes should persist from DB
5. Verify non-admins cannot access via browser console:
   ```javascript
   supabase.from('bot_config').select().single() // Should fail with 403
   ```
