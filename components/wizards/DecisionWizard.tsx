import React, { useState, useEffect, useCallback } from 'react';
import { X, ArrowLeft, ArrowRight, CheckCircle, Plus, Sparkles, Lightbulb } from 'lucide-react';
import { IntegratedInsight } from '../../types.ts';
import { callGrokThenAIJson } from '../../services/aiService.ts';
import { generateInsightFromSession } from '../../services/insightGenerator.ts';
import { practices } from '../../constants.ts';

// ============================================================
// TYPES
// ============================================================

interface DecisionAnalysis {
  synthesis: string;
  integralFraming: string;
  contemplations: string[];
  closing: string;
}

interface DecisionSession {
  id: string;
  date: string;
  linkedInsightId?: string;

  // Phase 1: Input
  topic: string;

  // Phase 2: Generated options (from LLM)
  motivationsOptions: string[];
  challengesOptions: string[];
  advantagesOptions: string[];

  // Phase 3: User selections (includes custom entries)
  selectedMotivations: string[];
  selectedChallenges: string[];
  selectedAdvantages: string[];

  // Phase 4: Results
  analysis?: DecisionAnalysis;

  // Status tracking
  status: 'input' | 'generating' | 'quiz' | 'analyzing' | 'complete' | 'error';
  error?: string;
}

type MCQCategory = 'motivations' | 'challenges' | 'advantages';

interface DecisionWizardProps {
  onClose: () => void;
  onSave: (session: DecisionSession, insight?: IntegratedInsight) => void;
  session: DecisionSession | null;
  userId: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
}

// ============================================================
// CONSTANTS
// ============================================================

const CATEGORY_CONFIG: Record<MCQCategory, { title: string; question: string; icon: React.ReactNode }> = {
  motivations: {
    title: 'Step 1: Motivations',
    question: 'What is motivating you to consider this change?',
    icon: <Sparkles size={20} className="text-amber-400" />,
  },
  challenges: {
    title: 'Step 2: Challenges',
    question: 'What challenges or concerns do you foresee?',
    icon: <Lightbulb size={20} className="text-teal-400" />,
  },
  advantages: {
    title: 'Step 3: Desired Benefits',
    question: 'What benefits are you hoping to gain?',
    icon: <CheckCircle size={20} className="text-green-400" />,
  },
};

const MCQ_STEPS: MCQCategory[] = ['motivations', 'challenges', 'advantages'];

// ============================================================
// LLM PROMPTS
// ============================================================

const generateOptionsPrompt = (topic: string): string => `
You are a thoughtful life coach helping someone explore a personal decision.

USER'S SITUATION:
"${topic}"

Generate personalized multiple-choice options for THREE categories. Each option should feel relevant to their specific situation, not generic.

Use archetype-based thinking to create nuanced options:
- Passion Pursuer (meaning, dreams, purpose)
- Stability Seeker (security, predictability, safety)
- Growth Seeker (learning, challenge, development)
- Freedom Seeker (autonomy, flexibility, independence)
- Connection Seeker (relationships, community, belonging)
- Balance Seeker (health, harmony, integration)

RESPOND WITH VALID JSON ONLY:
{
  "motivations": [
    "6-7 options answering: What is motivating you to consider this change?"
  ],
  "challenges": [
    "6-7 options answering: What challenges or concerns do you foresee?"
  ],
  "advantages": [
    "6-7 options answering: What benefits are you hoping to gain?"
  ]
}

GUIDELINES:
- Each option should be 8-15 words
- Make options specific to their situation, not generic life advice
- Include both practical and emotional dimensions
- Order from most likely to resonate to least
`;

const generateAnalysisPrompt = (
  topic: string,
  motivations: string[],
  challenges: string[],
  advantages: string[]
): string => `
You are a wise, non-prescriptive guide helping someone reflect on a life decision.

USER'S SITUATION:
"${topic}"

THEIR SELECTED MOTIVATIONS:
${motivations.map(m => `• ${m}`).join('\n')}

THEIR SELECTED CHALLENGES:
${challenges.map(c => `• ${c}`).join('\n')}

THEIR DESIRED ADVANTAGES:
${advantages.map(a => `• ${a}`).join('\n')}

Generate a reflective analysis using Integral Life Practice principles. Be warm, insightful, and empowering—never prescriptive.

RESPOND WITH VALID JSON ONLY:
{
  "synthesis": "2-3 sentences (40 words max) identifying the dominant themes and patterns across their selections.",
  "integralFraming": "2-3 sentences (40 words max) offering a holistic observation. Example: 'You're balancing your desire for purpose with the practical need for stability...'",
  "contemplations": [
    "First reflective question to sit with (not advice)",
    "Second reflective question exploring a different angle"
  ],
  "closing": "A single warm, empowering sentence acknowledging their inner wisdom. Must convey: the final decision is theirs alone."
}

GUIDELINES:
- Total response: UNDER 150 words across all fields
- Use "you" language, present tense
- Notice tensions/paradoxes without trying to resolve them
- Contemplations should be genuine questions, not disguised advice
- Honor that they already know their answer somewhere inside
`;

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function DecisionWizard({
  onClose,
  onSave,
  session: draft,
  userId,
  insightContext,
  markInsightAsAddressed,
}: DecisionWizardProps) {
  // ----- Session State -----
  const [session, setSession] = useState<DecisionSession>(draft || {
    id: `decision-${Date.now()}`,
    date: new Date().toISOString(),
    linkedInsightId: insightContext?.id,
    topic: '',
    motivationsOptions: [],
    challengesOptions: [],
    advantagesOptions: [],
    selectedMotivations: [],
    selectedChallenges: [],
    selectedAdvantages: [],
    status: 'input',
  });

  // ----- Quiz Navigation -----
  const [mcqStepIndex, setMcqStepIndex] = useState(0);

  // ----- Custom "Other" inputs -----
  const [customInputs, setCustomInputs] = useState<Record<MCQCategory, string>>({
    motivations: '',
    challenges: '',
    advantages: '',
  });

  const [showCustomInput, setShowCustomInput] = useState<Record<MCQCategory, boolean>>({
    motivations: false,
    challenges: false,
    advantages: false,
  });

  // ============================================================
  // LLM CALLS
  // ============================================================

  const generateOptions = useCallback(async () => {
    setSession(prev => ({ ...prev, status: 'generating' }));

    try {
      const prompt = generateOptionsPrompt(session.topic);
      const response = await callGrokThenAIJson<{
        motivations: string[];
        challenges: string[];
        advantages: string[];
      }>('DecisionWizard', prompt);

      setSession(prev => ({
        ...prev,
        motivationsOptions: response.motivations || [],
        challengesOptions: response.challenges || [],
        advantagesOptions: response.advantages || [],
        status: 'quiz',
      }));
    } catch (error) {
      console.error('[DecisionWizard] Failed to generate options:', error);
      setSession(prev => ({
        ...prev,
        status: 'error',
        error: 'Failed to generate questions. Please try again.',
      }));
    }
  }, [session.topic]);

  const generateAnalysis = useCallback(async () => {
    setSession(prev => ({ ...prev, status: 'analyzing' }));

    try {
      const prompt = generateAnalysisPrompt(
        session.topic,
        session.selectedMotivations,
        session.selectedChallenges,
        session.selectedAdvantages
      );

      const analysis = await callGrokThenAIJson<DecisionAnalysis>(
        'DecisionWizard',
        prompt
      );

      const completedSession: DecisionSession = {
        ...session,
        analysis,
        status: 'complete',
      };

      setSession(completedSession);

      // Generate IntegratedInsight
      await generateInsight(completedSession);
    } catch (error) {
      console.error('[DecisionWizard] Failed to generate analysis:', error);
      setSession(prev => ({
        ...prev,
        status: 'error',
        error: 'Failed to generate analysis. Please try again.',
      }));
    }
  }, [session]);

  const generateInsight = async (completedSession: DecisionSession) => {
    if (!completedSession.analysis) return;

    try {
      const allPractices = Object.values(practices).flat().map(p => ({
        id: p.id,
        name: p.name,
        category: 'Mind',
      }));

      const sessionReport = `
Decision Topic: ${completedSession.topic}

Selected Motivations:
${completedSession.selectedMotivations.map(m => `• ${m}`).join('\n')}

Selected Challenges:
${completedSession.selectedChallenges.map(c => `• ${c}`).join('\n')}

Desired Benefits:
${completedSession.selectedAdvantages.map(a => `• ${a}`).join('\n')}

Analysis:
${completedSession.analysis.synthesis}
${completedSession.analysis.integralFraming}
      `.trim();

      const insight = await generateInsightFromSession({
        wizardType: 'Decision Wizard' as any, // Will add to type enum
        sessionId: completedSession.id,
        sessionName: `Decision: ${completedSession.topic.slice(0, 50)}...`,
        sessionReport,
        sessionSummary: completedSession.analysis.synthesis,
        userId,
        availablePractices: allPractices,
        dataContext: {
          totalSessions: 1,
          sessionsInLastWeek: 1,
          existingInsights: 0,
        },
      });

      onSave(completedSession, insight);

      if (completedSession.linkedInsightId && markInsightAsAddressed) {
        markInsightAsAddressed(completedSession.linkedInsightId, 'Decision Wizard', completedSession.id);
      }
    } catch (error: any) {
      // Check if this is a policy skip error
      if (error?.message?.startsWith('POLICY_SKIP')) {
        console.log('[DecisionWizard] Insight generation skipped by policy:', error.message);
        // Still save the session, just without insight
        onSave(completedSession);
      } else {
        console.error('[DecisionWizard] Failed to generate insight:', error);
        // Still save the session even if insight generation fails
        onSave(completedSession);
      }
    }
  };

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleTopicChange = (text: string) => {
    setSession(prev => ({ ...prev, topic: text }));
  };

  const handleToggleOption = (category: MCQCategory, option: string) => {
    const key = `selected${category.charAt(0).toUpperCase() + category.slice(1)}` as
      | 'selectedMotivations'
      | 'selectedChallenges'
      | 'selectedAdvantages';

    setSession(prev => {
      const current = prev[key];
      const updated = current.includes(option)
        ? current.filter(o => o !== option)
        : [...current, option];
      return { ...prev, [key]: updated };
    });
  };

  const handleAddCustom = (category: MCQCategory) => {
    const value = customInputs[category].trim();
    if (!value) return;

    const customOption = `My own: ${value}`;

    // Add to options and auto-select
    const optionsKey = `${category}Options` as
      | 'motivationsOptions'
      | 'challengesOptions'
      | 'advantagesOptions';
    const selectedKey = `selected${category.charAt(0).toUpperCase() + category.slice(1)}` as
      | 'selectedMotivations'
      | 'selectedChallenges'
      | 'selectedAdvantages';

    setSession(prev => ({
      ...prev,
      [optionsKey]: [...prev[optionsKey], customOption],
      [selectedKey]: [...prev[selectedKey], customOption],
    }));

    setCustomInputs(prev => ({ ...prev, [category]: '' }));
    setShowCustomInput(prev => ({ ...prev, [category]: false }));
  };

  const handleNextMCQStep = () => {
    if (mcqStepIndex < MCQ_STEPS.length - 1) {
      setMcqStepIndex(prev => prev + 1);
    } else {
      generateAnalysis();
    }
  };

  const handlePrevMCQStep = () => {
    if (mcqStepIndex > 0) {
      setMcqStepIndex(prev => prev - 1);
    }
  };

  // ============================================================
  // COMPUTED VALUES
  // ============================================================

  const currentCategory = MCQ_STEPS[mcqStepIndex];
  const currentOptions = session[`${currentCategory}Options`] as string[];
  const currentSelected = session[
    `selected${currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1)}`
  ] as string[];

  const currentStep =
    session.status === 'input' || session.status === 'generating'
      ? 1
      : session.status === 'quiz'
      ? 2 + mcqStepIndex
      : session.status === 'analyzing' || session.status === 'complete'
      ? 5
      : 1;

  const canProceedMCQ = currentSelected.length > 0;

  // ============================================================
  // RENDER: Topic Input Step
  // ============================================================

  const renderTopicInput = () => (
    <div className="space-y-4 sm:space-y-6">
      {insightContext && (
        <div className="bg-amber-900/10 border border-amber-500/20 rounded-xl sm:rounded-2xl p-3 sm:p-5">
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-amber-500/60 font-bold mb-1">
            Linked Insight
          </p>
          <p className="text-xs sm:text-sm text-stone-200 leading-relaxed font-serif italic">
            "{insightContext.detectedPattern}"
          </p>
        </div>
      )}

      <div>
        <h2 className="text-lg sm:text-2xl font-bold text-slate-100 mb-2">What's on your mind?</h2>
        <p className="text-sm sm:text-base text-slate-400 mb-4 sm:mb-6">
          Describe the decision or transition you're considering. Be as specific as you like.
        </p>

        <textarea
          value={session.topic}
          onChange={(e) => handleTopicChange(e.target.value)}
          placeholder="e.g., I'm 40 and considering a career change to nursing..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 sm:p-4 text-sm sm:text-base text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={5}
          disabled={session.status === 'generating'}
        />
      </div>

      <button
        onClick={generateOptions}
        disabled={!session.topic.trim() || session.status === 'generating'}
        className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold py-2.5 sm:py-3 px-4 sm:px-6 rounded-xl transition flex items-center justify-center gap-2 text-sm sm:text-base"
      >
        {session.status === 'generating' ? (
          <>
            <div className="animate-spin h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent rounded-full" />
            <span className="hidden sm:inline">Generating Questions...</span>
            <span className="sm:hidden">Generating...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Generate My Questions</span>
            <span className="sm:hidden">Generate Questions</span>
          </>
        )}
      </button>
    </div>
  );

  // ============================================================
  // RENDER: MCQ Step
  // ============================================================

  const renderMCQStep = () => {
    const config = CATEGORY_CONFIG[currentCategory];

    return (
      <div className="space-y-4 sm:space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {config.icon}
            <h2 className="text-base sm:text-xl font-bold text-slate-100">{config.title}</h2>
          </div>
          <p className="text-sm sm:text-lg text-slate-300 mb-2">{config.question}</p>
          <p className="text-xs sm:text-sm text-slate-500">Select all that apply</p>
        </div>

        <div className="space-y-2 sm:space-y-3 max-h-[50vh] overflow-y-auto pr-1 sm:pr-2">
          {currentOptions.map((option, index) => {
            const isSelected = currentSelected.includes(option);
            const isCustom = option.startsWith('My own: ');

            return (
              <button
                key={index}
                onClick={() => handleToggleOption(currentCategory, option)}
                className={`w-full text-left flex items-start gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 transition-all ${
                  isSelected
                    ? 'bg-teal-500/10 border-teal-500 shadow-lg'
                    : 'bg-slate-900/40 border-slate-700 hover:border-slate-600'
                }`}
              >
                <div
                  className={`flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-teal-600 border-teal-600'
                      : 'border-slate-600'
                  }`}
                >
                  {isSelected && <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-white" />}
                </div>
                <span className={`flex-1 text-xs sm:text-sm leading-relaxed min-w-0 break-words ${
                  isSelected ? 'text-slate-100 font-medium' : 'text-slate-300'
                } ${isCustom ? 'italic' : ''}`}>
                  {option}
                </span>
              </button>
            );
          })}

          {/* Add Custom Option */}
          {!showCustomInput[currentCategory] ? (
            <button
              onClick={() => setShowCustomInput(prev => ({ ...prev, [currentCategory]: true }))}
              className="w-full flex items-center gap-2 p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 border-dashed border-slate-700 hover:border-teal-500/50 bg-slate-900/20 hover:bg-slate-900/40 text-slate-400 hover:text-teal-400 transition-all"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs sm:text-sm font-medium">Add Your Own</span>
            </button>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={customInputs[currentCategory]}
                onChange={(e) => setCustomInputs(prev => ({ ...prev, [currentCategory]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddCustom(currentCategory);
                  if (e.key === 'Escape') setShowCustomInput(prev => ({ ...prev, [currentCategory]: false }));
                }}
                placeholder="Type your own reason..."
                className="flex-1 bg-slate-900 border border-teal-500 rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <button
                onClick={() => handleAddCustom(currentCategory)}
                disabled={!customInputs[currentCategory].trim()}
                className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition text-xs sm:text-sm"
              >
                Add
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ============================================================
  // RENDER: Analysis Result
  // ============================================================

  const renderAnalysisResult = () => {
    if (!session.analysis) return null;

    return (
      <div className="space-y-4 sm:space-y-6 max-h-[60vh] overflow-y-auto pr-1 sm:pr-2">
        <div>
          <h2 className="text-lg sm:text-2xl font-bold text-slate-100 mb-3 sm:mb-4 text-center">Your Reflection</h2>
        </div>

        {/* Original Topic */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg sm:rounded-xl p-3 sm:p-4">
          <p className="text-[9px] sm:text-xs uppercase tracking-widest text-slate-500 font-bold mb-2">Your Situation</p>
          <p className="text-xs sm:text-sm text-slate-300 italic break-words">"{session.topic}"</p>
        </div>

        {/* Synthesis */}
        <div>
          <p className="text-[9px] sm:text-xs uppercase tracking-widest text-teal-400 font-bold mb-2">What Emerged</p>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{session.analysis.synthesis}</p>
        </div>

        {/* Integral Framing */}
        <div>
          <p className="text-[9px] sm:text-xs uppercase tracking-widest text-purple-400 font-bold mb-2">A Deeper View</p>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{session.analysis.integralFraming}</p>
        </div>

        {/* Contemplations */}
        <div>
          <p className="text-[9px] sm:text-xs uppercase tracking-widest text-amber-400 font-bold mb-2 sm:mb-3">Questions to Sit With</p>
          <div className="space-y-2">
            {session.analysis.contemplations.map((q, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-amber-400 mt-0.5 sm:mt-1 text-sm">•</span>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed flex-1 min-w-0 break-words">{q}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Closing */}
        <div className="bg-gradient-to-r from-blue-950/30 to-purple-950/30 border-l-4 border-teal-500 rounded-lg p-3 sm:p-5">
          <p className="text-xs sm:text-sm text-teal-200 italic leading-relaxed">{session.analysis.closing}</p>
        </div>
      </div>
    );
  };

  // ============================================================
  // RENDER: Loading State
  // ============================================================

  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="animate-spin h-12 w-12 border-4 border-teal-500 border-t-transparent rounded-full mb-4" />
      <p className="text-slate-400 text-lg">Generating your reflection...</p>
    </div>
  );

  // ============================================================
  // RENDER: Error State
  // ============================================================

  const renderError = () => (
    <div className="flex flex-col items-center justify-center py-20">
      <p className="text-red-400 text-center mb-6">{session.error}</p>
      <button
        onClick={() => setSession(prev => ({ ...prev, status: 'input', error: undefined }))}
        className="bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-6 rounded-xl transition"
      >
        Try Again
      </button>
    </div>
  );

  // ============================================================
  // MAIN RENDER
  // ============================================================

  const renderContent = () => {
    switch (session.status) {
      case 'input':
      case 'generating':
        return renderTopicInput();
      case 'quiz':
        return renderMCQStep();
      case 'analyzing':
        return renderLoading();
      case 'complete':
        return renderAnalysisResult();
      case 'error':
        return renderError();
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in flex justify-center items-center z-50 p-2 sm:p-4">
      <div className="bg-slate-950 border border-slate-800 rounded-none sm:rounded-2xl shadow-2xl w-full max-w-3xl max-h-[95vh] sm:max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-6 border-b border-slate-800">
          <div className="flex-1">
            <h1 className="text-lg sm:text-2xl font-bold text-slate-100">Decision Wizard</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Step {currentStep} of 5
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition"
            aria-label="Close"
          >
            <X size={20} className="text-slate-400 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-slate-900">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
            style={{ width: `${(currentStep / 5) * 100}%` }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6">
          {renderContent()}
        </div>

        {/* Footer */}
        {session.status === 'quiz' && (
          <div className="flex items-center justify-between gap-3 sm:gap-4 p-3 sm:p-6 border-t border-slate-800">
            <button
              onClick={handlePrevMCQStep}
              disabled={mcqStepIndex === 0}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-300 rounded-lg transition text-xs sm:text-sm"
            >
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
              Back
            </button>

            <button
              onClick={handleNextMCQStep}
              disabled={!canProceedMCQ}
              className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition text-xs sm:text-sm"
            >
              <span className="hidden sm:inline">{mcqStepIndex === MCQ_STEPS.length - 1 ? 'Get Reflection' : 'Next'}</span>
              <span className="sm:hidden">{mcqStepIndex === MCQ_STEPS.length - 1 ? 'Reflect' : 'Next'}</span>
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
          </div>
        )}

        {session.status === 'complete' && (
          <div className="p-3 sm:p-6 border-t border-slate-800">
            <button
              onClick={onClose}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 sm:py-3 rounded-xl transition text-sm sm:text-base"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
