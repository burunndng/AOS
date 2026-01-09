import React, { useState, useEffect, useRef } from 'react';
import { Send, X, Trash2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CoachMessage, Practice, ModuleKey, ModuleInfo, AllPractice } from '../../types';
import { generateCoachResponse, CoachContext } from '../../services/coachChatService';
import { practices } from '../../constants';
import { coachAwarenessService, AwarenessContext } from '../../services/coachAwarenessService';
import {
  detectEasterEggKeyword,
  detectUserIntent,
  parseCoachActions,
  CoachAction,
} from '../../services/coachActionService';
import {
  saveConversationHybrid,
  saveUnlock,
  logAnalyticsEvent,
} from '../../services/coachDatabaseService';

const MAX_COACH_MESSAGES = 10;

interface AnimatedMerkabaCoachProps {
  userId: string;
  practiceStack: AllPractice[];
  completedCount: number;
  completionRate: number;
  timeCommitment: number;
  timeIndicator: string;
  modules: Record<ModuleKey, ModuleInfo>;
  getStreak: (practiceId: string) => number;
  practiceNotes: Record<string, string>;
  dailyNotes: Record<string, string>;
  userProfile?: {
    experienceLevel: 'beginner' | 'intermediate' | 'advanced';
    preferredIntensity: 'low' | 'moderate' | 'high' | 'variable';
    recurringPatterns?: string[];
    commonBlockers?: string[];
    practiceComplianceRate?: number;
  };
  currentTab?: string;
  // Action callbacks
  onUnlockFlabbergaster?: () => void;
  onNavigateToTab?: (tabId: string) => void;
  onAddPractice?: (practiceId: string) => void;
  onOpenWizard?: (wizardId: string) => void;
  onShowCelebration?: () => void;
}

type AnimationState = 'idle' | 'thinking' | 'speaking' | 'alert' | 'celebration' | 'concerned';

interface SuggestedPractice {
  name: string;
  similarity: number;
  reason: string;
}

export default function AnimatedMerkabaCoach({
  userId,
  practiceStack,
  completedCount,
  completionRate,
  timeCommitment,
  timeIndicator,
  modules,
  getStreak,
  practiceNotes,
  dailyNotes,
  userProfile,
  currentTab,
  onUnlockFlabbergaster,
  onNavigateToTab,
  onAddPractice,
  onOpenWizard,
  onShowCelebration,
}: AnimatedMerkabaCoachProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [coachResponses, setCoachResponses] = useState<CoachMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [animationState, setAnimationState] = useState<AnimationState>('idle');
  const [eyePosition, setEyePosition] = useState({ x: 0, y: 0 });
  const [autonomousEyePosition, setAutonomousEyePosition] = useState({ x: 0, y: 0 });
  const [showSuggestionBadge, setShowSuggestionBadge] = useState(false);
  const [currentSuggestion, setCurrentSuggestion] = useState<string | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [useAlternatePrompt, setUseAlternatePrompt] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const merkabaRef = useRef<HTMLDivElement>(null);
  const blinkIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const suggestionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const eyeMovementIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [coachResponses]);

  // Blinking animation
  useEffect(() => {
    const startBlinking = () => {
      blinkIntervalRef.current = setInterval(() => {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 150);
      }, 3000 + Math.random() * 2000);
    };

    startBlinking();
    return () => {
      if (blinkIntervalRef.current) clearInterval(blinkIntervalRef.current);
    };
  }, []);

  // Autonomous eye movement - eyes look around constantly
  useEffect(() => {
    const moveEyes = () => {
      eyeMovementIntervalRef.current = setInterval(() => {
        // Random direction with constant movement
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 7; // Max 7px movement
        setAutonomousEyePosition({
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
        });
      }, 800 + Math.random() * 1200); // Every 0.8-2 seconds (more constant)
    };

    moveEyes();
    return () => {
      if (eyeMovementIntervalRef.current) clearInterval(eyeMovementIntervalRef.current);
    };
  }, []);

  // Proactive Awareness System
  useEffect(() => {
    // Check for intervention opportunities every 30 seconds
    const checkForInterventions = () => {
      if (isOpen || showSuggestionBadge) return; // Don't interrupt if chat is open or suggestion already showing

      const timeOfDay = (() => {
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 12) return 'morning';
        if (hour >= 12 && hour < 17) return 'afternoon';
        if (hour >= 17 && hour < 21) return 'evening';
        return 'night';
      })();

      const awarenessContext: AwarenessContext = {
        currentTab: currentTab || 'dashboard',
        practiceStack,
        completedCount,
        completionRate,
        modules: Object.entries(modules).reduce((acc, [key, mod]) => {
          const count = practiceStack.filter(p => {
            if ('isCustom' in p && p.isCustom) return p.module === key;
            const practiceModule = (Object.keys(practices) as ModuleKey[]).find(mKey =>
              practices[mKey].some(pr => pr.id === p.id)
            );
            return practiceModule === key;
          }).length;
          if (count > 0) acc[key as ModuleKey] = { name: mod.name, count };
          return acc;
        }, {} as Record<ModuleKey, { name: string; count: number }>),
        sessionDuration: 0, // Could track this if needed
        timeOfDay,
      };

      const intervention = coachAwarenessService.calculateInterventionScore(awarenessContext);

      if (intervention && intervention.score >= 70) {
        // Show proactive suggestion
        showProactiveSuggestion(intervention.suggestedAction.message);
        coachAwarenessService.recordIntervention(intervention.suggestedAction.type, false);

        // Set appropriate animation state
        if (intervention.suggestedAction.type === 'milestone_celebration') {
          triggerCelebration();
        } else if (intervention.suggestedAction.type === 'streak_alert') {
          setAnimationState('concerned');
          setTimeout(() => setAnimationState('idle'), 3000);
        } else {
          setAnimationState('alert');
          setTimeout(() => setAnimationState('idle'), 3000);
        }
      }
    };

    // Initial check after 10 seconds
    const initialTimeout = setTimeout(checkForInterventions, 10000);

    // Then check every 30 seconds
    const intervalId = setInterval(checkForInterventions, 30000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(intervalId);
    };
  }, [isOpen, showSuggestionBadge, currentTab, practiceStack, completedCount, completionRate, modules]);

  // Eye tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!merkabaRef.current || isOpen) return;

      const rect = merkabaRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      // Only track if within 300px
      if (distance < 300) {
        const maxOffset = 8;
        const x = Math.max(-maxOffset, Math.min(maxOffset, deltaX / 20));
        const y = Math.max(-maxOffset, Math.min(maxOffset, deltaY / 20));
        setEyePosition({ x, y });
      } else {
        setEyePosition({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isOpen]);

  // Set animation state based on loading/speaking
  useEffect(() => {
    if (isLoading) {
      setAnimationState('thinking');
    } else if (coachResponses.length > 0 && coachResponses[coachResponses.length - 1]?.role === 'coach') {
      setAnimationState('speaking');
      setTimeout(() => setAnimationState('idle'), 2000);
    }
  }, [isLoading, coachResponses]);

  const handleClearChat = () => {
    setCoachResponses([]);
    setAnimationState('idle');
  };

  const triggerCelebration = () => {
    setAnimationState('celebration');
    setTimeout(() => setAnimationState('idle'), 3000);
  };

  const showProactiveSuggestion = (suggestion: string) => {
    setCurrentSuggestion(suggestion);
    setShowSuggestionBadge(true);
    setAnimationState('alert');

    // Auto-dismiss after 60 seconds
    if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
    suggestionTimeoutRef.current = setTimeout(() => {
      setShowSuggestionBadge(false);
      setCurrentSuggestion(null);
      setAnimationState('idle');
    }, 60000);
  };

  const dismissSuggestion = (recordDismissal: boolean = true) => {
    if (recordDismissal && currentSuggestion) {
      // Extract suggestion type from message (simple heuristic)
      let suggestionType = 'unknown';
      if (currentSuggestion.includes('stack') || currentSuggestion.includes('Shadow work') || currentSuggestion.includes('balance')) {
        suggestionType = 'module_balance';
      } else if (currentSuggestion.includes('streak')) {
        suggestionType = 'streak_alert';
      } else if (currentSuggestion.includes('hrs/week') || currentSuggestion.includes('time')) {
        suggestionType = 'time_reality_check';
      } else if (currentSuggestion.includes('days') && (currentSuggestion.includes('🎉') || currentSuggestion.includes('🔥'))) {
        suggestionType = 'milestone_celebration';
      }
      coachAwarenessService.recordDismissal(suggestionType);
    }

    setShowSuggestionBadge(false);
    setCurrentSuggestion(null);
    setAnimationState('idle');
    if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
  };

  const executeAction = async (action: CoachAction) => {
    // Log action execution
    await logAnalyticsEvent(userId, 'action_executed', {
      action_type: action.type,
      payload: action.payload,
    });

    switch (action.type) {
      case 'UNLOCK_FLABBERGASTER':
        if (onUnlockFlabbergaster) {
          onUnlockFlabbergaster();
          // Save unlock to database
          await saveUnlock(userId, 'easter_egg', 'flabbergaster', 'conversation', {
            triggered_by: 'keyword_detection',
          });
          // Trigger celebration
          triggerCelebration();
        }
        break;

      case 'NAVIGATE_TO_TAB':
        if (onNavigateToTab && action.payload) {
          onNavigateToTab(action.payload);
        }
        break;

      case 'ADD_PRACTICE':
        if (onAddPractice && action.payload) {
          onAddPractice(action.payload);
        }
        break;

      case 'OPEN_WIZARD':
        if (onOpenWizard && action.payload) {
          onOpenWizard(action.payload);
        }
        break;

      case 'SHOW_CELEBRATION':
        triggerCelebration();
        break;

      default:
        console.warn('[Coach] Unknown action type:', action.type);
    }
  };

  const handleCoachMessage = async () => {
    if (!chatMessage.trim() || isLoading) return;

    // Check for easter egg keywords FIRST
    const easterEggDetection = detectEasterEggKeyword(chatMessage);
    if (easterEggDetection) {
      // User mentioned easter egg keyword! Unlock immediately
      const userMsg: CoachMessage = { role: 'user', text: chatMessage };
      const coachMsg: CoachMessage = { role: 'coach', text: easterEggDetection.response };

      setCoachResponses(prev => {
        const pruned = prev.slice(-(MAX_COACH_MESSAGES - 2));
        return [...pruned, userMsg, coachMsg];
      });

      setChatMessage('');

      // Execute the action
      await executeAction(easterEggDetection.action);

      // Only save important conversations (with actions)
      await saveConversationHybrid(userId, 'coach', easterEggDetection.response, true, easterEggDetection.action.type, easterEggDetection.action.payload);

      return;
    }

    // Check for quick action intents (navigation, wizards)
    const userIntent = detectUserIntent(chatMessage);
    if (userIntent) {
      // Execute action immediately and inform user
      const actionMessages: Record<string, string> = {
        'NAVIGATE_TO_TAB': `Taking you to ${userIntent.payload}...`,
        'OPEN_WIZARD': `Opening ${userIntent.payload} wizard...`,
      };

      const responseText = actionMessages[userIntent.type] || 'On it!';

      const userMsg: CoachMessage = { role: 'user', text: chatMessage };
      const coachMsg: CoachMessage = { role: 'coach', text: responseText };

      setCoachResponses(prev => {
        const pruned = prev.slice(-(MAX_COACH_MESSAGES - 2));
        return [...pruned, userMsg, coachMsg];
      });

      setChatMessage('');

      // Execute action
      await executeAction(userIntent);

      // Only save important conversations (with actions)
      await saveConversationHybrid(userId, 'coach', responseText, true, userIntent.type, userIntent.payload);

      return;
    }

    // Regular AI response flow
    const userMsg: CoachMessage = { role: 'user', text: chatMessage };

    setCoachResponses(prev => {
      const pruned = prev.slice(-(MAX_COACH_MESSAGES - 1));
      return [...pruned, userMsg];
    });

    const currentMessage = chatMessage;
    setChatMessage('');
    setIsLoading(true);
    setAnimationState('thinking');

    try {
      const context: CoachContext = {
        practiceStack: practiceStack.map(p => ({
          id: p.id,
          name: p.name,
          module: 'isCustom' in p && p.isCustom ? p.module : undefined,
        })),
        completedCount,
        completionRate,
        timeCommitment,
        timeIndicator,
        modules: Object.entries(modules).reduce((acc, [key, mod]) => {
          const count = practiceStack.filter(p => {
            if ('isCustom' in p && p.isCustom) return p.module === key;
            const practiceModule = (Object.keys(practices) as ModuleKey[]).find(mKey =>
              practices[mKey].some(pr => pr.id === p.id)
            );
            return practiceModule === key;
          }).length;
          if (count > 0) acc[key] = { name: mod.name, count };
          return acc;
        }, {} as Record<string, { name: string; count: number }>),
        practiceNotes,
        dailyNotes,
        userProfile,
        // Note: appStructure removed - was sending 400+ tokens per message
        // Static app info is already in the system prompt (wizard list, module descriptions)
      };

      let streamedText = '';

      const result = await generateCoachResponse(
        context,
        currentMessage,
        coachResponses.slice(-MAX_COACH_MESSAGES),
        (chunk) => {
          streamedText += chunk;
          setCoachResponses(prev => {
            if (prev.length === 0) return [{ role: 'coach', text: streamedText }];
            const lastMessage = prev[prev.length - 1];
            if (lastMessage?.role === 'coach') {
              return [...prev.slice(0, -1), { ...lastMessage, text: streamedText }];
            } else {
              return [...prev, { role: 'coach', text: streamedText }];
            }
          });
        },
        useAlternatePrompt
      );

      if (!result.success) throw new Error(result.error || 'Failed to generate response');

      // Parse response for actions
      const actionParse = parseCoachActions(result.text);
      const displayText = actionParse.cleanedResponse;

      setCoachResponses(prev => {
        const withResponse = prev.map((msg, i) =>
          (i === prev.length - 1 && msg.role === 'coach')
            ? { ...msg, text: displayText }
            : msg
        );
        return withResponse.slice(-MAX_COACH_MESSAGES);
      });

      // Execute action if found
      if (actionParse.hasAction && actionParse.action) {
        await executeAction(actionParse.action);

        // Only save conversations with actions (not every chat message)
        await saveConversationHybrid(
          userId,
          'coach',
          displayText,
          true,
          actionParse.action.type,
          actionParse.action.payload
        );
      }

      setAnimationState('speaking');
      setTimeout(() => setAnimationState('idle'), 2000);
    } catch (error) {
      console.error('Coach error:', error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      setCoachResponses(prev => [...prev.slice(-(MAX_COACH_MESSAGES - 1)), {
        role: 'coach',
        text: `Sorry, I'm having trouble connecting. ${errorMessage}`
      }]);
      setAnimationState('concerned');
      setTimeout(() => setAnimationState('idle'), 2000);
    } finally {
      setIsLoading(false);
    }
  };

  const getModuleColors = () => {
    // Cycle through AOS module colors for sophisticated look
    const colors = [
      { primary: '#22d3ee', secondary: '#0ea5e9', name: 'mind' }, // Cyan
      { primary: '#c084fc', secondary: '#a855f7', name: 'shadow' }, // Purple
      { primary: '#fb923c', secondary: '#f97316', name: 'body' }, // Orange
      { primary: '#facc15', secondary: '#14b8a6', name: 'spirit' }, // Yellow
    ];
    const index = Math.floor(Date.now() / 3000) % colors.length;
    return colors[index];
  };

  const getAnimationClass = () => {
    switch (animationState) {
      case 'thinking':
        return 'animate-spin-slow';
      case 'speaking':
        return 'animate-pulse-gentle';
      case 'alert':
        return 'animate-bounce-subtle';
      case 'celebration':
        return 'animate-spin-fast';
      case 'concerned':
        return 'animate-pulse-slow';
      default:
        return 'animate-rotate-slow';
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-24 right-4 sm:bottom-8 sm:right-8 z-50">
        <AnimatePresence>
          {showSuggestionBadge && currentSuggestion && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              className="absolute bottom-full right-0 mb-3 w-64 sm:w-72 max-w-[calc(100vw-2rem)] bg-slate-800/95 backdrop-blur-md border border-accent/30 rounded-lg p-3 shadow-2xl"
            >
              <div className="flex items-start gap-2">
                <Sparkles size={14} className="text-accent flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-200 flex-1">{currentSuggestion}</p>
                <button
                  onClick={dismissSuggestion}
                  className="text-slate-400 hover:text-white transition-colors flex-shrink-0"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => {
                    // Record as acknowledged (not dismissed)
                    if (currentSuggestion) {
                      let suggestionType = 'unknown';
                      if (currentSuggestion.includes('stack') || currentSuggestion.includes('Shadow work') || currentSuggestion.includes('balance')) {
                        suggestionType = 'module_balance';
                      } else if (currentSuggestion.includes('streak')) {
                        suggestionType = 'streak_alert';
                      } else if (currentSuggestion.includes('hrs/week') || currentSuggestion.includes('time')) {
                        suggestionType = 'time_reality_check';
                      } else if (currentSuggestion.includes('days') && (currentSuggestion.includes('🎉') || currentSuggestion.includes('🔥'))) {
                        suggestionType = 'milestone_celebration';
                      }
                      coachAwarenessService.recordIntervention(suggestionType, true); // Acknowledged
                    }
                    setIsOpen(true);
                    dismissSuggestion(false); // Don't record dismissal
                  }}
                  className="flex-1 bg-accent/80 hover:bg-accent text-white text-xs py-1.5 rounded transition"
                >
                  Chat
                </button>
                <button
                  onClick={() => dismissSuggestion(true)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs py-1.5 rounded transition"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          ref={merkabaRef}
          onClick={() => setIsOpen(true)}
          className="relative cursor-pointer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{
            width: '130px',
            height: '130px',
            minWidth: '130px',
            minHeight: '130px',
            touchAction: 'manipulation' // Prevent zoom on double-tap
          }}
          aria-label="Open AI Coach"
          role="button"
          tabIndex={0}
        >
          {/* Sophisticated Merkaba with SVG */}
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Animated Glow Background */}
            <motion.div
              className="absolute inset-0"
              animate={{
                scale: animationState === 'celebration' ? [1, 1.4, 1] : [1, 1.15, 1],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: animationState === 'celebration' ? 1 : 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                background: `radial-gradient(circle, ${getModuleColors().primary}40 0%, transparent 70%)`,
                filter: 'blur(20px)',
              }}
            />

            {/* 3D Merkaba SVG - Proper Interlocking Tetrahedrons */}
            <motion.svg
              width="120"
              height="120"
              viewBox="0 0 100 100"
              className={`relative z-10 ${getAnimationClass()}`}
              style={{
                filter: `drop-shadow(0 0 20px ${getModuleColors().primary}80)`,
              }}
              animate={{
                rotateZ: animationState === 'celebration' ? 360 : 0,
                scale: animationState === 'speaking' ? [1, 1.05, 1] : 1,
              }}
              transition={{
                duration: animationState === 'celebration' ? 2 : animationState === 'speaking' ? 1.5 : 20,
                repeat: animationState === 'celebration' || animationState === 'speaking' ? Infinity : 0,
                ease: 'linear',
              }}
            >
              <defs>
                <linearGradient id="merkaba-gradient-1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={getModuleColors().primary} stopOpacity="0.9" />
                  <stop offset="100%" stopColor={getModuleColors().secondary} stopOpacity="0.6" />
                </linearGradient>
                <linearGradient id="merkaba-gradient-2" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={getModuleColors().secondary} stopOpacity="0.8" />
                  <stop offset="100%" stopColor={getModuleColors().primary} stopOpacity="0.5" />
                </linearGradient>
                <linearGradient id="merkaba-gradient-3" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor={getModuleColors().primary} stopOpacity="0.4" />
                  <stop offset="100%" stopColor={getModuleColors().secondary} stopOpacity="0.2" />
                </linearGradient>
                <filter id="glass-effect">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
                  <feOffset dx="0" dy="1" result="offsetblur" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope="0.3" />
                  </feComponentTransfer>
                  <feMerge>
                    <feMergeNode />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* UPWARD-POINTING TETRAHEDRON */}
              {/* Front face */}
              <motion.path
                d="M50 15 L30 65 L70 65 Z"
                fill="url(#merkaba-gradient-1)"
                fillOpacity="0.35"
                stroke={getModuleColors().primary}
                strokeWidth="2"
                filter="url(#glass-effect)"
                animate={{
                  fillOpacity: animationState === 'speaking' ? [0.35, 0.5, 0.35] : 0.35,
                }}
                transition={{
                  duration: 1.5,
                  repeat: animationState === 'speaking' ? Infinity : 0,
                }}
              />
              {/* Left face */}
              <path
                d="M50 15 L30 65 L20 50 Z"
                fill={getModuleColors().primary}
                fillOpacity="0.25"
                stroke={getModuleColors().primary}
                strokeWidth="2"
              />
              {/* Right face */}
              <path
                d="M50 15 L70 65 L80 50 Z"
                fill={getModuleColors().primary}
                fillOpacity="0.3"
                stroke={getModuleColors().primary}
                strokeWidth="2"
              />
              {/* Edges */}
              <path d="M50 15 L30 65" stroke={getModuleColors().primary} strokeWidth="1.5" />
              <path d="M50 15 L70 65" stroke={getModuleColors().primary} strokeWidth="1.5" />
              <path d="M50 15 L20 50" stroke={getModuleColors().primary} strokeWidth="1.5" />
              <path d="M50 15 L80 50" stroke={getModuleColors().primary} strokeWidth="1.5" />
              <path d="M30 65 L20 50" stroke={getModuleColors().primary} strokeWidth="1.5" />
              <path d="M70 65 L80 50" stroke={getModuleColors().primary} strokeWidth="1.5" />
              {/* Horizontal connecting line */}
              <path d="M20 50 L80 50" stroke={getModuleColors().primary} strokeWidth="1.5" />

              {/* DOWNWARD-POINTING TETRAHEDRON (interlocking) */}
              {/* Front face */}
              <motion.path
                d="M50 85 L30 35 L70 35 Z"
                fill="url(#merkaba-gradient-2)"
                fillOpacity="0.35"
                stroke={getModuleColors().secondary}
                strokeWidth="2"
                filter="url(#glass-effect)"
                animate={{
                  fillOpacity: animationState === 'speaking' ? [0.5, 0.35, 0.5] : 0.35,
                }}
                transition={{
                  duration: 1.5,
                  repeat: animationState === 'speaking' ? Infinity : 0,
                  delay: 0.75,
                }}
              />
              {/* Left face */}
              <path
                d="M50 85 L30 35 L20 50 Z"
                fill={getModuleColors().secondary}
                fillOpacity="0.25"
                stroke={getModuleColors().secondary}
                strokeWidth="2"
              />
              {/* Right face */}
              <path
                d="M50 85 L70 35 L80 50 Z"
                fill={getModuleColors().secondary}
                fillOpacity="0.3"
                stroke={getModuleColors().secondary}
                strokeWidth="2"
              />
              {/* Edges */}
              <path d="M50 85 L30 35" stroke={getModuleColors().secondary} strokeWidth="1.5" />
              <path d="M50 85 L70 35" stroke={getModuleColors().secondary} strokeWidth="1.5" />
              <path d="M50 85 L20 50" stroke={getModuleColors().secondary} strokeWidth="1.5" />
              <path d="M50 85 L80 50" stroke={getModuleColors().secondary} strokeWidth="1.5" />
              <path d="M30 35 L20 50" stroke={getModuleColors().secondary} strokeWidth="1.5" />
              <path d="M70 35 L80 50" stroke={getModuleColors().secondary} strokeWidth="1.5" />

              {/* Base triangles - emphasize interlocking */}
              <path
                d="M30 35 L70 35 L30 65 Z"
                stroke={getModuleColors().primary}
                strokeWidth="1"
                strokeOpacity="0.4"
                fill="none"
              />
              <path
                d="M70 35 L70 65 L30 65 Z"
                stroke={getModuleColors().secondary}
                strokeWidth="1"
                strokeOpacity="0.4"
                fill="none"
              />
            </motion.svg>

            {/* Particle Effects */}
            {animationState === 'celebration' && (
              <>
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1.5 h-1.5 rounded-full"
                    style={{
                      background: getModuleColors().primary,
                      boxShadow: `0 0 8px ${getModuleColors().primary}`,
                    }}
                    initial={{ scale: 0, x: 0, y: 0 }}
                    animate={{
                      scale: [0, 1, 0],
                      x: [0, Math.cos((i * Math.PI * 2) / 6) * 40],
                      y: [0, Math.sin((i * Math.PI * 2) / 6) * 40],
                      opacity: [1, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </>
            )}

            {/* Googly Eyes 👀 */}
            <div className="absolute inset-0 flex items-center justify-center gap-2 z-20 pointer-events-none">
              {/* Left Eye */}
              <motion.div
                className="relative"
                animate={{
                  scaleY: isBlinking ? 0.1 : 1,
                  y: isBlinking ? 1 : 0,
                }}
                transition={{ duration: 0.15, ease: 'easeInOut' }}
              >
                {/* Eye White */}
                <div className="relative w-4 h-4 bg-white rounded-full shadow-md" style={{
                  boxShadow: '0 1px 4px rgba(0,0,0,0.25), inset 0 0.5px 1px rgba(255,255,255,0.9)',
                }}>
                  {/* Pupil */}
                  {animationState !== 'celebration' && (
                    <motion.div
                      className="absolute w-2 h-2 bg-slate-900 rounded-full"
                      style={{
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                      }}
                      animate={{
                        x: (eyePosition.x * 0.25) + autonomousEyePosition.x,
                        y: (eyePosition.y * 0.25) + autonomousEyePosition.y,
                      }}
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                    >
                      {/* Tiny highlight */}
                      <div className="absolute w-0.5 h-0.5 bg-white rounded-full top-[20%] left-[25%] opacity-80" />
                    </motion.div>
                  )}
                  {animationState === 'celebration' && (
                    <div className="absolute inset-0 flex items-center justify-center text-xs">
                      ✨
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Right Eye */}
              <motion.div
                className="relative"
                animate={{
                  scaleY: isBlinking ? 0.1 : 1,
                  y: isBlinking ? 1 : 0,
                }}
                transition={{ duration: 0.15, ease: 'easeInOut' }}
              >
                {/* Eye White */}
                <div className="relative w-4 h-4 bg-white rounded-full shadow-md" style={{
                  boxShadow: '0 1px 4px rgba(0,0,0,0.25), inset 0 0.5px 1px rgba(255,255,255,0.9)',
                }}>
                  {/* Pupil */}
                  {animationState !== 'celebration' && (
                    <motion.div
                      className="absolute w-2 h-2 bg-slate-900 rounded-full"
                      style={{
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                      }}
                      animate={{
                        x: (eyePosition.x * 0.25) + autonomousEyePosition.x,
                        y: (eyePosition.y * 0.25) + autonomousEyePosition.y,
                      }}
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                    >
                      {/* Tiny highlight */}
                      <div className="absolute w-0.5 h-0.5 bg-white rounded-full top-[20%] left-[25%] opacity-80" />
                    </motion.div>
                  )}
                  {animationState === 'celebration' && (
                    <div className="absolute inset-0 flex items-center justify-center text-xs">
                      ✨
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 sm:bottom-6 sm:right-6 sm:left-auto sm:w-96 sm:max-w-md w-full h-[50vh] max-h-[600px] sm:h-[65vh] sm:rounded-lg rounded-t-2xl pb-safe bg-slate-900/90 backdrop-blur-md border border-accent/20 overflow-hidden flex flex-col z-[60] shadow-2xl shadow-accent/10 animate-fade-in-up">
      <div className="bg-slate-900/50 p-3 sm:p-4 flex items-center justify-between gap-3 shadow-md border-b border-accent/20">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="relative w-7 h-7 flex-shrink-0">
            <svg width="28" height="28" viewBox="0 0 100 100" style={{
              filter: `drop-shadow(0 0 6px ${getModuleColors().primary}40)`,
            }}>
              <polygon
                points="50,15 20,65 80,65"
                fill={getModuleColors().primary}
                opacity="0.7"
                stroke={getModuleColors().primary}
                strokeWidth="2"
              />
              <polygon
                points="50,85 20,35 80,35"
                fill={getModuleColors().secondary}
                opacity="0.6"
                stroke={getModuleColors().secondary}
                strokeWidth="2"
              />
            </svg>
          </div>
          <h3 className="font-bold font-mono text-slate-50 text-sm sm:text-base truncate">AI Practice Coach</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleClearChat}
            className="text-slate-400 hover:text-white transition-all p-2 rounded hover:bg-slate-700/50 touch-target"
            title="Clear Chat"
          >
            <Trash2 size={18} />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="text-slate-300 hover:text-white transition-opacity p-2 flex-shrink-0 rounded hover:bg-slate-700/50 touch-target"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {coachResponses.length === 0 && (
          <div className="text-center mt-8 space-y-2">
            <div className="flex justify-center">
              <Sparkles className="text-accent" size={32} />
            </div>
            <p className="text-slate-400 text-sm">Ask about your practices, motivation, or what to add next.</p>
            <button
              onClick={() => setUseAlternatePrompt(!useAlternatePrompt)}
              className="text-slate-500 hover:text-amber-400 text-xs flex items-center gap-1 mx-auto transition-colors"
              title={useAlternatePrompt ? "Switch to CoachyBoy mode" : "Switch to Canal Sur mode"}
            >
              <span className="text-base">{useAlternatePrompt ? '🎬' : '⚠️'}</span>
              <span className="text-[10px] opacity-70">{useAlternatePrompt ? 'Plató mode active' : 'Click me'}</span>
            </button>
          </div>
        )}
        {coachResponses.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <p className={`inline-block px-3 py-2 rounded-lg max-w-[85%] text-sm shadow ${msg.role === 'user' ? 'bg-blue-600 text-blue-100 rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
              {msg.text}
            </p>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-700 text-slate-200 rounded-lg p-2 px-3 rounded-bl-none">
              <div className="flex items-center space-x-1">
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-accent/20 p-2 sm:p-3 flex gap-2 bg-slate-900/50 backdrop-blur-sm">
        <input
          type="text"
          value={chatMessage}
          onChange={(e) => setChatMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleCoachMessage()}
          placeholder="Ask the coach..."
          className="flex-1 bg-slate-800 text-slate-100 rounded-md px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-accent transition border border-slate-700 min-h-[44px]"
          style={{ fontSize: '16px' }}
          disabled={isLoading}
        />
        <button
          onClick={handleCoachMessage}
          disabled={isLoading}
          className="bg-accent/80 text-white rounded-md px-4 py-3 hover:bg-accent transition disabled:bg-slate-600 disabled:cursor-not-allowed flex-shrink-0 min-w-[48px] min-h-[48px] flex items-center justify-center touch-target"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
