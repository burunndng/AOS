
import { createClient } from '@supabase/supabase-js';
import * as path from 'path';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  console.log('🚀 Testing Supabase connection...');
  console.log(`URL: ${supabaseUrl}`);

  try {
    // 1. Test basic connectivity by fetching from the table
    const { data, error, count } = await supabase
      .from('integrated_insights')
      .select('*', { count: 'exact', head: true });

    if (error) {
      if (error.code === '42P01') {
        console.error('❌ Table "integrated_insights" does not exist in the database.');
      } else {
        console.error('❌ Supabase error:', error.message);
      }
      return;
    }

    console.log(`✅ Successfully connected to Supabase!`);
    console.log(`📊 Found ${count} total insights in the database.`);

    // 2. Try a dummy insertion if the user wants to see it work
    console.log('\n📝 Attempting dummy insight insertion (will delete immediately)...');
    const testId = 'test-id-' + Date.now();
    const { error: insertError } = await supabase
      .from('integrated_insights')
      .insert({
        id: testId,
        user_id: 'test-user',
        mind_tool_type: '3-2-1 Reflection',
        mind_tool_session_id: 'test-session',
        mind_tool_name: 'Test Session',
        mind_tool_report: 'Test Report',
        mind_tool_short_summary: 'Test Summary',
        detected_pattern: 'Test Pattern',
        status: 'pending',
        date_created: new Date().toISOString()
      });

    if (insertError) {
      console.error('❌ Insert failed:', insertError.message);
    } else {
      console.log('✅ Insert successful!');
      
      // 3. Delete the dummy
      const { error: deleteError } = await supabase
        .from('integrated_insights')
        .delete()
        .eq('id', testId);
        
      if (deleteError) {
        console.error('⚠️ Could not delete test entry:', deleteError.message);
      } else {
        console.log('✅ Test entry cleaned up successfully.');
      }
    }

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
}

testConnection();
