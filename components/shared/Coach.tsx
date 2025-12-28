
import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, ChevronsDown, Sparkles } from 'lucide-react';
import { CoachMessage, Practice, ModuleKey, ModuleInfo, AllPractice } from '../../types.ts';
import { practices } from '../../constants.ts';
import { MerkabaIcon } from './MerkabaIcon.tsx';
import { generateCoachResponse, CoachContext, AppStructure } from '../../services/coachChatService.ts';

interface CoachProps {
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
}

interface SuggestedPractice {
  id: string;
  name: string;
  reason: string;
  similarity: number;
}

interface CoachAPIResponse {
  response: string;
  suggestedPractices?: SuggestedPractice[];
  relevantInsights?: string[];
  userContext?: {
    developmentalStage?: string;
    attachmentStyle?: string;
    identifiedBiases?: string[];
  };
}

export default function Coach({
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
}: CoachProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [coachResponses, setCoachResponses] = useState<CoachMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedPractices, setSuggestedPractices] = useState<SuggestedPractice[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [coachResponses]);

  const handleCoachMessage = async () => {
    if (!chatMessage.trim() || isLoading) return;

    const userMsg: CoachMessage = { role: 'user', text: chatMessage };
    setCoachResponses(prev => [...prev, userMsg]);
    const currentMessage = chatMessage;
    setChatMessage('');
    setIsLoading(true);
    setShowSuggestions(false);

    try {
      const today = new Date().toISOString().split('T')[0];

      // Calculate module breakdown
      const moduleBreakdown = Object.entries(modules).reduce((acc, [key, mod]) => {
        const count = practiceStack.filter(p => {
          if ('isCustom' in p && p.isCustom) {
            return p.module === key;
          }
          const practiceModule = (Object.keys(practices) as ModuleKey[]).find(mKey =>
            practices[mKey].some(pr => pr.id === p.id)
          );
          return practiceModule === key;
        }).length;
        if (count > 0) {
          acc[key] = { name: mod.name, count };
        }
        return acc;
      }, {} as Record<string, { name: string; count: number }>);

      // Build context for coach service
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
        modules: moduleBreakdown,
        practiceNotes,
        dailyNotes,
        userProfile,
        appStructure: {
          overview: 'AOS (Aura Operating System) is an Integral Life Practice platform combining 4 modules (Body/Mind/Spirit/Shadow) with 23+ wizards, 15+ tabs, AI coaching, and developmental frameworks',
          tabs: {
            dashboard: 'Daily overview with practice completion tracking, quick access to wizards, and progress indicators',
            stack: 'Your active practice list - add, remove, customize practices from 100+ options across all modules',
            browse: 'Discover practices by module (Body/Mind/Spirit/Shadow) with detailed descriptions, evidence, and time commitments',
            tracker: 'Daily practice completion logging with calendar view and completion history',
            streaks: 'Consistency tracking showing current streaks and longest streaks for each practice',
            recommendations: 'AI-powered practice suggestions based on your history, gaps, and developmental needs',
            aqal: 'AQAL (All Quadrants All Levels) analysis - understand your development across Ken Wilber\'s integral framework',
            mindTools: 'Cognitive tools: 8 Zones of Consciousness, Bias Detective, Kegan Assessment, perspective shifting',
            shadowTools: '3-2-1 Process, IFS (Internal Family Systems), shadow integration, polarity mapping, bias detection',
            bodyTools: 'Somatic practices: Body Architect, Bioenergetics, workout generation, nutrition, movement patterns',
            spiritTools: 'Spiritual practices: Jhana meditation tracking, transcendent experiences, consciousness work',
            library: 'Searchable database of all 100+ practices with filtering by module, difficulty, time, and ROI',
            journal: 'Integrated insights from wizard sessions - patterns detected, shadow work suggestions, growth tracking',
            quiz: 'ILP Knowledge Quiz to test understanding of integral theory, practices, and developmental frameworks',
            journey: 'Onboarding journey explaining the platform, modules, and how to start your integral practice',
            aqalLearning: 'Deep dive into AQAL theory - quadrants, levels, lines, states, and types explained',
            outro: 'Export your practice data, generate reports, and review your integral development journey',
          },
          wizards: {
            shadowWork: {
              'threeTwoOne': '3-2-1 Process - Shadow integration: Face It (3rd person), Talk To It (2nd person), Be It (1st person) for reclaiming projections',
              'ifs': 'Internal Family Systems - Dialogue with your parts (protectors, exiles, self) to heal internal conflicts',
              'biasDetective': 'Bias Detective - Analyze decisions for cognitive biases (confirmation, sunk cost, availability, etc.) with scenario generation',
              'biasFinder': 'Bias Finder - Quick bias detection tool for everyday decisions and thought patterns',
              'subjectObject': 'Subject-Object Interview - Explore what you\'re subject to vs. can reflect on (Kegan\'s developmental stages)',
              'perspectiveShifter': 'Perspective Shifter - Practice taking multiple viewpoints on situations (1st/2nd/3rd person, interior/exterior)',
              'polarityMapper': 'Polarity Mapper - Map competing values/polarities and find integration rather than compromise',
              'memoryRecon': 'Memory Reconsolidation - Guided process to update emotional memories and release trauma patterns',
              'bigMind': 'Big Mind Process - Voice dialogue exploring different aspects of self (controller, seeker, wounded child, etc.)',
            },
            mind: {
              'kegan': 'Kegan Assessment - Determine your center of gravity across 5 developmental stages (Impulsive → Socialized → Self-Authoring → Self-Transforming)',
              'eightZones': '8 Zones of Consciousness - Explore Timothy Leary\'s 8 neurological circuits from survival to non-dual awareness',
              'contextAI': 'Context AI Root Cause - Deep analysis of problems using AI to identify root causes and systemic patterns',
              'meditation': 'Meditation Finder - Get personalized meditation recommendations based on your goals and experience',
            },
            body: {
              'bodyArchitect': 'Integral Body Architect - Comprehensive body optimization: movement, nutrition, sleep, recovery',
              'bioenergetics': 'Bioenergetics - Wilhelm Reich\'s character structure analysis and somatic release exercises',
              'workoutArchitect': 'Dynamic Workout Architect - AI-generated workouts based on your goals, equipment, and time',
              'somatic': 'Somatic Practice Generator - Create custom embodied practices for emotional release and body awareness',
            },
            spirit: {
              'jhana': 'Jhana Tracker - Track meditative absorption states (1st-8th jhanas) with detailed factor analysis',
              'attachmentAssessment': 'Attachment Assessment - ECR-R questionnaire to identify your attachment style and get practice recommendations',
              'relational': 'Relational Pattern Chatbot - Explore relationship dynamics and attachment patterns through AI dialogue',
            },
            developmental: {
              'roleAlignment': 'Role Alignment - Examine your life roles (parent, professional, friend) and align them with your values',
              'immunityToChange': 'Immunity to Change - Kegan & Lahey\'s process for uncovering hidden commitments blocking your growth',
              'adaptiveCycle': 'Adaptive Cycle Wizard - Navigate change using Holling\'s adaptive cycle: Growth → Conservation → Release → Reorganization',
            },
            visualization: {
              'consciousnessGraph': 'Consciousness Graph - Interactive D3 visualization of your consciousness development and practice patterns',
            },
          },
          modules: {
            body: 'Physical practices: exercise (strength, cardio, flexibility), nutrition, sleep optimization, cold/heat exposure, breathwork, somatic experiencing',
            mind: 'Cognitive practices: meditation, mindfulness, learning systems, decision-making frameworks, bias detection, perspective-taking, developmental assessment',
            spirit: 'Spiritual practices: jhana meditation, non-dual awareness, transcendent experiences, meaning-making, purpose exploration, consciousness work',
            shadow: 'Shadow work: 3-2-1 process, IFS dialogue, trauma processing, bias detection, projection reclamation, polarity integration, memory reconsolidation',
          },
          frameworks: {
            wilberAQAL: 'All Quadrants All Levels - 4 quadrants (I/We/It/Its = Interior-Individual/Interior-Collective/Exterior-Individual/Exterior-Collective) × developmental levels',
            wilberStages: 'Developmental stages: Archaic → Magic → Mythic → Rational → Pluralistic → Integral → Super-Integral (each transcends and includes previous)',
            learyCircuits: '8 neurological circuits: C1-Survival → C2-Emotional → C3-Semantic → C4-Social → C5-Somatic → C6-Metaprogramming → C7-Archetypal → C8-Non-Dual',
            keganStages: 'Subject-Object Theory: Impulsive (2) → Imperial (2) → Socialized (3) → Self-Authoring (4) → Self-Transforming (5) - what you\'re subject to becomes object',
            attachmentTheory: 'Attachment styles: Secure, Anxious-Preoccupied, Dismissive-Avoidant, Fearful-Avoidant - based on ECR-R (anxiety × avoidance dimensions)',
            ifs: 'Internal Family Systems: Self + Parts (Managers, Firefighters, Exiles) - all parts have positive intent, no bad parts',
            jhanas: 'Buddhist meditative absorptions: 1st-4th jhanas (form realm) with factors: applied attention, sustained attention, joy, happiness, equanimity + 5th-8th (formless)',
          },
          dataModel: {
            storage: 'All data stored in localStorage with aura-* keys - practiceStack, completionHistory, wizard sessions, drafts, integrated insights',
            wizardSessions: 'Each wizard saves completed sessions to history (history321, historyIFS, etc.) and can have drafts (draft321, draftIFS, etc.)',
            integratedInsights: 'AI detects patterns across wizard sessions and suggests relevant shadow work or practices - displayed in Journal tab',
            practiceCustomization: 'Every practice can be customized with AI-generated personalized instructions based on your situation',
          },
          aiIntegration: {
            primaryModel: 'DeepSeek v3.2 via OpenRouter for coaching (this chat)',
            geminiFlash: 'Gemini 2.5 Flash for quick generations (practice explanations, recommendations, wizard analysis)',
            geminiPro: 'Gemini 2.5 Pro for complex tasks (AQAL reports, pattern detection, structured data generation)',
            intelligenceHub: 'Grok 4.1 + Gemini fallback for high-confidence guidance with 24h caching',
            capabilities: 'Text generation, JSON schema output, streaming responses, practice recommendations, bias analysis, developmental assessment',
          },
          userGuidance: {
            gettingStarted: '1) Take the Journey tour to understand the platform, 2) Add 3-5 practices to your Stack from Browse, 3) Use Tracker to log completions daily, 4) Try a wizard to explore deeper (start with Bias Detective or 3-2-1)',
            dailyWorkflow: 'Dashboard → see today\'s practices → complete them → log in Tracker → check Streaks for motivation → explore Recommendations for growth areas',
            wizardWorkflow: 'Wizards are step-by-step guided experiences - they save drafts automatically, generate insights, and create entries in your Journal for pattern tracking',
            developmentalTracking: 'Use AQAL tab to see your integral development, Kegan Assessment for cognitive stage, Attachment Assessment for relational patterns, Journal for growth over time',
          },
        },
      };

      // Stream the coach's response
      let streamedText = '';
      const coachMessageIndex = coachResponses.length + 1;

      const result = await generateCoachResponse(
        context,
        currentMessage,
        coachResponses,
        (chunk) => {
          streamedText += chunk;
          // Update the UI with streaming chunks
          setCoachResponses(prev => {
            if (prev.length === 0) {
              // Create a new coach message if list is empty
              return [
                { role: 'coach', text: streamedText }
              ];
            }
            const lastMessage = prev[prev.length - 1];

            if (lastMessage?.role === 'coach') {
              // Update existing coach message
              return [
                ...prev.slice(0, -1),
                { ...lastMessage, text: streamedText }
              ];
            } else {
              // Create a new coach message
              return [
                ...prev,
                { role: 'coach', text: streamedText }
              ];
            }
          });
        }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to generate response');
      }

      // Ensure final message is set
      setCoachResponses(prev => {
        if (prev.length === 0) {
          return [
            { role: 'coach', text: result.text }
          ];
        }
        const lastMessage = prev[prev.length - 1];
        if (lastMessage?.role === 'coach') {
          return [
            ...prev.slice(0, -1),
            { ...lastMessage, text: result.text }
          ];
        } else {
          return [
            ...prev,
            { role: 'coach', text: result.text }
          ];
        }
      });
    } catch (error) {
      console.error('Coach error:', error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      // Add error message
      setCoachResponses(prev => [
        ...prev,
        {
          role: 'coach',
          text: `Sorry, I'm having trouble connecting. ${errorMessage}`
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-slate-800/60 backdrop-blur-md btn-luminous text-accent rounded-full flex items-center justify-center shadow-2xl z-50 animate-fade-in-up hover:scale-110 transition-all active:scale-95 no-mobile-padding touch-target"
        style={{ width: '56px', height: '56px', minWidth: '56px', minHeight: '56px', padding: 0 }}
        aria-label="Open AI Coach"
      >
        <MessageCircle size={28} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 sm:bottom-6 sm:right-6 sm:left-auto sm:w-96 sm:max-w-md w-full h-[40vh] max-h-[500px] sm:h-[60vh] sm:rounded-lg rounded-t-2xl pb-safe bg-slate-900/70 backdrop-blur-md border border-accent/20 overflow-hidden flex flex-col z-50 shadow-2xl shadow-accent/10 animate-fade-in-up">
      <div className="bg-slate-900/50 p-3 sm:p-4 flex items-center justify-between gap-3 shadow-md border-b border-accent/20">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <MerkabaIcon size={18} className="text-accent flex-shrink-0" />
            <h3 className="font-bold font-mono text-slate-50 text-sm sm:text-base truncate">AI Practice Coach</h3>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-slate-300 hover:text-white transition-opacity p-2 flex-shrink-0 rounded hover:bg-slate-700/50 touch-target">
            <X size={18} />
        </button>
      </div>

      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {coachResponses.length === 0 && (
          <div className="text-center mt-8 space-y-2">
            <div className="flex justify-center">
              <Sparkles className="text-accent" size={32} />
            </div>
            <p className="text-slate-400 text-sm">Ask about your practices, motivation, or what to add next.</p>
            <p className="text-slate-500 text-xs">Powered by DeepSeek v3.2 via OpenRouter</p>
          </div>
        )}
        {coachResponses.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <p className={`inline-block px-3 py-2 rounded-lg max-w-[85%] text-sm shadow ${msg.role === 'user' ? 'bg-blue-600 text-blue-100 rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
              {msg.text}
            </p>
          </div>
        ))}
        {showSuggestions && suggestedPractices.length > 0 && (
          <div className="bg-slate-800/50 border border-accent/30 rounded-lg p-3 space-y-2">
            <p className="text-xs text-accent font-semibold flex items-center gap-1">
              <Sparkles size={12} />
              Relevant Practices (from vector search)
            </p>
            <div className="space-y-2">
              {suggestedPractices.slice(0, 3).map((practice, idx) => (
                <div key={idx} className="bg-slate-700/50 rounded p-2 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-200 font-medium">{practice.name}</span>
                    <span className="text-accent text-[10px]">{(practice.similarity * 100).toFixed(0)}% match</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">{practice.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}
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
          className="flex-1 bg-slate-800 text-slate-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent transition border border-slate-700"
          disabled={isLoading}
        />
        <button onClick={handleCoachMessage} disabled={isLoading} className="bg-accent/80 text-white rounded-md px-2.5 sm:px-3 py-2 hover:bg-accent transition disabled:bg-slate-600 disabled:cursor-not-allowed flex-shrink-0 touch-target">
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}