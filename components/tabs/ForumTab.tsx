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
    colorClass: 'text-teal-400',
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

  // Bot proactive scan: ensure daily minimum comments and create topics up to daily max
  useEffect(() => {
    const runBotScan = async () => {
      // Bot requires auth (needs valid session to call /api/forum-bot-post)
      if (!isAuthenticated) return;

      const result = await getThreads(undefined, { limit: 50, offset: 0 });
      if (!result) return;

      await forumAIService.proactiveScan(result.threads);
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
    <div className="bg-black min-h-[100dvh]">
      {/* Ambient gradient overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-cyan-900/5 via-black/0 to-black/0 pointer-events-none" />

      {/* Forum Banner — Constellation */}
      <div className="flex justify-center items-center w-full py-2 sm:py-4">
        <svg
          width="560" height="100" viewBox="0 0 560 100"
          className="max-w-full"
          aria-hidden="true"
        >
          <defs>
            <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="glow-sm" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <style>{`
              @keyframes fd { 0%,100%{stroke-opacity:.12} 50%{stroke-opacity:.38} }
              @keyframes dp0 { 0%,100%{transform:translate(0,0)}  40%{transform:translate(2px,-3px)} 70%{transform:translate(-2px,2px)} }
              @keyframes dp1 { 0%,100%{transform:translate(0,0)}  30%{transform:translate(-3px,-2px)} 65%{transform:translate(3px,3px)} }
              @keyframes dp2 { 0%,100%{transform:translate(0,0)}  50%{transform:translate(2px,3px)} 80%{transform:translate(-1px,-3px)} }
              @keyframes dp3 { 0%,100%{transform:translate(0,0)}  35%{transform:translate(-2px,2px)} 70%{transform:translate(3px,-2px)} }
              @keyframes dp4 { 0%,100%{transform:translate(0,0)}  45%{transform:translate(3px,1px)} 75%{transform:translate(-2px,-3px)} }
              @keyframes pk  { 0%,100%{opacity:.75} 50%{opacity:1} }
              .n0{animation:dp0 11s ease-in-out infinite,pk 3.2s ease-in-out infinite}
              .n1{animation:dp1 13s ease-in-out infinite,pk 4.1s ease-in-out infinite -.9s}
              .n2{animation:dp2 9s  ease-in-out infinite,pk 2.8s ease-in-out infinite -1.4s}
              .n3{animation:dp3 14s ease-in-out infinite,pk 3.6s ease-in-out infinite -.4s}
              .n4{animation:dp4 10s ease-in-out infinite,pk 4.4s ease-in-out infinite -2.1s}
              .n5{animation:dp0 12s ease-in-out infinite -3s,pk 3s ease-in-out infinite -1s}
              .n6{animation:dp1 8s  ease-in-out infinite -1s,pk 4.8s ease-in-out infinite -.6s}
              .n7{animation:dp2 15s ease-in-out infinite -2s,pk 2.6s ease-in-out infinite -1.8s}
              .n8{animation:dp3 11s ease-in-out infinite -4s,pk 3.9s ease-in-out infinite -.2s}
              .n9{animation:dp4 13s ease-in-out infinite -1s,pk 3.3s ease-in-out infinite -2.5s}
              .na{animation:dp0 9s  ease-in-out infinite -2s,pk 4.2s ease-in-out infinite -1.2s}
              .nb{animation:dp1 12s ease-in-out infinite -5s,pk 2.9s ease-in-out infinite -.7s}
              .nc{animation:dp2 10s ease-in-out infinite -3s,pk 3.7s ease-in-out infinite -1.6s}
              .nd{animation:dp3 14s ease-in-out infinite -1s,pk 4.5s ease-in-out infinite -.3s}
              .cl{animation:fd 5s ease-in-out infinite}
              .cl:nth-child(2n){animation-duration:4.2s;animation-delay:-.8s}
              .cl:nth-child(3n){animation-duration:6.5s;animation-delay:-2s}
              .cl:nth-child(5n){animation-duration:3.8s;animation-delay:-1.3s}
            `}</style>
          </defs>

          {/* Edges */}
          <g stroke="#5eead4" strokeWidth="0.7">
            {/* left cluster */}
            <line className="cl" x1="42" y1="28" x2="90" y2="52"/>
            <line className="cl" x1="42" y1="28" x2="78" y2="14"/>
            <line className="cl" x1="78" y1="14" x2="130" y2="30"/>
            <line className="cl" x1="90" y1="52" x2="130" y2="30"/>
            <line className="cl" x1="90" y1="52" x2="118" y2="75"/>
            <line className="cl" x1="118" y1="75" x2="160" y2="62"/>
            {/* mid-left */}
            <line className="cl" x1="130" y1="30" x2="175" y2="18"/>
            <line className="cl" x1="160" y1="62" x2="175" y2="18"/>
            <line className="cl" x1="160" y1="62" x2="200" y2="82"/>
            <line className="cl" x1="175" y1="18" x2="225" y2="38"/>
            <line className="cl" x1="200" y1="82" x2="225" y2="38"/>
            {/* centre */}
            <line className="cl" x1="225" y1="38" x2="280" y2="50"/>
            <line className="cl" x1="200" y1="82" x2="280" y2="50"/>
            <line className="cl" x1="280" y1="50" x2="250" y2="18"/>
            <line className="cl" x1="250" y1="18" x2="225" y2="38"/>
            {/* mid-right */}
            <line className="cl" x1="280" y1="50" x2="330" y2="28"/>
            <line className="cl" x1="280" y1="50" x2="320" y2="78"/>
            <line className="cl" x1="330" y1="28" x2="375" y2="45"/>
            <line className="cl" x1="320" y1="78" x2="375" y2="45"/>
            <line className="cl" x1="375" y1="45" x2="355" y2="15"/>
            <line className="cl" x1="355" y1="15" x2="330" y2="28"/>
            {/* right cluster */}
            <line className="cl" x1="375" y1="45" x2="420" y2="22"/>
            <line className="cl" x1="375" y1="45" x2="410" y2="72"/>
            <line className="cl" x1="420" y1="22" x2="460" y2="40"/>
            <line className="cl" x1="410" y1="72" x2="460" y2="40"/>
            <line className="cl" x1="460" y1="40" x2="500" y2="22"/>
            <line className="cl" x1="460" y1="40" x2="490" y2="70"/>
            <line className="cl" x1="500" y1="22" x2="520" y2="55"/>
            <line className="cl" x1="490" y1="70" x2="520" y2="55"/>
          </g>

          {/* Secondary nodes — dim */}
          <g fill="#94a3b8" opacity="0.6" filter="url(#glow-sm)">
            <circle className="n0" cx="78"  cy="14"  r="1.8"/>
            <circle className="n1" cx="118" cy="75"  r="1.8"/>
            <circle className="n2" cx="200" cy="82"  r="1.8"/>
            <circle className="n3" cx="250" cy="18"  r="1.8"/>
            <circle className="n4" cx="320" cy="78"  r="1.8"/>
            <circle className="n5" cx="355" cy="15"  r="1.8"/>
            <circle className="n6" cx="410" cy="72"  r="1.8"/>
            <circle className="n7" cx="490" cy="70"  r="1.8"/>
            <circle className="n8" cx="520" cy="55"  r="1.8"/>
          </g>

          {/* Primary nodes — teal */}
          <g fill="#2dd4bf" filter="url(#glow-sm)">
            <circle className="n9" cx="42"  cy="28"  r="2.4"/>
            <circle className="na" cx="90"  cy="52"  r="2.4"/>
            <circle className="nb" cx="160" cy="62"  r="2.4"/>
            <circle className="nc" cx="175" cy="18"  r="2.4"/>
            <circle className="nd" cx="225" cy="38"  r="2.4"/>
            <circle className="n0" cx="330" cy="28"  r="2.4"/>
            <circle className="n1" cx="375" cy="45"  r="2.4"/>
            <circle className="n2" cx="420" cy="22"  r="2.4"/>
            <circle className="n3" cx="460" cy="40"  r="2.4"/>
            <circle className="n4" cx="500" cy="22"  r="2.4"/>
          </g>

          {/* Hub nodes — bright teal, glowing */}
          <g fill="#5eead4" filter="url(#glow)">
            <circle className="n5" cx="130" cy="30"  r="3.8"/>
            <circle className="n6" cx="280" cy="50"  r="4.5"/>
          </g>
        </svg>
      </div>

      <div className="relative max-w-6xl mx-auto px-4 py-8 lg:py-12 pb-64">
        {/* Header */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-teal-500 shadow-lg shadow-cyan-500/50" />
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
                <MessageCircle size={16} className="text-teal-500" />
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
                ${selectedCategory === 'all'
                  ? 'bg-teal-500/20 text-teal-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/20'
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
                    ${selectedCategory === category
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
              <span className="text-teal-400 font-medium">Sign in</span> to start discussions and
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
                          <span className="text-teal-500 mr-2" title="Pinned">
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
