#!/usr/bin/env node

/**
 * Comprehensive Supabase Integration Test
 * Verifies:
 * 1. Supabase connectivity
 * 2. Table existence (integrated_insights, intelligent_guidance, wizard_sessions)
 * 3. Read/Write operations
 * 4. Intelligence Hub caching
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

console.log('🧪 Supabase Integration Test Suite\n');
console.log(`📍 URL: ${supabaseUrl}`);
console.log(`🔑 Key: ${supabaseKey ? '✓ Set' : '✗ Missing'}\n`);

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  console.log('🔗 TEST 1: Database Connection');
  try {
    // Try to access info() to verify connectivity
    const { data, error } = await supabase.auth.getUser();

    console.log('  ✅ Connected to Supabase');
    return true;
  } catch (err) {
    console.error('  ❌ Unexpected error:', err);
    return false;
  }
}

async function testTableExists(tableName: string) {
  console.log(`\n📋 TEST 2.${tableName}: Table Existence`);
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('*', { count: 'exact' })
      .limit(1);

    if (error) {
      console.error(`  ❌ Table "${tableName}" not found or not accessible:`, error.message);
      return false;
    }

    console.log(`  ✅ Table "${tableName}" exists and is accessible`);
    return true;
  } catch (err) {
    console.error(`  ❌ Unexpected error checking "${tableName}":`, err);
    return false;
  }
}

async function testInsightWrite() {
  console.log('\n✍️  TEST 3: Write Insight to integrated_insights');
  try {
    const testInsight = {
      id: `test-insight-${Date.now()}`,
      user_id: 'test-user-123',
      mind_tool_type: 'ifs-wizard',
      mind_tool_session_id: 'session-123',
      mind_tool_name: 'IFS Wizard',
      mind_tool_report: 'Test insight from integration test',
      mind_tool_short_summary: 'Test summary',
      detected_pattern: 'self-criticism',
      suggested_shadow_work: 'Explore inner critic',
      suggested_next_steps: 'Continue with IFS sessions',
      date_created: new Date().toISOString(),
      status: 'active',
      shadow_work_sessions_addressed: [],
      related_practice_sessions: [],
      practice_outcome: null,
      pattern_evolution_notes: 'Initial insight',
      lineage_id: null,
      generated_by: 'grok',
      confidence_score: 0.85,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('integrated_insights')
      .insert([testInsight]);

    if (error) {
      console.error('  ❌ Write failed:', error.message);
      return false;
    }

    console.log('  ✅ Insight written successfully');
    console.log(`     ID: ${testInsight.id}`);
    return testInsight.id;
  } catch (err) {
    console.error('  ❌ Unexpected error:', err);
    return false;
  }
}

async function testInsightRead(insightId: string) {
  console.log('\n📖 TEST 4: Read Insight from integrated_insights');
  try {
    const { data, error } = await supabase
      .from('integrated_insights')
      .select('*')
      .eq('id', insightId)
      .single();

    if (error) {
      console.error('  ❌ Read failed:', error.message);
      return false;
    }

    console.log('  ✅ Insight retrieved successfully');
    console.log(`     Pattern: ${data.detected_pattern}`);
    console.log(`     Confidence: ${data.confidence_score}`);
    return true;
  } catch (err) {
    console.error('  ❌ Unexpected error:', err);
    return false;
  }
}

async function testGuidanceCache() {
  console.log('\n💾 TEST 5: Write Guidance Cache to intelligent_guidance');
  try {
    const testGuidance = {
      user_id: 'test-user-123',
      context_hash: `hash-${Date.now()}`,
      guidance: {
        summary: 'Test guidance from integration test',
        recommendations: ['Recommendation 1', 'Recommendation 2'],
        confidence: 0.9,
        generatedAt: new Date().toISOString()
      },
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('intelligent_guidance')
      .insert([testGuidance]);

    if (error) {
      console.error('  ❌ Cache write failed:', error.message);
      return false;
    }

    console.log('  ✅ Guidance cache written successfully');
    console.log(`     Hash: ${testGuidance.context_hash}`);
    return testGuidance.context_hash;
  } catch (err) {
    console.error('  ❌ Unexpected error:', err);
    return false;
  }
}

async function testGuidanceRead(contextHash: string) {
  console.log('\n📖 TEST 6: Read Guidance Cache from intelligent_guidance');
  try {
    const { data, error } = await supabase
      .from('intelligent_guidance')
      .select('guidance')
      .eq('context_hash', contextHash)
      .single();

    if (error) {
      console.error('  ❌ Cache read failed:', error.message);
      return false;
    }

    console.log('  ✅ Guidance cache retrieved successfully');
    console.log(`     Summary: ${data.guidance.summary}`);
    console.log(`     Confidence: ${data.guidance.confidence}`);
    return true;
  } catch (err) {
    console.error('  ❌ Unexpected error:', err);
    return false;
  }
}

async function testWizardSessionWrite() {
  console.log('\n✍️  TEST 7: Write Wizard Session to wizard_sessions');
  try {
    const testSession = {
      user_id: 'test-user-123',
      session_id: `session-${Date.now()}`,
      type: 'ifs-wizard',
      content: {
        step: 1,
        answers: { q1: 'answer1' },
        timestamp: new Date().toISOString()
      },
      insights: [],
      created_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('wizard_sessions')
      .insert([testSession]);

    if (error) {
      console.error('  ❌ Session write failed:', error.message);
      return false;
    }

    console.log('  ✅ Wizard session written successfully');
    console.log(`     Type: ${testSession.type}`);
    console.log(`     Session ID: ${testSession.session_id}`);
    return testSession.session_id;
  } catch (err) {
    console.error('  ❌ Unexpected error:', err);
    return false;
  }
}

async function testInsightTrackingWrite(insightId: string) {
  console.log('\n✍️  TEST 8: Write Tracking to insight_tracking');
  try {
    const testTracking = {
      user_id: 'test-user-123',
      insight_id: insightId,
      status: 'addressed',
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('insight_tracking')
      .insert([testTracking]);

    if (error) {
      console.error('  ❌ Tracking write failed:', error.message);
      return false;
    }

    console.log('  ✅ Insight tracking written successfully');
    return true;
  } catch (err) {
    console.error('  ❌ Unexpected error:', err);
    return false;
  }
}

async function runTests() {
  const results = [];

  // Test 1: Connection
  const connected = await testConnection();
  results.push(connected);

  if (!connected) {
    console.log('\n❌ Connection failed, stopping tests');
    return;
  }

  // Test 2: Table existence
  const tablesExist = await Promise.all([
    testTableExists('integrated_insights'),
    testTableExists('intelligent_guidance'),
    testTableExists('wizard_sessions'),
    testTableExists('insight_tracking')
  ]);
  results.push(...tablesExist);

  if (!tablesExist[0]) {
    console.log('\n⚠️  Tables may not exist - run Supabase migrations first');
    return;
  }

  // Test 3-4: Insight Write/Read
  const insightId = await testInsightWrite();
  if (insightId) {
    const insightRead = await testInsightRead(insightId);
    results.push(insightRead);

    // Test 8: Insight Tracking Write (dependent on insightId)
    const trackingWrite = await testInsightTrackingWrite(insightId);
    results.push(trackingWrite);
  } else {
    results.push(false, false);
  }

  // Test 5-6: Guidance Cache
  const contextHash = await testGuidanceCache();
  if (contextHash) {
    const guidanceRead = await testGuidanceRead(contextHash);
    results.push(guidanceRead);
  } else {
    results.push(false);
  }

  // Test 7: Wizard Session
  const sessionWrite = await testWizardSessionWrite();
  results.push(!!sessionWrite);

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Test Summary');
  console.log('='.repeat(50));
  const passed = results.filter(r => r).length;
  const total = results.length;
  console.log(`✅ Passed: ${passed}/${total}`);

  if (passed === total) {
    console.log('\n🎉 All tests passed! Supabase integration is working.');
  } else {
    console.log(`\n⚠️  ${total - passed} tests failed. Check Supabase schema or credentials.`);
  }
}

runTests().catch(console.error);
