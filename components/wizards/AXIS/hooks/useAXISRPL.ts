/**
 * useAXISRPL Hook
 * Pattern detection for Repeated Pattern Loop (RPL)
 * Detects: title repetition, high frequency, open session accumulation
 */

import { useMemo } from 'react';
import type { AXISSession } from '../../../../types';
import { StorageManager } from '../../../../.claude/lib/storageManager.ts';

const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'i', 'me', 'my', 'to', 'of', 'and',
  'in', 'on', 'for', 'with', 'about', 'this', 'that', 'it', 'you', 'your',
  'he', 'she', 'we', 'them', 'their', 'be', 'have', 'has', 'do', 'does'
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text.toLowerCase()
      .split(/\W+/)
      .filter(w => w.length > 2 && !STOPWORDS.has(w))
  );
}

function jaccard(a: string, b: string): number {
  const setA = tokenize(a);
  const setB = tokenize(b);
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return union.size === 0 ? 0 : intersection.size / union.size;
}

export interface RPLTrigger {
  type: 'title-repetition' | 'high-frequency' | 'open-accumulation' | 'anchor-review';
  message: string;
  question: string;
}

interface RPLCooldown {
  patternType: string;
  expiresAt: string;
}

const STORAGE_KEY = 'aura-AXIS-rpl-cooldowns';

function getCooldowns(): RPLCooldown[] {
  const raw = StorageManager.getUntyped(STORAGE_KEY);
  if (!raw) return [];
  try {
    return raw as RPLCooldown[];
  } catch (e) {
    return [];
  }
}

function setCooldown(patternType: string, hours: number = 48) {
  const cooldowns = getCooldowns().filter(c => c.patternType !== patternType);
  const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
  cooldowns.push({ patternType, expiresAt });
  StorageManager.setUntyped(STORAGE_KEY, cooldowns);
}

export function useAXISRPL(
  sessions: AXISSession[],
  anchorLastUpdatedAt?: string
): RPLTrigger | null {
  return useMemo(() => {
    const now = Date.now();
    const cooldowns = getCooldowns();

    // Helper: check if on cooldown
    const isOnCooldown = (type: string) => {
      const cd = cooldowns.find(c => c.patternType === type);
      return cd && new Date(cd.expiresAt).getTime() > now;
    };

    // Check 1: Anchor review (30 days)
    if (!isOnCooldown('anchor-review') && anchorLastUpdatedAt) {
      const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
      if (new Date(anchorLastUpdatedAt).getTime() < thirtyDaysAgo) {
        setCooldown('anchor-review', 30 * 24); // 30-day cooldown
        return {
          type: 'anchor-review',
          message: 'Your identity anchor hasn\'t been updated in a month.',
          question: 'Would it be useful to revisit and refine it?',
        };
      }
    }

    // Check 2: Title repetition (last 14 days, >70% similarity, 3+ times)
    if (!isOnCooldown('title-repetition') && sessions.length > 0) {
      const twoWeeksAgo = now - 14 * 24 * 60 * 60 * 1000;
      const recentSessions = sessions.filter(s =>
        new Date(s.createdAt).getTime() > twoWeeksAgo
      );

      if (recentSessions.length >= 3) {
        // Find most recent title
        const recentTitles = recentSessions.map(s => s.title);
        const latestTitle = recentTitles[recentTitles.length - 1];

        // Count similar titles
        const similarCount = recentTitles.filter(t =>
          jaccard(t, latestTitle) > 0.7 && t !== latestTitle
        ).length;

        if (similarCount >= 2) {
          // At least 2 other sessions similar to latest
          setCooldown('title-repetition');
          return {
            type: 'title-repetition',
            message: `You've explored similar topics ${recentSessions.length} times in the past 2 weeks.`,
            question: 'Is today meaningfully different?',
          };
        }
      }
    }

    // Check 3: High frequency (last 24 hours, 4+ sessions)
    if (!isOnCooldown('high-frequency') && sessions.length > 0) {
      const oneDayAgo = now - 24 * 60 * 60 * 1000;
      const recentCount = sessions.filter(s =>
        new Date(s.createdAt).getTime() > oneDayAgo
      ).length;

      if (recentCount >= 4) {
        setCooldown('high-frequency');
        return {
          type: 'high-frequency',
          message: `You've started ${recentCount} sessions in the last 24 hours.`,
          question: 'Is this frequency serving you?',
        };
      }
    }

    // Check 4: Open session accumulation (>7 open)
    if (!isOnCooldown('open-accumulation')) {
      const openCount = sessions.filter(s => s.status !== 'closed').length;

      if (openCount > 7) {
        setCooldown('open-accumulation');
        return {
          type: 'open-accumulation',
          message: `You have ${openCount} open sessions.`,
          question: 'Would it help to close some of these?',
        };
      }
    }

    return null;
  }, [sessions, anchorLastUpdatedAt]);
}

export { setCooldown as setRPLCooldown };
