import React, { useState, useEffect, useRef } from 'react';
import { Send, X, Trash2, Sparkles, Bot, Zap, Brain, Heart, Ghost } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CoachMessage, ModuleKey, ModuleInfo, AllPractice } from '../../types.ts';
import { generateCoachResponse, CoachContext } from '../../services/coachChatService.ts';
import { practices } from '../../constants.ts';
import { coachAwarenessService, AwarenessContext } from '../../services/coachAwarenessService.ts';
import {
  detectEasterEggKeyword,
  detectUserIntent,
  parseCoachActions,
  CoachAction,
} from '../../services/coachActionService.ts';
import {
  saveConversationHybrid,
  saveUnlock,
  logAnalyticsEvent,
} from '../../services/coachDatabaseService.ts';
import { typography, effects, theme, buttonSystem } from '../../theme.ts';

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
  onUnlockFlabbergaster?: () => void;
  onNavigateToTab?: (tabId: string) => void;
  onAddPractice?: (practice: AllPractice) => void;
  onOpenWizard?: (wizardId: string) => void;
  onShowCelebration?: () => void;
}

type AnimationState = 'idle' | 'thinking' | 'speaking' | 'alert' | 'celebration' | 'concerned';

export default function AnimatedMerkabaCoach({
  userId,
  practiceStack,
  completedCount,
  completionRate,
  modules,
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
  const [showSuggestionBadge, setShowSuggestionBadge] = useState(false);
  const [currentSuggestion, setCurrentSuggestion] = useState<string | null>(null);
  const [useAlternatePrompt, setUseAlternatePrompt] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const merkabaRef = useRef<HTMLDivElement>(null);
  const suggestionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [coachResponses]);

  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
    };
  }, []);

  // Proactive Awareness System
  useEffect(() => {
    const checkForInterventions = () => {
      if (isOpen || showSuggestionBadge) return;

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
        sessionDuration: 0,
        timeOfDay,
      };

      const intervention = coachAwarenessService.calculateInterventionScore(awarenessContext);

      if (intervention && intervention.score >= 70) {
        showProactiveSuggestion(intervention.suggestedAction.message);
        coachAwarenessService.recordIntervention(intervention.suggestedAction.type, false);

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

    const initialTimeout = setTimeout(checkForInterventions, 10000);
    const intervalId = setInterval(checkForInterventions, 30000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(intervalId);
    };
  }, [isOpen, showSuggestionBadge, currentTab, practiceStack, completedCount, completionRate, modules]);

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

    if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
    suggestionTimeoutRef.current = setTimeout(() => {
      setShowSuggestionBadge(false);
      setCurrentSuggestion(null);
      setAnimationState('idle');
    }, 60000);
  };

  const dismissSuggestion = (recordDismissal: boolean = true) => {
    if (recordDismissal && currentSuggestion) {
      coachAwarenessService.recordDismissal('user_dismissed');
    }
    setShowSuggestionBadge(false);
    setCurrentSuggestion(null);
    setAnimationState('idle');
    if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
  };

  const executeAction = async (action: CoachAction) => {
    await logAnalyticsEvent(userId, 'action_executed', {
      action_type: action.type,
      payload: action.payload,
    });

    switch (action.type) {
      case 'UNLOCK_FLABBERGASTER':
        if (onUnlockFlabbergaster) {
          onUnlockFlabbergaster();
          await saveUnlock(userId, 'easter_egg', 'flabbergaster', 'conversation', { triggered_by: 'keyword_detection' });
          triggerCelebration();
        }
        break;
      case 'NAVIGATE_TO_TAB':
        if (onNavigateToTab && action.payload) onNavigateToTab(action.payload);
        break;
      case 'ADD_PRACTICE':
        if (onAddPractice && action.payload) {
          const practice = Object.values(practices).flat().find(p => p.id === action.payload);
          if (practice) onAddPractice(practice);
        }
        break;
      case 'OPEN_WIZARD':
        if (onOpenWizard && action.payload) onOpenWizard(action.payload);
        break;
      case 'SHOW_CELEBRATION':
        triggerCelebration();
        break;
    }
  };

  const handleCoachMessage = async () => {
    if (!chatMessage.trim() || isLoading) return;

    const userMsg: CoachMessage = { role: 'user', text: chatMessage };

    // Easter Egg Check
    const easterEggDetection = detectEasterEggKeyword(chatMessage);
    if (easterEggDetection) {
      const coachMsg: CoachMessage = { role: 'coach', text: easterEggDetection.response };
      setCoachResponses(prev => [...prev.slice(-(MAX_COACH_MESSAGES - 2)), userMsg, coachMsg]);
      setChatMessage('');
      await executeAction(easterEggDetection.action);
      await saveConversationHybrid(userId, 'coach', easterEggDetection.response, true, easterEggDetection.action.type, easterEggDetection.action.payload);
      return;
    }

    // Intent Check
    const userIntent = detectUserIntent(chatMessage);
    if (userIntent) {
      const responseText = 'One moment...'; 
      const coachMsg: CoachMessage = { role: 'coach', text: responseText };
      setCoachResponses(prev => [...prev.slice(-(MAX_COACH_MESSAGES - 2)), userMsg, coachMsg]);
      setChatMessage('');
      await executeAction(userIntent);
      await saveConversationHybrid(userId, 'coach', responseText, true, userIntent.type, userIntent.payload);
      return;
    }

    // Standard AI Flow
    setCoachResponses(prev => [...prev.slice(-(MAX_COACH_MESSAGES - 1)), userMsg]);
    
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
            timeCommitment: practiceStack.reduce((sum, p) => sum + p.timePerWeek, 0),
            timeIndicator: 'Balanced',
            modules: Object.entries(modules).reduce((acc, [key, mod]) => {
              const count = practiceStack.filter(p => {
                if ('isCustom' in p && p.isCustom) return p.module === key;
                const practiceModule = (Object.keys(practices) as ModuleKey[]).find(mKey =>
                  practices[mKey].some(pr => pr.id === p.id)
                );
                return practiceModule === key;
              }).length;
              acc[key] = { name: mod.name, count };
              return acc;
            }, {} as Record<string, { name: string; count: number }>),
            practiceNotes,
            dailyNotes,
            userProfile,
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
            if (lastMessage?.role === 'coach') return [...prev.slice(0, -1), { ...lastMessage, text: streamedText }];
            else return [...prev, { role: 'coach', text: streamedText }];
          });
        },
        useAlternatePrompt
      );

      if (!result.success) throw new Error(result.error || 'Failed');
      
      const actionParse = parseCoachActions(result.text);
      setCoachResponses(prev => {
        const withResponse = prev.map((msg, i) =>
          (i === prev.length - 1 && msg.role === 'coach')
            ? { ...msg, text: actionParse.cleanedResponse }
            : msg
        );
        return withResponse.slice(-MAX_COACH_MESSAGES);
      });

      if (actionParse.hasAction && actionParse.action) {
        await executeAction(actionParse.action);
        await saveConversationHybrid(userId, 'coach', actionParse.cleanedResponse, true, actionParse.action.type, actionParse.action.payload);
      }

      setAnimationState('speaking');
      setTimeout(() => setAnimationState('idle'), 2000);
    } catch (error) {
      console.error('Coach error:', error);
      setCoachResponses(prev => [...prev, { role: 'coach', text: "I'm having trouble connecting to the field right now." }]);
      setAnimationState('concerned');
    } finally {
      setIsLoading(false);
    }
  };

  // Aesthetic Constants
  const PRIMARY_COLOR = '#fb923c'; // Orange-400
  const SECONDARY_COLOR = '#a855f7'; // Purple-500
  
  if (!isOpen) {
    return (
      <div className="fixed bottom-24 right-4 sm:bottom-10 sm:right-10 z-50 flex items-end gap-4 pointer-events-none">
        
        {/* Modern Toast Suggestion */}
        <AnimatePresence>
          {showSuggestionBadge && currentSuggestion && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              className={`pointer-events-auto max-w-[280px] ${effects.glassDark} border border-amber-500/30 rounded-2xl p-4 ${effects.shadowLarge} relative overflow-hidden group backdrop-blur-2xl`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-purple-500/5 opacity-50" />
              
              <div className="relative flex flex-col gap-2">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 mt-0.5 shrink-0 animate-pulse-slow">
                    <Sparkles size={12} className="text-white" />
                  </div>
                  <p className={`${typography.bodySmall} font-medium text-stone-200 leading-relaxed`}>{currentSuggestion}</p>
                </div>
                
                <div className="flex gap-2 pl-9 mt-1">
                  <button
                    onClick={() => {
                        setIsOpen(true);
                        dismissSuggestion(false);
                    }}
                    className="text-[10px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 px-3 py-1.5 rounded-lg transition-colors border border-amber-500/20 uppercase tracking-widest font-bold"
                  >
                    Connect
                  </button>
                  <button
                    onClick={() => dismissSuggestion(true)}
                    className="text-[10px] text-stone-500 hover:text-stone-300 px-2 py-1.5 transition-colors uppercase tracking-widest font-medium"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* THE AI AVATAR */}
        <motion.button
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto relative group outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 rounded-full"
          whileHover="hover"
          whileTap={{ scale: 0.95 }}
          aria-label="Open AI Assistant"
        >
          {/* External Glow / Aura */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle, ${PRIMARY_COLOR}30 0%, ${SECONDARY_COLOR}00 70%)`,
              filter: 'blur(15px)',
            }}
            animate={{
              scale: animationState === 'thinking' ? [1, 1.2, 1] : [1, 1.1, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: animationState === 'thinking' ? 1 : 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />

          {/* SVG Container */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
            
            {/* 3D Merkaba Wireframe */}
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_8px_rgba(251,146,60,0.5)]">
              <defs>
                <linearGradient id="wireGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={PRIMARY_COLOR} stopOpacity="1" />
                  <stop offset="100%" stopColor={SECONDARY_COLOR} stopOpacity="0.8" />
                </linearGradient>
              </defs>

              {/* Upward Tetrahedron - Counter Clockwise Rotation */}
              <motion.g
                style={{ transformOrigin: '50% 50%' }}
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              >
                <path
                    d="M50 15 L80 65 L20 65 Z"
                    fill="none"
                    stroke="url(#wireGradient)"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    className="opacity-90"
                />
                <path d="M50 15 L50 45 M80 65 L50 45 M20 65 L50 45" stroke={PRIMARY_COLOR} strokeWidth="0.5" strokeOpacity="0.5" />
              </motion.g>

              {/* Downward Tetrahedron - Clockwise Rotation */}
              <motion.g
                style={{ transformOrigin: '50% 50%' }}
                animate={{ rotate: -360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              >
                <path
                    d="M50 85 L20 35 L80 35 Z"
                    fill="none"
                    stroke={SECONDARY_COLOR}
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    className="opacity-80"
                />
                 <path d="M50 85 L50 55 M20 35 L50 55 M80 35 L50 55" stroke={SECONDARY_COLOR} strokeWidth="0.5" strokeOpacity="0.5" />
              </motion.g>
            </svg>

            {/* The "Sentient Core" (Singularity) */}
            <motion.div
                className="absolute w-4 h-4 rounded-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)] z-10"
                animate={{
                    scale: animationState === 'thinking' ? [0.8, 1.3, 0.8] : 
                           animationState === 'speaking' ? [0.9, 1.1, 0.9] : [0.9, 1, 0.9],
                    opacity: animationState === 'thinking' ? [0.8, 1, 0.8] : 0.9,
                    boxShadow: animationState === 'thinking' ? 
                      [`0 0 10px ${PRIMARY_COLOR}`, `0 0 25px ${PRIMARY_COLOR}`, `0 0 10px ${PRIMARY_COLOR}`] : 
                      `0 0 15px rgba(255,255,255,0.8)`
                }}
                transition={{
                    duration: animationState === 'thinking' ? 0.6 : 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />
            
            {/* Interactive "Unlock" Ring on Hover */}
            <motion.div
                className="absolute inset-0 rounded-full border border-amber-500/30"
                initial={{ scale: 0.8, opacity: 0 }}
                variants={{
                    hover: { scale: 1.1, opacity: 1 }
                }}
                transition={{ duration: 0.3 }}
            />
          </div>
        </motion.button>
      </div>
    );
  }

  // OPEN STATE (CHAT WINDOW)
  return (
    <div className={`fixed bottom-0 left-0 right-0 sm:bottom-6 sm:right-6 sm:left-auto sm:w-[420px] sm:max-w-md w-full h-[85vh] sm:h-[700px] max-h-[85vh] sm:rounded-2xl rounded-t-2xl flex flex-col z-[60] bg-neutral-950/90 backdrop-blur-2xl border border-stone-800/60 ${effects.shadowLarge} animate-fade-in-up overflow-hidden`}>
      
      {/* Header */}
      <div className="bg-neutral-900/50 p-4 flex items-center justify-between border-b border-stone-800/60">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8 flex items-center justify-center rounded-lg bg-gradient-to-br from-neutral-800 to-neutral-900 border border-white/10 shadow-inner">
             <Bot size={18} className="text-stone-300 relative z-10" />
          </div>
          <div>
            <h3 className={`${typography.h5} text-stone-100 font-serif tracking-wide`}>Construct</h3>
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${animationState === 'thinking' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'} `} />
              <span className="text-[10px] text-stone-400 uppercase tracking-widest font-medium">
                {animationState === 'thinking' ? 'Syncing...' : 'Field Active'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
            <button
                onClick={handleClearChat}
                className="p-2 text-stone-500 hover:text-red-400 transition-colors rounded-md hover:bg-white/5"
                title="Clear Cache"
            >
                <Trash2 size={16} />
            </button>
            <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-stone-500 hover:text-white transition-colors rounded-md hover:bg-white/10"
            >
                <X size={18} />
            </button>
        </div>
      </div>

      {/* Chat Area */}
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin scrollbar-thumb-stone-800 scrollbar-track-transparent">
        {coachResponses.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-6 opacity-60 space-y-6">
            <div className="w-20 h-20 relative">
                 <motion.div 
                    className="absolute inset-0 border border-stone-700/50 rounded-full"
                    animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 4, repeat: Infinity }}
                 />
                 <motion.div 
                    className="absolute inset-2 border border-stone-600/50 rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    style={{ borderStyle: 'dashed' }}
                 />
                 <div className="absolute inset-0 flex items-center justify-center">
                    <Brain className="text-stone-500" size={24} />
                 </div>
            </div>
            <div>
                <p className={`${typography.body} text-stone-300 mb-2`}>How can I support your practice?</p>
                <p className={`${typography.caption} text-stone-500 max-w-[240px] leading-relaxed mx-auto`}>
                    I can analyze your streaks, suggest shadow work, or guide you through the AQAL model.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-2 w-full max-w-xs pt-4">
              {[
                { icon: Zap, label: 'Energy', cmd: 'Analyze my stack' },
                { icon: Ghost, label: 'Shadow', cmd: 'Suggest a shadow practice' },
                { icon: Heart, label: 'Deepen', cmd: 'How do I deepen Jhana?' },
                { icon: Sparkles, label: 'Evolve', cmd: 'Give me a challenge' },
              ].map((item, i) => (
                <button
                  key={i}
                  onClick={() => setChatMessage(item.cmd)}
                  className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-stone-900/50 border border-stone-800 hover:border-stone-600 hover:bg-stone-800 transition-all group"
                >
                  <item.icon size={16} className="text-stone-500 group-hover:text-stone-200 transition-colors" />
                  <span className="text-[10px] text-stone-400 group-hover:text-stone-300 uppercase tracking-widest font-bold">{item.label}</span>
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setUseAlternatePrompt(!useAlternatePrompt)}
              className="text-stone-600 hover:text-amber-500/60 text-[10px] flex items-center gap-1 mx-auto transition-colors uppercase tracking-widest mt-4 font-bold"
            >
              {useAlternatePrompt ? 'Normal Mode' : 'Alternate Tuning'}
            </button>
          </div>
        )}
        
        {coachResponses.map((msg, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={idx} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
              <div className={`
                px-4 py-3 text-sm leading-relaxed shadow-sm
                ${msg.role === 'user' 
                  ? 'bg-stone-800/80 text-stone-100 rounded-2xl rounded-tr-sm border border-stone-700/50 backdrop-blur-sm' 
                  : 'bg-transparent text-stone-300 border-l-2 border-stone-600 pl-4'}
              `}>
                {msg.text}
              </div>
              {msg.role === 'coach' && <span className="text-[10px] text-stone-600 mt-1 uppercase tracking-widest pl-4 font-bold">Construct</span>}
            </div>
          </motion.div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start pl-4 border-l-2 border-stone-700/50 py-2">
             <div className="flex gap-1.5">
                <motion.div className="w-1.5 h-1.5 bg-stone-500 rounded-full" animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity, delay: 0 }} />
                <motion.div className="w-1.5 h-1.5 bg-stone-500 rounded-full" animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity, delay: 0.2 }} />
                <motion.div className="w-1.5 h-1.5 bg-stone-500 rounded-full" animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity, delay: 0.4 }} />
             </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-neutral-900/80 backdrop-blur-xl border-t border-stone-800/60 rounded-b-2xl">
        <div className="relative flex items-center">
          <input
            type="text"
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCoachMessage()}
            placeholder="Input command..."
            className="w-full bg-stone-950/50 text-stone-200 placeholder-stone-600 text-sm px-4 py-3.5 rounded-xl border border-stone-800 focus:border-stone-500 focus:ring-0 transition-all pr-12 font-mono"
            disabled={isLoading}
          />
          <button 
            onClick={handleCoachMessage} 
            disabled={isLoading || !chatMessage.trim()} 
            className="absolute right-2 p-2 bg-stone-800 hover:bg-stone-700 text-amber-500 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-stone-700 shadow-lg"
            aria-label="Send"
          >
            {isLoading ? <div className="w-4 h-4 border-2 border-stone-500 border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}