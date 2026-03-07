/**
 * PostCard - Individual Forum Post Display
 * Shows post content, author, timestamp, with edit/delete for own posts
 * Marks AI-generated posts with a badge
 */

import React, { useState } from 'react';
import { ForumPost } from '../../types';
import { Clock, Edit2, Trash2, Save, X, Bot, Star, Crown } from 'lucide-react';
import { forumAIService } from '../../services/forumAIService';
import { formatTimeAgo } from '../../utils/formatters';

interface PostCardProps {
  post: ForumPost;
  currentUserId: string | null;
  onEdit: (postId: string, newContent: string) => Promise<void>;
  onDelete: (postId: string) => Promise<void>;
}

export default function PostCard({ post, currentUserId, onEdit, onDelete }: PostCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwnPost = currentUserId === post.user_id;
  const isAIPost = forumAIService.isAIPost(post.user_id);

  const handleSave = async () => {
    if (!editContent.trim() || saving) return;
    setSaving(true);
    await onEdit(post.id, editContent.trim());
    setIsEditing(false);
    setSaving(false);
  };

  const handleCancel = () => {
    setEditContent(post.content);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (deleting) return;
    if (!confirm('Are you sure you want to delete this post?')) return;
    setDeleting(true);
    await onDelete(post.id);
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (post.author?.display_name) {
      return post.author.display_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    if (post.author?.email) {
      return post.author.email.slice(0, 2).toUpperCase();
    }
    return 'AN';
  };

  const getUserName = () => {
    return post.author?.display_name || post.author?.email?.split('@')[0] || 'Anonymous';
  };

  return (
    <div className="p-5 rounded-xl bg-stone-900/50 border border-stone-800 hover:border-stone-700 transition-colors">
      {/* Post Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium ${
            isAIPost
              ? 'bg-gradient-to-br from-amber-600 to-amber-800'
              : 'bg-gradient-to-br from-cyan-600 to-cyan-800'
          }`}>
            {isAIPost ? <Bot size={20} /> : getUserInitials()}
          </div>

          {/* Author Info */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className={`text-sm font-medium ${isAIPost ? 'text-amber-300' : 'text-stone-200'}`}>
                {getUserName()}
              </span>
              {isAIPost && (
                <span className="px-2 py-0.5 rounded-full bg-amber-900/40 border border-amber-700/50 text-xs font-medium text-amber-300 flex items-center gap-1">
                  <Bot size={10} />
                  AI Coach
                </span>
              )}
              {!isAIPost && post.author?.subscription_tier === 'pro' && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-900/30 border border-amber-700/40 text-xs font-medium text-amber-400 flex items-center gap-1">
                  <Star size={9} />
                  Pro
                </span>
              )}
              {!isAIPost && post.author?.subscription_tier === 'founding' && (
                <span className="px-1.5 py-0.5 rounded-full bg-purple-900/30 border border-purple-600/40 text-xs font-medium text-purple-300 flex items-center gap-1">
                  <Crown size={9} />
                  Founding
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <Clock size={12} />
              <span>{formatTimeAgo(post.created_at)}</span>
              {post.is_edited && <span className="text-stone-600">(edited)</span>}
            </div>
          </div>
        </div>

        {/* Actions (for own posts) */}
        {isOwnPost && !isEditing && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 rounded-lg text-stone-400 hover:text-purple-400 hover:bg-stone-800 transition-colors"
              title="Edit post"
            >
              <Edit2 size={16} />
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="p-2 rounded-lg text-stone-400 hover:text-rose-400 hover:bg-stone-800 transition-colors disabled:opacity-50"
              title="Delete post"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Post Content */}
      {isEditing ? (
        <div className="space-y-3">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={4}
            maxLength={10000}
            className="
              w-full px-4 py-3 rounded-lg
              bg-stone-950/50 border border-stone-700
              text-stone-200 placeholder-stone-600
              focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-purple-500/50
              transition-all duration-200
              text-base
            "
          />
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={!editContent.trim() || saving}
              className="
                px-4 py-2 rounded-lg text-sm font-medium
                bg-purple-600 text-white
                hover:bg-purple-500
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-colors
                flex items-center gap-2
              "
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </button>
            <button
              onClick={handleCancel}
              className="
                px-4 py-2 rounded-lg text-sm font-medium
                bg-stone-800 text-stone-300
                hover:bg-stone-700
                transition-colors
                flex items-center gap-2
              "
            >
              <X size={14} />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="text-stone-300 leading-relaxed whitespace-pre-wrap">{post.content}</div>
      )}
    </div>
  );
}
