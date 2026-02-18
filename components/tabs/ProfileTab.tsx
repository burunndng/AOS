/**
 * ProfileTab - Full profile page for registered users
 *
 * Features:
 * - Avatar display with initials fallback
 * - Edit display name
 * - Edit bio
 * - Change password
 * - Account stats (member since, wizard sessions, insights)
 * - Sign out
 *
 * Design: "Alchemical Void" aesthetic (stone/amber)
 */

import React, { useState, useEffect } from 'react';
import { User, Lock, LogOut, Loader2, Edit3, Check, X, Shield, Calendar, Zap } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { supabase } from '../../services/supabaseClient';

export default function ProfileTab() {
  const { user, isAuthenticated, signOut } = useAuth();

  // Profile fields
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [editingBio, setEditingBio] = useState(false);

  // Password
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Stats
  const [sessionCount, setSessionCount] = useState<number | null>(null);
  const [insightCount, setInsightCount] = useState<number | null>(null);
  const [memberSince, setMemberSince] = useState<string | null>(null);

  // UI state
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      // Load member since from auth metadata
      // Supabase created_at is on the session, approximate from user id (UUID v4 has no timestamp)
      // We'll load from user_profiles table
      loadProfileData();
    }
  }, [user]);

  const loadProfileData = async () => {
    if (!user) return;
    try {
      // Load from user_profiles for bio + created_at
      const profile = await authService.getUserProfile();
      if (profile) {
        setBio((profile as any).bio || '');
        if ((profile as any).created_at) {
          const date = new Date((profile as any).created_at);
          setMemberSince(date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
        }
      }

      // Load wizard session count
      const { count: sessions } = await (supabase as any)
        .from('wizard_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);
      setSessionCount(sessions ?? 0);

      // Load insight count
      const { count: insights } = await (supabase as any)
        .from('integrated_insights')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);
      setInsightCount(insights ?? 0);
    } catch (err) {
      // Non-critical, ignore
    }
  };

  const getInitials = () => {
    const name = user?.displayName || user?.email || '';
    const parts = name.split(/[\s@]/);
    return parts.slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || '?';
  };

  const handleSaveName = async () => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    try {
      const result = await authService.updateProfile({ display_name: displayName || null } as any);
      if (result.success) {
        setSuccess('Name updated');
        setEditingName(false);
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(result.error || 'Failed to update name');
      }
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveBio = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const { data: userData } = await (supabase as any).auth.getUser();
      if (userData?.user) {
        await (supabase as any)
          .from('user_profiles')
          .update({ bio })
          .eq('id', userData.user.id);
        setSuccess('Bio updated');
        setEditingBio(false);
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match'); return; }
    setIsLoading(true);
    try {
      const result = await authService.updatePassword(newPassword);
      if (result.success) {
        setSuccess('Password changed successfully');
        setNewPassword('');
        setConfirmPassword('');
        setShowPasswordSection(false);
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(result.error || 'Failed to change password');
      }
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (window.confirm('Sign out of your account?')) {
      await signOut();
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

      {/* Feedback messages */}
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
          {/* Avatar */}
          <div className="flex-shrink-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt="Avatar"
                className="w-20 h-20 rounded-full object-cover border-2 border-amber-500/30"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-700 to-amber-900 border-2 border-amber-500/30 flex items-center justify-center">
                <span className="text-2xl font-display text-amber-200">{getInitials()}</span>
              </div>
            )}
          </div>

          {/* Name + Email */}
          <div className="flex-1 min-w-0">
            {/* Display Name */}
            <div className="flex items-center gap-2 mb-1">
              {editingName ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-stone-800 border border-stone-600 rounded-lg text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                    placeholder="Your name"
                    autoFocus
                    disabled={isLoading}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSaveName(); if (e.key === 'Escape') setEditingName(false); }}
                  />
                  <button onClick={handleSaveName} disabled={isLoading} className="p-1.5 bg-amber-600 hover:bg-amber-500 rounded-md transition-colors disabled:opacity-50">
                    {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} className="text-stone-950" />}
                  </button>
                  <button onClick={() => { setEditingName(false); setDisplayName(user.displayName || ''); }} className="p-1.5 bg-stone-700 hover:bg-stone-600 rounded-md transition-colors">
                    <X size={14} className="text-stone-300" />
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-lg font-display text-stone-100 truncate">
                    {user.displayName || <span className="text-stone-500 italic">No display name set</span>}
                  </h2>
                  <button onClick={() => setEditingName(true)} className="p-1 text-stone-500 hover:text-amber-400 transition-colors flex-shrink-0">
                    <Edit3 size={14} />
                  </button>
                </>
              )}
            </div>

            {/* Email */}
            <p className="text-sm text-stone-400 truncate">{user.email}</p>

            {/* Member since */}
            {memberSince && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-stone-500">
                <Calendar size={12} />
                <span>Member since {memberSince}</span>
              </div>
            )}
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
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-stone-800 border border-stone-600 rounded-lg text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 resize-none"
                placeholder="A few words about your practice journey..."
                disabled={isLoading}
                autoFocus
              />
              <div className="flex gap-2">
                <button onClick={handleSaveBio} disabled={isLoading} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-medium rounded-md transition-colors disabled:opacity-50 flex items-center gap-1.5">
                  {isLoading ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                  Save
                </button>
                <button onClick={() => setEditingBio(false)} className="px-3 py-1.5 bg-stone-700 hover:bg-stone-600 text-stone-300 text-xs font-medium rounded-md transition-colors">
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
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 bg-stone-800 border border-stone-700 rounded-lg text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                placeholder="At least 6 characters"
                required
                disabled={isLoading}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-400 mb-1">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 bg-stone-800 border border-stone-700 rounded-lg text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:bg-stone-700 disabled:text-stone-500 text-stone-950 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 size={14} className="animate-spin" />}
              {isLoading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        )}
      </div>

      {/* Sign Out */}
      <button
        onClick={handleSignOut}
        className="w-full py-3 bg-rose-900/20 hover:bg-rose-900/30 border border-rose-600/30 text-rose-400 text-sm font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        <LogOut size={16} />
        Sign Out
      </button>
    </div>
  );
}
