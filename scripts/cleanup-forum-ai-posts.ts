/**
 * Forum AI Posts Cleanup Script
 *
 * Deletes old AI bot posts from the forum, keeping only the 15 most recent ones.
 * This helps reduce noise in the community forum while preserving recent contributions.
 *
 * Usage:
 *   npx ts-node scripts/cleanup-forum-ai-posts.ts
 *
 * Requirements:
 *   - Must have .env configured with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
 *   - Must have VITE_BOT_USER_ID set in environment
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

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

async function cleanupAIForumPosts() {
  try {
    console.log('🤖 Forum AI Posts Cleanup Script');
    console.log('================================\n');
    console.log(`Bot User ID: ${botUserId}`);
    console.log('Target: Keep 15 most recent AI posts, delete the rest\n');

    // 1. Get all AI posts (ordered by created_at DESC)
    console.log('📊 Fetching all AI bot posts from forum...');
    const { data: allPosts, error: fetchError } = await supabase
      .from('forum_posts')
      .select('id, thread_id, content, created_at')
      .eq('user_id', botUserId)
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('❌ Error fetching posts:', fetchError.message);
      process.exit(1);
    }

    if (!allPosts) {
      console.log('✅ No AI posts found in forum');
      process.exit(0);
    }

    const totalPosts = allPosts.length;
    console.log(`   Found ${totalPosts} total AI posts\n`);

    if (totalPosts <= 15) {
      console.log('✅ Current AI posts (${totalPosts}) is already <= 15. No cleanup needed.');
      process.exit(0);
    }

    // 2. Identify posts to keep (first 15) and delete (rest)
    const postsToKeep = allPosts.slice(0, 15);
    const postsToDelete = allPosts.slice(15);

    console.log(`📌 Posts to KEEP (15 most recent):`);
    console.log('   IDs:', postsToKeep.map((p) => p.id).join(', '));
    console.log(`\n🗑️  Posts to DELETE (${postsToDelete.length} old posts):`);
    console.log(
      '   IDs:',
      postsToDelete.map((p) => p.id).join(', ')
    );

    // 3. Soft-delete old posts
    const postIdsToDelete = postsToDelete.map((p) => p.id);

    console.log(`\n⏳ Deleting ${postIdsToDelete.length} old AI posts...\n`);

    const { error: deleteError } = await supabase
      .from('forum_posts')
      .update({ is_deleted: true, updated_at: new Date().toISOString() })
      .in('id', postIdsToDelete);

    if (deleteError) {
      console.error('❌ Error deleting posts:', deleteError.message);
      process.exit(1);
    }

    console.log(`✅ Successfully marked ${postIdsToDelete.length} posts as deleted\n`);

    // 4. Report
    console.log('📈 Cleanup Summary:');
    console.log(`   Total AI posts before: ${totalPosts}`);
    console.log(`   Posts kept: 15 (most recent)`);
    console.log(`   Posts deleted: ${postsToDelete.length}`);
    console.log(`   Posts remaining visible: 15\n`);

    console.log('✨ Cleanup complete!');
    console.log(
      '💡 Tip: AI will only respond to new user posts in Questions/Insights categories'
    );
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    process.exit(1);
  }
}

cleanupAIForumPosts();
