#!/usr/bin/env node

/**
 * Execute Supabase SQL migrations
 * Usage: npx ts-node run-sql-migrations.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('🗄️ Supabase SQL Migration Runner\n');
console.log(`📍 URL: ${supabaseUrl}`);
console.log(`🔑 Service Role Key: ${supabaseServiceKey ? '✓ Set' : '✗ Missing'}\n`);

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials');
  console.error('Required: VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runMigration(filePath: string) {
  console.log(`\n📄 Running migration: ${path.basename(filePath)}`);

  try {
    const sql = fs.readFileSync(filePath, 'utf-8');

    // Execute the SQL
    const { error } = await supabase.rpc('exec', { query: sql });

    if (error) {
      console.error(`  ❌ Migration failed: ${error.message}`);
      return false;
    }

    console.log(`  ✅ Migration completed successfully`);
    return true;
  } catch (err) {
    console.error(`  ❌ Error: ${err}`);
    return false;
  }
}

async function runMigrations() {
  const migrations = [
    './supabase_schema_insights.sql',
    './supabase_schema_wizard_sessions.sql',
    './supabase/migrations/20260301_add_session_id_unique.sql',
    './supabase_schema_guidance.sql',
    './supabase_schema_insight_tracking.sql'
  ];

  const results = [];

  for (const migration of migrations) {
    const result = await runMigration(migration);
    results.push(result);
  }

  console.log('\n' + '='.repeat(50));
  console.log('📊 Migration Summary');
  console.log('='.repeat(50));
  const passed = results.filter(r => r).length;
  console.log(`✅ Passed: ${passed}/${results.length}`);

  if (passed === results.length) {
    console.log('\n🎉 All migrations completed successfully!');
  } else {
    console.log(`\n⚠️  ${results.length - passed} migrations failed.`);
  }
}

runMigrations().catch(console.error);
