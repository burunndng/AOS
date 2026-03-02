/**
 * ProfileTab - Full profile + account page
 *
 * Features:
 * - Avatar + identity (name, email, member since)
 * - Plan badge (Free / Pro / Founding) + upgrade CTA
 * - Usage stats (sessions, insights)
 * - Bio editing
 * - Password change
 * - Danger zone (delete account)
 * - Sign out
 */

import React, { useState, useEffect } from 'react';
import {
  User, Lock, LogOut, Loader2, Edit3, Check, X,
  Shield, Calendar, Zap, Star, Crown, ArrowUpRight, Trash2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { supabase } from '../../services/supabaseClient';
import { useSubscription } from '../../hooks/useSubscription';
import type { SubscriptionTierName } from '../../hooks/useSubscription';

// ─── Tier badge ──────────────────────────────────────────────────────────────

const TIER_CONFIG: Record<SubscriptionTierName, { label: string; className: string; icon: React.ReactNode }> = {
  free: {
    label: 'Free',
    className: 'bg-stone-800 border-stone-700 text-stone-400',
    icon: <User size={11} />,
  },
  pro: {
    label: 'Pro',
    className: 'bg-amber-900/40 border-amber-600/50 text-amber-300',
    icon: <Star size={11} />,
  },
  founding: {
    label: 'Founding Member',
    className: 'bg-purple-900/40 border-purple-500/50 text-purple-300',
    icon: <Crown size={11} />,
  },
};

function TierBadge({ tier }: { tier: SubscriptionTierName }) {
  const cfg = TIER_CONFIG[tier];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${cfg.className}`}>
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ProfileTab() {
  const { user, isAuthenticated, signOut } = useAuth();
  const { tier, isProOrAbove, sessionsRemaining } = useSubscription();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [editingBio, setEditingBio] = useState(false);

  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [sessionCount, setSessionCount] = useState<number | null>(null);
  const [insightCount, setInsightCount] = useState<number | null>(null);
  const [memberSince, setMemberSince] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [showDangerZone, setShowDangerZone] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      loadProfileData();
    }
  }, [user]);

  const loadProfileData = async () => {
    if (!user) return;
    try {
      const profile = await authService.getUserProfile();
      if (profile) {
        setBio((profile as any).bio || '');
        if (profile.created_at) {
          setMemberSince(
            new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
          );
        }
      }
      const { count: sessions } = await supabase
        .from('wizard_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);
      setSessionCount(sessions ?? 0);

      const { count: insights } = await supabase
        .from('integrated_insights')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);
      setInsightCount(insights ?? 0);
    } catch {
      // non-critical
    }
  };

  const getInitials = () => {
    const name = user?.displayName || user?.email || '';
    return name.split(/[\s@]/).slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || '?';
  };

  const handleSaveName = async () => {
    setError(null); setSuccess(null); setIsLoading(true);
    try {
      const result = await authService.updateProfile({ display_name: displayName || null });
      if (result.success) { setSuccess('Name updated'); setEditingName(false); setTimeout(() => setSuccess(null), 3000); }
      else setError(result.error || 'Failed to update name');
    } catch (err: any) { setError(err.message || 'Error'); }
    finally { setIsLoading(false); }
  };

  const handleSaveBio = async () => {
    setError(null); setIsLoading(true);
    try {
      const result = await authService.updateProfile({ bio } as any);
      if (result.success) { setSuccess('Bio updated'); setEditingBio(false); setTimeout(() => setSuccess(null), 3000); }
      else setError(result.error || 'Failed to update bio');
    } catch (err: any) { setError(err.message || 'Error'); }
    finally { setIsLoading(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null);
    if (newPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match'); return; }
    setIsLoading(true);
    try {
      const result = await authService.updatePassword(newPassword);
      if (result.success) {
        setSuccess('Password changed'); setNewPassword(''); setConfirmPassword('');
        setShowPasswordSection(false); setTimeout(() => setSuccess(null), 3000);
      } else setError(result.error || 'Failed to change password');
    } catch (err: any) { setError(err.message || 'Error'); }
    finally { setIsLoading(false); }
  };

  const handleSignOut = async () => {
    if (window.confirm('Sign out of your account?')) await signOut();
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'delete my account') {
      setError('Type exactly: delete my account');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      // Soft delete: sign out for now; hard delete requires server-side
      await signOut();
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-stone-800 border border-stone-700 flex items-center justify-center mx-auto mb-4">
          <User size={28} className="text-stone-400" />
        </div>
        <h2 className="text-xl font-display text-amber-400 mb-2">Profile</h2>
        <p className="text-stone-400 text-sm">Sign in to view and manage your profile.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6 px-4 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display text-amber-400">My Profile</h1>
        <p className="text-stone-400 text-sm mt-1">Manage your account and preferences</p>
      </div>

      {/* Feedback */}
      {success && (
        <div className="p-3 bg-emerald-900/20 border border-emerald-600/30 rounded-lg text-emerald-400 text-sm flex items-center gap-2">
          <Check size={14} /> {success}
        </div>
      )}
      {error && (
        <div className="p-3 bg-rose-900/20 border border-rose-600/30 rounded-lg text-rose-400 text-sm flex items-center gap-2">
          <X size={14} /> {error}
        </div>
      )}

      {/* Avatar + Identity */}
      <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="Avatar"
                className="w-20 h-20 rounded-full object-cover border-2 border-amber-500/30"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-700 to-amber-900 border-2 border-amber-500/30 flex items-center justify-center">
                <span className="text-2xl font-display text-amber-200">{getInitials()}</span>
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            {/* Display Name */}
            <div className="flex items-center gap-2 mb-1">
              {editingName ? (
                <div className="flex items-center gap-2 flex-1">
                  <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-stone-800 border border-stone-600 rounded-lg text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                    placeholder="Your name" autoFocus disabled={isLoading}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSaveName(); if (e.key === 'Escape') setEditingName(false); }} />
                  <button onClick={handleSaveName} disabled={isLoading}
                    className="p-1.5 bg-amber-600 hover:bg-amber-500 rounded-md transition-colors disabled:opacity-50">
                    {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} className="text-stone-950" />}
                  </button>
                  <button onClick={() => { setEditingName(false); setDisplayName(user.displayName || ''); }}
                    className="p-1.5 bg-stone-700 hover:bg-stone-600 rounded-md transition-colors">
                    <X size={14} className="text-stone-300" />
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-lg font-display text-stone-100 truncate">
                    {user.displayName || <span className="text-stone-500 italic">No display name set</span>}
                  </h2>
                  <button onClick={() => setEditingName(true)}
                    className="p-1 text-stone-500 hover:text-amber-400 transition-colors flex-shrink-0">
                    <Edit3 size={14} />
                  </button>
                </>
              )}
            </div>

            <p className="text-sm text-stone-400 truncate">{user.email}</p>

            {/* Tier badge + member since */}
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <TierBadge tier={tier} />
              {memberSince && (
                <div className="flex items-center gap-1.5 text-xs text-stone-500">
                  <Calendar size={12} />
                  <span>Member since {memberSince}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="mt-5 pt-5 border-t border-stone-800">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-stone-400 uppercase tracking-wide">Bio</label>
            {!editingBio && (
              <button onClick={() => setEditingBio(true)} className="text-stone-500 hover:text-amber-400 transition-colors">
                <Edit3 size={13} />
              </button>
            )}
          </div>
          {editingBio ? (
            <div className="space-y-2">
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} disabled={isLoading} autoFocus
                className="w-full px-3 py-2 bg-stone-800 border border-stone-600 rounded-lg text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 resize-none"
                placeholder="A few words about your practice journey..." />
              <div className="flex gap-2">
                <button onClick={handleSaveBio} disabled={isLoading}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-medium rounded-md transition-colors disabled:opacity-50 flex items-center gap-1.5">
                  {isLoading ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Save
                </button>
                <button onClick={() => setEditingBio(false)}
                  className="px-3 py-1.5 bg-stone-700 hover:bg-stone-600 text-stone-300 text-xs font-medium rounded-md transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-stone-400">
              {bio || <span className="italic text-stone-600">Add a short bio about your practice journey...</span>}
            </p>
          )}
        </div>
      </div>

      {/* Plan card */}
      {!isProOrAbove && (
        <div className="bg-gradient-to-br from-amber-950/40 to-stone-900/60 border border-amber-700/30 rounded-xl p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Star size={16} className="text-amber-400" />
                <h3 className="text-sm font-semibold text-amber-300">Upgrade to Pro</h3>
              </div>
              <p className="text-xs text-stone-400 mb-3 leading-relaxed">
                Unlimited wizard sessions, full Intelligence Hub synthesis, journal export,
                and access to exclusive practices.
              </p>
              <ul className="space-y-1 mb-4">
                {['Unlimited daily wizard sessions', 'Full AI synthesis & patterns', 'Journal export', 'PsychedelicJourney & SexologyCoach'].map(f => (
                  <li key={f} className="flex items-center gap-1.5 text-xs text-stone-300">
                    <Check size={11} className="text-amber-400 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <button
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-semibold rounded-lg transition-colors"
                disabled={upgrading}
                onClick={async () => {
                  if (!user?.id) return;
                  setUpgrading(true);
                  const res = await fetch('/api/stripe-checkout', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: user.id, userEmail: user.email }),
                  });
                  const { url } = await res.json();
                  if (url) window.location.href = url;
                  setUpgrading(false);
                }}
              >
                {upgrading ? 'Redirecting…' : 'Get Early Access'} <ArrowUpRight size={13} />
              </button>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-xs text-stone-500 mb-1">Today</div>
              <div className="text-2xl font-display text-amber-400">
                {sessionsRemaining ?? '∞'}
              </div>
              <div className="text-xs text-stone-500">sessions left</div>
            </div>
          </div>
        </div>
      )}

      {/* Practice Stats */}
      {(sessionCount !== null || insightCount !== null) && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Zap size={14} className="text-amber-400" />
              <span className="text-xs text-stone-500 uppercase tracking-wide">Sessions</span>
            </div>
            <div className="text-2xl font-display text-amber-400">{sessionCount ?? '—'}</div>
          </div>
          <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Shield size={14} className="text-purple-400" />
              <span className="text-xs text-stone-500 uppercase tracking-wide">Insights</span>
            </div>
            <div className="text-2xl font-display text-purple-400">{insightCount ?? '—'}</div>
          </div>
        </div>
      )}

      {/* Security */}
      <div className="bg-stone-900/60 border border-stone-800 rounded-xl overflow-hidden">
        <button
          onClick={() => { setShowPasswordSection(!showPasswordSection); setError(null); }}
          className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-stone-800/40 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Lock size={16} className="text-stone-400" />
            <span className="text-sm font-medium text-stone-300">Change Password</span>
          </div>
          <span className="text-xs text-stone-500">{showPasswordSection ? 'Cancel' : 'Update'}</span>
        </button>

        {showPasswordSection && (
          <form onSubmit={handleChangePassword} className="px-5 pb-5 space-y-3 border-t border-stone-800">
            <div className="pt-4">
              <label className="block text-xs font-medium text-stone-400 mb-1">New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 bg-stone-800 border border-stone-700 rounded-lg text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                placeholder="At least 6 characters" required disabled={isLoading} />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-400 mb-1">Confirm Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 bg-stone-800 border border-stone-700 rounded-lg text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                placeholder="••••••••" required disabled={isLoading} />
            </div>
            <button type="submit" disabled={isLoading}
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:bg-stone-700 disabled:text-stone-500 text-stone-950 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
              {isLoading && <Loader2 size={14} className="animate-spin" />}
              {isLoading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        )}
      </div>

      {/* Sign Out */}
      <button onClick={handleSignOut}
        className="w-full py-3 bg-rose-900/20 hover:bg-rose-900/30 border border-rose-600/30 text-rose-400 text-sm font-medium rounded-xl transition-colors flex items-center justify-center gap-2">
        <LogOut size={16} /> Sign Out
      </button>

      {/* Danger Zone */}
      <div className="border border-rose-900/40 rounded-xl overflow-hidden">
        <button
          onClick={() => setShowDangerZone(!showDangerZone)}
          className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-rose-950/20 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Trash2 size={16} className="text-rose-600" />
            <span className="text-sm font-medium text-rose-500">Danger Zone</span>
          </div>
          <span className="text-xs text-stone-600">{showDangerZone ? 'Close' : 'Expand'}</span>
        </button>

        {showDangerZone && (
          <div className="px-5 pb-5 border-t border-rose-900/40 space-y-3">
            <p className="text-xs text-stone-500 pt-4">
              To delete your account, type <span className="font-mono text-rose-400">delete my account</span> below.
              This action cannot be undone.
            </p>
            <input
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              className="w-full px-3 py-2 bg-stone-950 border border-rose-900/50 rounded-lg text-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/40"
              placeholder="delete my account"
            />
            <button
              onClick={handleDeleteAccount}
              disabled={isLoading || deleteConfirm !== 'delete my account'}
              className="px-4 py-2 bg-rose-900/40 hover:bg-rose-900/60 border border-rose-700/50 text-rose-400 text-xs font-medium rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              {isLoading ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
              Delete Account
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
