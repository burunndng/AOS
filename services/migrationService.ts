/**
 * Migration Service - localStorage → Supabase Data Migration
 *
 * Handles one-time migration of user data from localStorage to Supabase
 * when a user signs up or logs in for the first time.
 *
 * What gets migrated:
 * - Wizard sessions (all practice wizard data)
 * - Integrated insights (wizard session outputs)
 * - Intelligent guidance cache
 * - User preferences (practice stack, theme, etc.)
 * - Journey state
 *
 * What stays local (AI Coach privacy exception):
 * - Coach conversations
 * - Coach unlocks
 * - Coach analytics
 *
 * Flow:
 * 1. User signs up/in for the first time
 * 2. Check if migration already completed (user_profiles.preferences.migration_completed)
 * 3. If not, detect old localStorage userId
 * 4. Use Postgres SECURITY DEFINER functions to update user_id on existing rows
 * 5. Mark migration complete
 */

import { supabase } from './supabaseClient';
import type { MigrationSummary } from '../types';
import { StorageManager } from '../.claude/lib/storageManager';

// ============================================================================
// MIGRATION STATUS
// ============================================================================

/**
 * Check if migration has already been completed for this user
 */
export const isMigrationCompleted = async (authUserId: string): Promise<boolean> => {
  try {
    const { data, error } = await (supabase as any)
      .from('user_profiles')
      .select('preferences')
      .eq('id', authUserId)
      .maybeSingle();

    if (error || !data) {
      return false;
    }

    return data.preferences?.migration_completed === true;
  } catch (err) {
    console.error('Error checking migration status:', err);
    return false;
  }
};

/**
 * Mark migration as completed.
 * For a brand-new auth user (no existing user_profiles row) this also seeds
 * the required NOT NULL columns (username, display_name); the old bare
 * upsert failed the migration_completed update with a NOT NULL violation
 * the first time a freshly-authenticated user had nothing to migrate.
 */
export const markMigrationCompleted = async (authUserId: string): Promise<boolean> => {
  try {
    const { error } = await (supabase as any)
      .from('user_profiles')
      .upsert({
        id: authUserId,
        username: `${authUserId.slice(0, 6)}`,
        display_name: `User ${authUserId.slice(0, 6)}`,
        preferences: {
          migration_completed: true,
          migration_date: new Date().toISOString(),
        },
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

    if (error) {
      console.error('Error marking migration complete:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Unexpected error marking migration complete:', err);
    return false;
  }
};

// ============================================================================
// DETECT OLD USER ID
// ============================================================================

/**
 * Get the old localStorage userId
 * Returns null if not found
 */
export const getOldUserId = (): string | null => {
  try {
    const storedUserId = StorageManager.getUntyped('userId');
    if (storedUserId) {
      // Remove quotes if present
      const userIdStr = String(storedUserId);
      return userIdStr.replace(/^"|"$/g, '');
    }
    return null;
  } catch (err) {
    console.error('Error getting old userId:', err);
    return null;
  }
};

// ============================================================================
// MIGRATE DATA
// ============================================================================

/**
 * Migrate wizard sessions by updating user_id on existing Supabase rows
 * Uses SECURITY DEFINER function to bypass RLS
 */
const migrateWizardSessions = async (
  oldUserId: string,
  newAuthUserId: string
): Promise<number> => {
  try {
    const { data, error } = await supabase.rpc('migrate_wizard_sessions', {
      old_user_id: oldUserId,
      new_auth_user_id: newAuthUserId,
    });

    if (error) {
      console.error('Error migrating wizard sessions:', error);
      return 0;
    }

    return data || 0;
  } catch (err) {
    console.error('Unexpected error migrating wizard sessions:', err);
    return 0;
  }
};

/**
 * Migrate integrated insights by updating user_id on existing Supabase rows
 * Uses SECURITY DEFINER function to bypass RLS
 */
const migrateInsights = async (
  oldUserId: string,
  newAuthUserId: string
): Promise<number> => {
  try {
    const { data, error } = await supabase.rpc('migrate_integrated_insights', {
      old_user_id: oldUserId,
      new_auth_user_id: newAuthUserId,
    });

    if (error) {
      console.error('Error migrating insights:', error);
      return 0;
    }

    return data || 0;
  } catch (err) {
    console.error('Unexpected error migrating insights:', err);
    return 0;
  }
};

/**
 * Migrate intelligent guidance cache by updating user_id on existing Supabase rows
 * Uses SECURITY DEFINER function to bypass RLS (if function exists)
 */
const migrateGuidance = async (
  oldUserId: string,
  newAuthUserId: string
): Promise<number> => {
  try {
    // intelligent_guidance doesn't have a migration function yet - skip for now
    return 0;
  } catch (err) {
    console.error('Unexpected error migrating guidance:', err);
    return 0;
  }
};

/**
 * Migrate user preferences by updating user_id on existing Supabase rows
 * Uses SECURITY DEFINER function to bypass RLS
 */
const migrateUserPreferences = async (
  oldUserId: string,
  newAuthUserId: string
): Promise<number> => {
  try {
    const { data, error } = await supabase.rpc('migrate_user_preferences', {
      old_user_id: oldUserId,
      new_auth_user_id: newAuthUserId,
    });

    if (error) {
      console.error('Error migrating user preferences:', error);
      return 0;
    }

    return data || 0;
  } catch (err) {
    console.error('Unexpected error migrating user preferences:', err);
    return 0;
  }
};

/**
 * Migrate journey state by updating user_id on existing Supabase rows
 * Uses SECURITY DEFINER function to bypass RLS
 */
const migrateJourneyState = async (
  oldUserId: string,
  newAuthUserId: string
): Promise<number> => {
  try {
    const { data, error } = await supabase.rpc('migrate_journey_state', {
      old_user_id: oldUserId,
      new_auth_user_id: newAuthUserId,
    });

    if (error) {
      console.error('Error migrating journey state:', error);
      return 0;
    }

    return data || 0;
  } catch (err) {
    console.error('Unexpected error migrating journey state:', err);
    return 0;
  }
};

/**
 * Migrate user preferences (practice stack, theme, etc.)
 */
const migratePreferences = async (newAuthUserId: string): Promise<number> => {
  try {
    // Get practice stack from localStorage
    const storedStack = StorageManager.getUntyped('aura-stack');
    const practiceStack = storedStack ? (storedStack as any[]) : [];

    // Get other preferences
    const themeValue = StorageManager.getUntyped('aura-theme');
    const theme = themeValue ? String(themeValue) : 'auto';

    // Only create user_profiles entry if we have data to migrate
    if (practiceStack.length === 0) {
      return 0;
    }

    // Upsert user_profiles — create row if not yet exists (new user)
    const { error } = await (supabase as any)
      .from('user_profiles')
      .upsert({
        id: newAuthUserId,
        preferences: {
          migration_completed: true,
          migration_date: new Date().toISOString(),
          practice_stack: practiceStack.map((p: any) => p.id),
          theme,
        },
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

    if (error) {
      console.error('Error migrating preferences to user_profiles:', error);
      return 0;
    }

    return 1;
  } catch (err) {
    console.error('Unexpected error migrating preferences:', err);
    return 0;
  }
};

// ============================================================================
// MAIN MIGRATION FUNCTION
// ============================================================================

/**
 * Perform complete data migration from localStorage to Supabase
 *
 * @param authUserId - Authenticated user ID (from auth.users)
 * @returns Migration summary with counts
 */
export const migrateUserData = async (
  authUserId: string
): Promise<MigrationSummary | null> => {
  try {
    console.log('[MigrationService] Starting migration for user:', authUserId);

    // Check if migration already completed
    const alreadyMigrated = await isMigrationCompleted(authUserId);
    if (alreadyMigrated) {
      console.log('[MigrationService] Migration already completed, skipping');
      return null;
    }

    // Get old userId from localStorage
    const oldUserId = getOldUserId();
    if (!oldUserId) {
      console.log('[MigrationService] No old userId found in localStorage');
      // Still mark as complete to avoid prompting again
      await markMigrationCompleted(authUserId);
      return null;
    }

    console.log('[MigrationService] Migrating from old userId:', oldUserId);

    // Migrate data using SECURITY DEFINER functions to update existing rows
    const [
      wizardSessionsMigrated,
      insightsMigrated,
      guidanceMigrated,
      userPreferencesMigrated,
      journeyStateMigrated,
      preferencesMigrated
    ] = await Promise.all([
      migrateWizardSessions(oldUserId, authUserId),
      migrateInsights(oldUserId, authUserId),
      migrateGuidance(oldUserId, authUserId),
      migrateUserPreferences(oldUserId, authUserId),
      migrateJourneyState(oldUserId, authUserId),
      migratePreferences(authUserId),
    ]);

    // Mark migration complete
    await markMigrationCompleted(authUserId);

    const summary: MigrationSummary = {
      wizard_sessions_migrated: wizardSessionsMigrated,
      insights_migrated: insightsMigrated,
      guidance_migrated: guidanceMigrated,
      user_preferences_migrated: userPreferencesMigrated,
      journey_state_migrated: journeyStateMigrated,
      preferences_migrated: preferencesMigrated,
      total_migrated: wizardSessionsMigrated + insightsMigrated + guidanceMigrated + userPreferencesMigrated + journeyStateMigrated + preferencesMigrated,
      old_user_id: oldUserId,
      new_auth_user_id: authUserId,
      completed_at: new Date().toISOString(),
    };

    console.log('[MigrationService] Migration complete:', summary);

    return summary;
  } catch (err) {
    console.error('[MigrationService] Migration failed:', err);
    return null;
  }
};

// ============================================================================
// EXPORT DEFAULT SERVICE OBJECT
// ============================================================================

export const migrationService = {
  isMigrationCompleted,
  markMigrationCompleted,
  getOldUserId,
  migrateUserData,
};

export default migrationService;
