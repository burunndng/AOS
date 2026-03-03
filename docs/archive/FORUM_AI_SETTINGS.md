# Forum AI Chatbot Settings

## Current Status (2026-01-17)

✅ **AI Auto-Posting Settings Are Correctly Configured**

The community forum AI Coach bot operates under these settings:

### 1. **AI Only Responds to User Posts** ✅
   - **Location**: `services/forumAIService.ts:244` (`autoRespondToThread()`)
   - **Behavior**: AI responds **only** when a user posts a reply to an existing thread
   - **Trigger**: `ThreadView.tsx:74-83` waits 1 second after user posts, then calls `forumAIService.autoRespondToThread()`
   - **Recent Fix**: Commit `91b1b50` explicitly disabled AI auto-posting on thread creation

### 2. **AI Does NOT Create New Topics** ✅
   - **Location**: `services/forumService.ts:125` (`createThread()`)
   - **Behavior**: Thread creation does NOT trigger any AI auto-posting
   - **How it works**: `createThread()` only inserts the thread into the database, no AI orchestration
   - **User Experience**: Users create threads manually; AI only participates when invited by user replies

### 3. **Category-Based Response Filtering** ✅
   - **Enabled Categories**: `['Questions', 'Insights']` (see `forumAIService.ts:37`)
   - **Disabled Categories**: `['practice-sharing', 'community']` (AI won't auto-respond to these)
   - **Rationale**: Questions and insights naturally benefit from AI perspective; sharing and community content are better left to human interaction

### 4. **Rate Limiting** ✅
   - **Max AI Posts Per Thread**: 3 posts max per thread (`forumAIService.ts:47`)
   - **Minimum Thread Length**: 20+ words required to trigger AI response (`forumAIService.ts:42`)
   - **Spam Prevention**: Prevents AI from over-commenting on short/trivial threads

### 5. **Privacy-First Design** ✅
   - **AI Coach Exception**: All AI Coach data (conversations, analytics) stays **local-only** in localStorage
   - **Forum Posts**: Stored in Supabase PostgreSQL with Row-Level Security
   - **Moderation**: All AI posts are marked with bot badge + amber styling for transparency

---

## Cleanup Operations

### Clean Up Old AI Threads
To delete old AI bot-created threads and keep only the 20 most recent ones:

```bash
# Ensure .env is configured with:
#   VITE_SUPABASE_URL
#   VITE_SUPABASE_ANON_KEY
#   VITE_BOT_USER_ID

npx ts-node scripts/cleanup-forum-ai-threads.ts
```

**What this does:**
1. Fetches all forum threads created by the AI bot
2. Keeps the 20 most recent threads (by creation date)
3. Archives all older threads (`is_archived = true`)
4. Displays a detailed cleanup report showing current counts, replies, and thread titles

**Safety**: Uses soft-archive (sets `is_archived = true`), so threads can be recovered if needed

**Note**: Commit `91b1b50` already disabled AI from creating new threads. AI now only responds to user posts in Questions/Insights categories. This cleanup removes the historical threads that were auto-generated before the change.

---

## Configuration Reference

### Environment Variables
```env
# Required for AI forum participation
VITE_BOT_USER_ID=your-bot-user-uuid-here

# Required for LLM calls
VITE_OPENROUTER_API_KEY=sk-or-v1-[key]

# Required for database
VITE_SUPABASE_URL=https://[project].supabase.co
VITE_SUPABASE_ANON_KEY=[key]
```

### Code Constants (in `services/forumAIService.ts`)
```typescript
const BOT_USER_ID = import.meta.env.VITE_BOT_USER_ID;
const AUTO_RESPOND_CATEGORIES = ['Questions', 'Insights'];
const MIN_QUESTION_LENGTH = 20;  // words
const MAX_AI_POSTS_PER_THREAD = 3;
```

### To Disable AI Forum Responses Entirely
If you want to completely disable AI auto-posting:

**Option 1**: Set `AUTO_RESPOND_CATEGORIES = []` (responds to no categories)

**Option 2**: Remove the AI response trigger from ThreadView:
```typescript
// Comment out this section in ThreadView.tsx:74-83
/*
setTimeout(async () => {
  const responded = await forumAIService.autoRespondToThread(threadId);
  // ...
}, 1000);
*/
```

**Option 3**: Set `VITE_BOT_USER_ID` to an invalid UUID (bot won't find itself)

---

## Design Philosophy

The AI Coach bot is designed with **user agency first**:
- ✅ **Opt-in**: Users control whether AI participates by making replies
- ✅ **Transparent**: AI posts are clearly labeled with bot badge
- ✅ **Respectful**: No thread hijacking, only replies (not thread creation)
- ✅ **Focused**: Only responds in relevant categories (Questions, Insights)
- ✅ **Rate-limited**: Max 3 posts per thread to prevent spam

This approach treats the forum as a **community space** where AI is a helpful contributor, not the main voice.

---

## Monitoring

### Check Bot Post Count
To see how many posts the bot has made:

```sql
SELECT COUNT(*) as total_posts,
       COUNT(CASE WHEN is_deleted = false THEN 1 END) as visible_posts
FROM forum_posts
WHERE user_id = 'your-bot-user-uuid';
```

### View Recent Bot Posts
```sql
SELECT id, thread_id, content, created_at, is_deleted
FROM forum_posts
WHERE user_id = 'your-bot-user-uuid'
ORDER BY created_at DESC
LIMIT 20;
```

---

## Related Files

| File | Purpose |
|------|---------|
| `services/forumAIService.ts` | AI response generation + decision logic |
| `components/forum/ThreadView.tsx` | UI trigger for AI responses |
| `services/forumService.ts` | Thread/post CRUD operations |
| `components/forum/PostCard.tsx` | Bot badge styling |
| `scripts/cleanup-forum-ai-posts.ts` | Cleanup script |
| `.env.example` | Environment variable template |

---

## Last Updated

- **Date**: 2026-01-17
- **Commit**: `91b1b50` (Disable AI auto-posting on thread creation)
- **Status**: Production-ready
