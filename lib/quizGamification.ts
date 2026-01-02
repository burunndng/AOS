import { QuizResult, ILPGraphCategory } from '../types';

export interface UserGamificationState {
    totalXP: number;
    level: number;
    nextLevelXP: number;
    streakDays: number;
    lastPlayDate: string;
    totalQuizzesTaken: number;
    achievements: Achievement[];
}

export interface Achievement {
    id: string;
    name: string;
    description: string;
    unlockedDate: string;
    icon: string;
}

export const XP_STORAGE_KEY = 'aura-quiz-xp-total';
export const QUIZ_RESULTS_STORAGE_KEY = 'aura-quiz-results';

// Base XP needed for level 1 -> 2. Scale up from there.
const BASE_LEVEL_XP = 500;
const LEVEL_MULTIPLIER = 1.2;

/**
 * Calculate user's current level based on total XP
 */
export const calculateLevel = (totalXP: number): { level: number; nextLevelXP: number; xpForCurrentLevel: number } => {
    let level = 1;
    let xpForNextLevel = BASE_LEVEL_XP;
    let accumulatedXP = 0;

    while (totalXP >= accumulatedXP + xpForNextLevel) {
        accumulatedXP += xpForNextLevel;
        level++;
        xpForNextLevel = Math.floor(xpForNextLevel * LEVEL_MULTIPLIER);
    }

    return {
        level,
        nextLevelXP: accumulatedXP + xpForNextLevel,
        xpForCurrentLevel: accumulatedXP,
    };
};

/**
 * Calculate streak days
 */
export const calculateStreak = (quizResults: QuizResult[]): number => {
    if (!quizResults || quizResults.length === 0) return 0;

    // Get unique dates
    const sortedDates = [...new Set(quizResults.map(r => r.date.split('T')[0]))].sort().reverse();

    if (sortedDates.length === 0) return 0;

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    // If last play wasn't today or yesterday, streak is broken
    if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
        return 0;
    }

    let streak = 1;
    let currentDate = new Date(sortedDates[0]);

    for (let i = 1; i < sortedDates.length; i++) {
        const prevDate = new Date(sortedDates[i]);
        const diffTime = Math.abs(currentDate.getTime() - prevDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            streak++;
            currentDate = prevDate;
        } else {
            break;
        }
    }

    return streak;
};

/**
 * Get full gamification profile
 */
export const getUserGamificationProfile = (): UserGamificationState => {
    const xpString = localStorage.getItem(XP_STORAGE_KEY);
    const resultsString = localStorage.getItem(QUIZ_RESULTS_STORAGE_KEY);

    const totalXP = xpString ? parseInt(xpString, 10) : 0;
    const results: QuizResult[] = resultsString ? JSON.parse(resultsString) : [];

    const levelInfo = calculateLevel(totalXP);
    const streakDays = calculateStreak(results);

    return {
        totalXP,
        level: levelInfo.level,
        nextLevelXP: levelInfo.nextLevelXP,
        streakDays,
        lastPlayDate: results.length > 0 ? results[results.length - 1].date : '',
        totalQuizzesTaken: results.length,
        achievements: [], // Placeholder for future phase
    };
};

/**
 * Award XP for a session
 */
export const awardXP = (amount: number): UserGamificationState => {
    const currentXP = parseInt(localStorage.getItem(XP_STORAGE_KEY) || '0', 10);
    const newXP = currentXP + amount;
    localStorage.setItem(XP_STORAGE_KEY, newXP.toString());

    return getUserGamificationProfile();
};
