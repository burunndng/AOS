/**
 * Forum AI Threads Cleanup Script
 *
 * Deletes old AI bot-created threads from the forum, keeping only the 20 most recent ones.
 * This script removes 611 threads, keeping only the 20 newest AI-created threads.
 *
 * Usage:
 *   npx ts-node scripts/cleanup-forum-ai-threads.ts
 *
 * Requirements:
 *   - Must have .env configured with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
 *   - Must have VITE_BOT_USER_ID set in environment
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Load .env file manually
function loadEnv() {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=').trim();
        if (key && value) {
          process.env[key] = value;
        }
      }
    });
  }
}

loadEnv();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const botUserId = process.env.VITE_BOT_USER_ID;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in environment');
  process.exit(1);
}

if (!botUserId) {
  console.error('❌ Error: Missing VITE_BOT_USER_ID in environment');
  console.error('   Please set the bot user ID in your .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function cleanupAIForumThreads() {
  try {
    console.log('🤖 Forum AI Threads Cleanup Script');
    console.log('===================================\n');
    console.log(`Bot User ID: ${botUserId}`);
    console.log('Target: Keep 20 most recent AI-created threads, delete the rest\n');

    // 1. Get all AI-created threads (ordered by created_at DESC)
    console.log('📊 Fetching all AI bot-created threads from forum...');
    const { data: allThreads, error: fetchError } = await supabase
      .from('forum_threads')
      .select('id, title, created_at, reply_count')
      .eq('user_id', botUserId)
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('❌ Error fetching threads:', fetchError.message);
      process.exit(1);
    }

    if (!allThreads) {
      console.log('✅ No AI-created threads found in forum');
      process.exit(0);
    }

    const totalThreads = allThreads.length;
    const totalReplies = allThreads.reduce((sum, t) => sum + (t.reply_count || 0), 0);
    console.log(`   Found ${totalThreads} total AI-created threads`);
    console.log(`   Total replies across these threads: ${totalReplies}\n`);

    if (totalThreads <= 20) {
      console.log(`✅ Current AI threads (${totalThreads}) is already <= 20. No cleanup needed.`);
      process.exit(0);
    }

    // 2. Identify threads to keep (first 20) and delete (rest)
    const threadsToKeep = allThreads.slice(0, 20);
    const threadsToDelete = allThreads.slice(20);

    console.log(`📌 Threads to KEEP (20 most recent):`);
    const keepReplies = threadsToKeep.reduce((sum, t) => sum + (t.reply_count || 0), 0);
    console.log(`   Count: 20 threads with ${keepReplies} total replies`);
    console.log('   IDs:', threadsToKeep.map((t) => t.id).join(', '));

    console.log(`\n🗑️  Threads to ARCHIVE (${threadsToDelete.length} old threads):`);
    const deleteReplies = threadsToDelete.reduce((sum, t) => sum + (t.reply_count || 0), 0);
    console.log(`   Count: ${threadsToDelete.length} threads with ${deleteReplies} total replies`);
    if (threadsToDelete.length <= 20) {
      threadsToDelete.forEach((t, idx) => {
        console.log(`   ${idx + 1}. ${t.title} (${t.reply_count} replies)`);
      });
    } else {
      threadsToDelete.slice(0, 10).forEach((t, idx) => {
        console.log(`   ${idx + 1}. ${t.title} (${t.reply_count} replies)`);
      });
      console.log(`   ... and ${threadsToDelete.length - 10} more threads`);
    }

    // 3. Confirm deletion
    console.log(`\n⚠️  WARNING: This will ARCHIVE ${threadsToDelete.length} threads (${deleteReplies} replies)!`);
    console.log('   Threads will be hidden (is_archived=true) but recoverable\n');

    // 4. Soft-delete old threads (set is_archived = true)
    const threadIdsToDelete = threadsToDelete.map((t) => t.id);

    console.log(`⏳ Archiving ${threadIdsToDelete.length} old AI threads...\n`);

    const { error: deleteError } = await supabase
      .from('forum_threads')
      .update({ is_archived: true, updated_at: new Date().toISOString() })
      .in('id', threadIdsToDelete);

    if (deleteError) {
      console.error('❌ Error archiving threads:', deleteError.message);
      process.exit(1);
    }

    console.log(`✅ Successfully archived ${threadIdsToDelete.length} threads\n`);

    // 5. Report
    console.log('📈 Cleanup Summary:');
    console.log(`   Total AI-created threads before: ${totalThreads} (${totalReplies} replies)`);
    console.log(`   Threads kept (visible): 20 (${keepReplies} replies)`);
    console.log(`   Threads archived (hidden): ${threadsToDelete.length} (${deleteReplies} replies)`);
    console.log(`   Remaining visible threads: 20\n`);

    console.log('✨ Cleanup complete!');
    console.log('💡 Threads are archived (is_archived=true), not deleted, so they can be recovered if needed');
    console.log(
      '📌 Note: AI no longer creates new threads (commit 91b1b50). AI only responds to user posts.'
    );
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    process.exit(1);
  }
}

cleanupAIForumThreads();
