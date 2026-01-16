-- Forum System Schema Migration
-- Run this in Supabase SQL Editor to create forum tables with RLS

-- ============================================================================
-- 1. FORUM THREADS TABLE (Discussion topics)
-- ============================================================================
create table if not exists forum_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null check (category in ('practice-sharing', 'insights', 'questions', 'community')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  view_count int default 0,
  reply_count int default 0,
  is_archived boolean default false,
  is_pinned boolean default false
);

-- ============================================================================
-- 2. FORUM POSTS TABLE (Replies within threads)
-- ============================================================================
create table if not exists forum_posts (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references forum_threads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  is_edited boolean default false,
  likes_count int default 0,
  is_deleted boolean default false -- Soft delete for editing history
);

-- ============================================================================
-- 3. ROW-LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on both tables
alter table forum_threads enable row level security;
alter table forum_posts enable row level security;

-- FORUM THREADS POLICIES

-- Policy: Anyone can view all threads (public forum)
create policy "forum_threads_select_public"
  on forum_threads for select
  using (true);

-- Policy: Authenticated users can create threads
create policy "forum_threads_insert_auth"
  on forum_threads for insert
  with check (
    auth.role() = 'authenticated'
    and auth.uid() = user_id
  );

-- Policy: Users can update only their own threads
create policy "forum_threads_update_own"
  on forum_threads for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Policy: Users can delete only their own threads
create policy "forum_threads_delete_own"
  on forum_threads for delete
  using (auth.uid() = user_id);

-- FORUM POSTS POLICIES

-- Policy: Anyone can view all posts (public forum)
create policy "forum_posts_select_public"
  on forum_posts for select
  using (true);

-- Policy: Authenticated users can create posts
create policy "forum_posts_insert_auth"
  on forum_posts for insert
  with check (
    auth.role() = 'authenticated'
    and auth.uid() = user_id
  );

-- Policy: Users can update only their own posts
create policy "forum_posts_update_own"
  on forum_posts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Policy: Users can delete only their own posts
create policy "forum_posts_delete_own"
  on forum_posts for delete
  using (auth.uid() = user_id);

-- ============================================================================
-- 4. INDEXES FOR PERFORMANCE
-- ============================================================================

-- Thread indexes
create index idx_forum_threads_user_id on forum_threads(user_id);
create index idx_forum_threads_category on forum_threads(category);
create index idx_forum_threads_created_at on forum_threads(created_at desc);
create index idx_forum_threads_is_archived on forum_threads(is_archived) where not is_archived;

-- Post indexes
create index idx_forum_posts_thread_id on forum_posts(thread_id);
create index idx_forum_posts_user_id on forum_posts(user_id);
create index idx_forum_posts_created_at on forum_posts(created_at);
create index idx_forum_posts_thread_created on forum_posts(thread_id, created_at);

-- ============================================================================
-- 5. FUNCTIONS FOR AUTO-UPDATE (optional but recommended)
-- ============================================================================

-- Function: Update thread updated_at timestamp
create or replace function update_forum_threads_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Function: Update post updated_at timestamp
create or replace function update_forum_posts_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Function: Increment thread reply_count when post added
create or replace function increment_thread_reply_count()
returns trigger as $$
begin
  if not new.is_deleted then
    update forum_threads
    set reply_count = reply_count + 1
    where id = new.thread_id;
  end if;
  return new;
end;
$$ language plpgsql;

-- Function: Decrement thread reply_count when post deleted
create or replace function decrement_thread_reply_count()
returns trigger as $$
begin
  if old.is_deleted is distinct from new.is_deleted and new.is_deleted then
    update forum_threads
    set reply_count = reply_count - 1
    where id = new.thread_id;
  end if;
  return new;
end;
$$ language plpgsql;

-- ============================================================================
-- 6. TRIGGERS
-- ============================================================================

-- Trigger: Auto-update forum_threads.updated_at
create trigger trg_forum_threads_updated_at
  before update on forum_threads
  for each row
  execute function update_forum_threads_updated_at();

-- Trigger: Auto-update forum_posts.updated_at
create trigger trg_forum_posts_updated_at
  before update on forum_posts
  for each row
  execute function update_forum_posts_updated_at();

-- Trigger: Increment reply_count on new post
create trigger trg_forum_posts_increment_reply
  after insert on forum_posts
  for each row
  execute function increment_thread_reply_count();

-- Trigger: Decrement reply_count on post deletion
create trigger trg_forum_posts_decrement_reply
  after update on forum_posts
  for each row
  when (old.is_deleted is distinct from new.is_deleted)
  execute function decrement_thread_reply_count();

-- ============================================================================
-- MIGRATION COMPLETE
-- ============================================================================
-- To verify, run in Supabase SQL Editor:
-- select table_name from information_schema.tables
-- where table_schema = 'public' and table_name like 'forum_%';
