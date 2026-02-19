/**
 * ForumTab - Community Discussion Forum
 * Premium "Alchemical Void" aesthetic matching the design system
 * Categories: Practice Sharing, Insights, Questions, Community
 */

import React, { useEffect, useState } from 'react';
import { ActiveTab, ForumThread, ForumCategory } from '../../types';
import { getThreads, getForumStats } from '../../services/forumService';
import { forumAIService } from '../../services/forumAIService';
import { useAuth } from '../../contexts/AuthContext';
import {
  NetworkNodesIcon,
  SeedOfLifeIcon,
  EndlessKnotIcon,
  FlowerOfLifeIcon,
  HexagramIcon,
} from '../shared/SacredNavIcons';
import { MessageCircle, TrendingUp, Plus, Eye, Clock } from 'lucide-react';
import ForumThreadWizard from '../wizards/ForumThreadWizard';
import ThreadView from '../forum/ThreadView';

interface ForumTabProps {
  setActiveTab: (tab: ActiveTab) => void;
}

const categoryConfig: Record<
  ForumCategory,
  {
    icon: React.ReactNode;
    label: string;
    description: string;
    colorClass: string;
    glowColor: string;
    borderHover: string;
  }
> = {
  'practice-sharing': {
    icon: <SeedOfLifeIcon size={16} />,
    label: 'Practice Sharing',
    description: 'Share your practice experiences and learn from others',
    colorClass: 'text-emerald-400',
    glowColor: 'shadow-emerald-500/20',
    borderHover: 'hover:border-emerald-500/40',
  },
  insights: {
    icon: <NetworkNodesIcon size={16} />,
    label: 'Insights',
    description: 'Deep reflections and breakthrough moments',
    colorClass: 'text-cyan-400',
    glowColor: 'shadow-cyan-500/20',
    borderHover: 'hover:border-cyan-500/40',
  },
  questions: {
    icon: <EndlessKnotIcon size={16} />,
    label: 'Questions',
    description: 'Ask questions and get guidance from the community',
    colorClass: 'text-amber-400',
    glowColor: 'shadow-amber-500/20',
    borderHover: 'hover:border-amber-500/40',
  },
  community: {
    icon: <FlowerOfLifeIcon size={16} />,
    label: 'Community',
    description: 'Connect, collaborate, and build relationships',
    colorClass: 'text-rose-400',
    glowColor: 'shadow-rose-500/20',
    borderHover: 'hover:border-rose-500/40',
  },
};

export default function ForumTab({ setActiveTab }: ForumTabProps) {
  const { isAuthenticated } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<ForumCategory | 'all'>('all');
  const [threads, setThreads] = useState<ForumThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{
    totalThreads: number;
    totalPosts: number;
    categories: Record<string, number>;
  } | null>(null);
  const [showCreateWizard, setShowCreateWizard] = useState(false);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  // Load threads
  useEffect(() => {
    const loadThreads = async () => {
      setLoading(true);
      const result = await getThreads(
        selectedCategory === 'all' ? undefined : selectedCategory,
        { limit: 20, offset: 0 }
      );
      if (result) {
        setThreads(result.threads);
      }
      setLoading(false);
    };
    loadThreads();
  }, [selectedCategory]);

  // Load stats
  useEffect(() => {
    const loadStats = async () => {
      const statsData = await getForumStats();
      if (statsData) {
        setStats(statsData);
      }
    };
    loadStats();
  }, []);

  // Bot proactive scan: on tab load, have the bot comment on up to 2 unresponded threads
  useEffect(() => {
    const runBotScan = async () => {
      // Bot requires auth (needs valid session to call /api/forum-bot-post)
      if (!isAuthenticated) return;
      // Only scan occasionally (20% chance per load) to avoid over-posting
      if (Math.random() > 0.2) return;

      const limitReached = await forumAIService.isDailyLimitReached();
      if (limitReached) return;

      const result = await getThreads(undefined, { limit: 20, offset: 0 });
      if (!result) return;

      // Find threads in auto-respond categories with no bot reply yet
      const candidates = result.threads.filter(
        (t) =>
          ['questions', 'insights'].includes(t.category) &&
          t.reply_count < 5
      );

      // Shuffle and pick up to 2
      const shuffled = candidates.sort(() => Math.random() - 0.5).slice(0, 2);
      for (const thread of shuffled) {
        const limitNow = await forumAIService.isDailyLimitReached();
        if (limitNow) break;
        await forumAIService.autoRespondToThread(thread.id);
      }
    };

    // Run after a short delay so it doesn't block initial render
    const timer = setTimeout(runBotScan, 3000);
    return () => clearTimeout(timer);
  }, []);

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

  return (
    <div className="bg-black min-h-screen">
      {/* Ambient gradient overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-cyan-900/5 via-black/0 to-black/0 pointer-events-none" />

      {/* Forum Banner Video */}
      <div className="flex justify-center items-center w-full py-4 sm:py-6 relative">
        <video
          src="https://files.catbox.moe/ov3w6s.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="h-auto relative max-w-2xl"
          style={{
            backfaceVisibility: 'hidden',
            display: 'block',
          }}
        />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 py-8 lg:py-12 pb-64">
        {/* Header */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-lg shadow-cyan-500/50" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-[0.2em]">
              Community Forum
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-serif font-light text-transparent bg-clip-text bg-gradient-to-br from-stone-100 via-stone-300 to-stone-400 mb-4">
            Integral Practice Circle
          </h1>

          <p className="text-stone-500 text-lg max-w-3xl leading-relaxed mb-6">
            Connect with fellow practitioners, share insights from your practice, ask questions,
            and learn from the collective wisdom of the community.
          </p>

          {/* Stats Bar */}
          {stats && (
            <div className="flex items-center gap-6 text-sm text-stone-500">
              <div className="flex items-center gap-2">
                <MessageCircle size={16} className="text-cyan-500" />
                <span>
                  {stats.totalThreads} {stats.totalThreads === 1 ? 'thread' : 'threads'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-emerald-500" />
                <span>
                  {stats.totalPosts} {stats.totalPosts === 1 ? 'reply' : 'replies'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-3">
            {/* All Category */}
            <button
              onClick={() => setSelectedCategory('all')}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium
                transition-all duration-300
                ${
                  selectedCategory === 'all'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/20'
                    : 'bg-stone-900/50 text-stone-400 border border-stone-800 hover:bg-stone-900 hover:border-stone-700'
                }
              `}
            >
              <div className="flex items-center gap-2">
                <HexagramIcon size={14} />
                <span>All Discussions</span>
                {stats && <span className="text-xs opacity-70">({stats.totalThreads})</span>}
              </div>
            </button>

            {/* Category Buttons */}
            {(Object.keys(categoryConfig) as ForumCategory[]).map((category) => {
              const config = categoryConfig[category];
              const count = stats?.categories[category] || 0;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium
                    transition-all duration-300
                    ${
                      selectedCategory === category
                        ? `bg-${config.colorClass.split('-')[1]}-500/20 ${config.colorClass} border ${config.borderHover.replace('hover:', '')} ${config.glowColor} shadow-lg`
                        : 'bg-stone-900/50 text-stone-400 border border-stone-800 hover:bg-stone-900 hover:border-stone-700'
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    {config.icon}
                    <span>{config.label}</span>
                    <span className="text-xs opacity-70">({count})</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* New Thread Button */}
        {isAuthenticated && (
          <div className="mb-8">
            <button
              onClick={() => setShowCreateWizard(true)}
              className="
                group relative px-6 py-3 rounded-lg text-sm font-medium
                bg-gradient-to-br from-cyan-600 to-cyan-700
                text-white border border-cyan-500/40
                hover:from-cyan-500 hover:to-cyan-600
                hover:shadow-lg hover:shadow-cyan-500/30
                transition-all duration-300
                active:scale-[0.98]
              "
            >
              <div className="flex items-center gap-2">
                <Plus size={18} />
                <span>Start New Discussion</span>
              </div>
            </button>
          </div>
        )}

        {/* Auth Prompt for Non-Authenticated Users */}
        {!isAuthenticated && (
          <div className="mb-8 p-6 rounded-xl bg-stone-900/50 border border-stone-800">
            <p className="text-stone-400 text-sm">
              <span className="text-cyan-400 font-medium">Sign in</span> to start discussions and
              contribute to the community.
            </p>
          </div>
        )}

        {/* Thread List */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-12 text-stone-500">Loading discussions...</div>
          ) : threads.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-stone-500 mb-2">No discussions yet in this category.</p>
              <p className="text-stone-600 text-sm">Be the first to start a conversation!</p>
            </div>
          ) : (
            threads.map((thread) => {
              const categoryInfo = categoryConfig[thread.category];
              return (
                <button
                  key={thread.id}
                  onClick={() => setSelectedThreadId(thread.id)}
                  className="
                    group relative w-full p-5 rounded-xl text-left
                    bg-stone-900/50 border border-stone-800/80
                    transition-all duration-300 ease-out
                    hover:bg-stone-900/80 hover:border-stone-700
                    hover:shadow-lg hover:shadow-stone-900/50
                    active:scale-[0.99]
                  "
                >
                  <div className="flex items-start gap-4">
                    {/* Category Icon */}
                    <div
                      className={`
                        flex-shrink-0 w-10 h-10 rounded-lg
                        bg-stone-950/80 border border-stone-800
                        flex items-center justify-center
                        group-hover:border-stone-700
                        transition-all duration-300
                        ${categoryInfo.glowColor}
                      `}
                    >
                      <span className={categoryInfo.colorClass}>{categoryInfo.icon}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Thread Title */}
                      <h3 className="text-base font-medium text-stone-200 group-hover:text-stone-50 transition-colors duration-200 mb-1">
                        {thread.is_pinned && (
                          <span className="text-cyan-500 mr-2" title="Pinned">
                            📌
                          </span>
                        )}
                        {thread.title}
                      </h3>

                      {/* Thread Description */}
                      {thread.description && (
                        <p className="text-sm text-stone-500 group-hover:text-stone-400 transition-colors duration-200 line-clamp-2 mb-3">
                          {thread.description}
                        </p>
                      )}

                      {/* Metadata */}
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-4 text-xs text-stone-600">
                          <span className={`font-medium ${categoryInfo.colorClass}`}>
                            {categoryInfo.label}
                          </span>
                          <div className="flex items-center gap-1">
                            <MessageCircle size={12} />
                            <span>{thread.reply_count}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye size={12} />
                            <span>{thread.view_count}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock size={12} />
                            <span>{formatTimeAgo(thread.created_at)}</span>
                          </div>
                        </div>
                        {/* Author Name */}
                        <div className="text-xs text-stone-500">
                          by <span className="text-stone-400 font-medium">
                            {thread.author?.display_name || thread.author?.email?.split('@')[0] || 'Unknown'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hover glow effect */}
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-300 bg-gradient-to-br from-transparent via-transparent to-stone-800/20" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer ornament */}
        <div className="mt-16 flex items-center justify-center gap-4">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-stone-800" />
          <div className="flex items-center gap-2 text-stone-700">
            <NetworkNodesIcon size={12} />
            <span className="text-[10px] uppercase tracking-[0.2em]">Practice Together</span>
            <span className="text-stone-800">·</span>
            <span className="text-[10px] uppercase tracking-[0.2em]">Grow Together</span>
            <FlowerOfLifeIcon size={12} />
          </div>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-stone-800" />
        </div>
      </div>

      {/* Create Thread Wizard */}
      {showCreateWizard && (
        <ForumThreadWizard
          onClose={() => setShowCreateWizard(false)}
          onSuccess={(threadId) => {
            setShowCreateWizard(false);
            setSelectedThreadId(threadId);
            // Reload threads to show new thread
            const loadThreads = async () => {
              const result = await getThreads(
                selectedCategory === 'all' ? undefined : selectedCategory,
                { limit: 20, offset: 0 }
              );
              if (result) {
                setThreads(result.threads);
              }
            };
            loadThreads();
          }}
        />
      )}

      {/* Thread View */}
      {selectedThreadId && (
        <ThreadView
          threadId={selectedThreadId}
          onClose={() => setSelectedThreadId(null)}
        />
      )}
    </div>
  );
}
