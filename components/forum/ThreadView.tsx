/**
 * ThreadView - Single Forum Thread Display
 * Shows thread details + all replies with reply input
 */

import React, { useEffect, useRef, useState } from 'react';
import { ForumThreadWithPosts, ForumPost } from '../../types';
import { getThread, createPost, updatePost, deletePost } from '../../services/forumService';
import { getCurrentUser } from '../../services/supabaseClient';
import { forumAIService } from '../../services/forumAIService';
import { MessageCircle, Eye, Clock, Edit2, Trash2, X } from 'lucide-react';
import PostCard from './PostCard';

interface ThreadViewProps {
  threadId: string;
  onClose: () => void;
}

export default function ThreadView({ threadId, onClose }: ThreadViewProps) {
  const [thread, setThread] = useState<ForumThreadWithPosts | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [posting, setPosting] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const isMounted = useRef(true);

  // Track component mount/unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Get current user
  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await getCurrentUser();
        if (isMounted.current) {
          setCurrentUserId(user?.id || null);
        }
      } catch (err) {
        console.warn('[ThreadView] Could not get current user:', err);
        if (isMounted.current) {
          setCurrentUserId(null);
        }
      }
    };
    loadUser();
  }, []);

  // Load thread
  useEffect(() => {
    const loadThread = async () => {
      setLoading(true);
      const data = await getThread(threadId, 100);
      if (data) {
        setThread(data);
      }
      setLoading(false);
    };
    loadThread();
  }, [threadId]);

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || posting) return;

    setPosting(true);
    const newPost = await createPost({
      thread_id: threadId,
      content: replyContent.trim(),
    });

    if (newPost && thread) {
      setThread({
        ...thread,
        posts: [...(thread.posts || []), newPost],
      });
      setReplyContent('');

      // Trigger AI response (async, don't wait)
      setTimeout(async () => {
        const responded = await forumAIService.autoRespondToThread(threadId);
        if (responded && isMounted.current) {
          // Refresh thread to show AI response
          const updated = await getThread(threadId, 100);
          if (updated) {
            setThread(updated);
          }
        }
      }, 1000); // Wait 1s before AI responds
    }
    setPosting(false);
  };

  const handleEditPost = async (postId: string, newContent: string) => {
    const updated = await updatePost(postId, newContent);
    if (updated && thread) {
      setThread({
        ...thread,
        posts: thread.posts?.map((p) => (p.id === postId ? updated : p)),
      });
    }
  };

  const handleDeletePost = async (postId: string) => {
    const success = await deletePost(postId);
    if (success && thread) {
      setThread({
        ...thread,
        posts: thread.posts?.filter((p) => p.id !== postId),
        reply_count: Math.max(0, thread.reply_count - 1),
      });
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/95">
        <div className="text-stone-400">Loading thread...</div>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/95">
        <div className="text-center">
          <p className="text-stone-400 mb-4">Thread not found</p>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-stone-800 text-stone-300 hover:bg-stone-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950">
      <div className="max-w-4xl mx-auto px-4 py-8 pb-32">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="mb-6 flex items-center gap-2 text-stone-400 hover:text-stone-200 transition-colors"
        >
          <X size={20} />
          <span>Back to Forum</span>
        </button>

        {/* Thread Header */}
        <div className="mb-8 p-6 rounded-xl bg-stone-900/50 border border-stone-800">
          {/* Category Badge */}
          <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30">
            <span className="text-xs font-medium text-cyan-400 uppercase tracking-wide">
              {thread.category.replace('-', ' ')}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-3xl font-serif font-light text-stone-100 mb-3">
            {thread.is_pinned && (
              <span className="text-cyan-500 mr-2" title="Pinned">
                📌
              </span>
            )}
            {thread.title}
          </h1>

          {/* Description */}
          {thread.description && (
            <p className="text-stone-400 text-lg leading-relaxed mb-4">{thread.description}</p>
          )}

          {/* Metadata */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-4 text-sm text-stone-500">
              <div className="flex items-center gap-1">
                <MessageCircle size={14} />
                <span>{thread.reply_count} replies</span>
              </div>
              <div className="flex items-center gap-1">
                <Eye size={14} />
                <span>{thread.view_count} views</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock size={14} />
                <span>{formatTimeAgo(thread.created_at)}</span>
              </div>
            </div>
            {/* Author Info */}
            <div className="text-xs text-stone-600">
              Started by <span className="text-stone-400 font-medium">
                {thread.author?.display_name || thread.author?.email?.split('@')[0] || 'Unknown'}
              </span>
            </div>
          </div>
        </div>

        {/* Replies */}
        <div className="mb-8 space-y-4">
          <h2 className="text-xl font-medium text-stone-200 mb-4">
            {thread.reply_count === 0
              ? 'No replies yet'
              : `${thread.reply_count} ${thread.reply_count === 1 ? 'Reply' : 'Replies'}`}
          </h2>

          {thread.posts && thread.posts.length > 0 ? (
            thread.posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={currentUserId}
                onEdit={handleEditPost}
                onDelete={handleDeletePost}
              />
            ))
          ) : (
            <div className="text-center py-8 text-stone-500">
              <p>Be the first to reply to this discussion.</p>
            </div>
          )}
        </div>

        {/* Reply Form */}
        {currentUserId ? (
          <div className="sticky bottom-0 bg-stone-950 pt-4 pb-8">
            <form onSubmit={handleSubmitReply} className="space-y-4">
              <div>
                <label htmlFor="reply" className="block text-sm font-medium text-stone-300 mb-2">
                  Add Your Reply
                </label>
                <textarea
                  id="reply"
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Share your thoughts..."
                  rows={4}
                  className="
                    w-full px-4 py-3 rounded-lg
                    bg-stone-900/50 border border-stone-800
                    text-stone-200 placeholder-stone-600
                    focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50
                    transition-all duration-200
                    text-base
                  "
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!replyContent.trim() || posting}
                  className="
                    px-6 py-3 rounded-lg text-sm font-medium
                    bg-gradient-to-br from-cyan-600 to-cyan-700
                    text-white border border-cyan-500/40
                    hover:from-cyan-500 hover:to-cyan-600
                    hover:shadow-lg hover:shadow-cyan-500/30
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transition-all duration-300
                    active:scale-[0.98]
                  "
                >
                  {posting ? 'Posting...' : 'Post Reply'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-stone-900/50 border border-stone-800 text-center">
            <p className="text-stone-400">
              <span className="text-cyan-400 font-medium">Sign in</span> to reply to this
              discussion.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
