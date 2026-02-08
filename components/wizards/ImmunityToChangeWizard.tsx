import React, { useState, useMemo } from 'react';
import { X, ArrowLeft, ArrowRight, Download, Lock, Unlock, ChevronRight, Lightbulb, Check, AlertCircle } from 'lucide-react';
// Note: callGrokThenAIJson uses Grok 4.1 → Qwen fallback (not Gemini)
import { callGrokThenAIJson } from '../../services/aiService.ts';
import { IntegratedInsight } from '../../types.ts';

interface ImmunityToChangeWizardProps {
  onClose: () => void;
  userId: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
  onSave?: (session: ImmunityToChangeSession) => void;
}

type WizardStep = 'INTRODUCTION' | 'GOAL_CATEGORY' | 'GOAL_DETAILS' | 'BEHAVIOR_FREQUENCY' | 'BEHAVIOR_PATTERNS' | 'REVELATION' | 'COMPLETE';

interface ImmunityToChangeSession {
  id: string;
  date: string;
  improvementGoal: string;
  goalCategory: string;
  behaviors: string[];
  behaviorFrequencies: Record<string, number>;
  behaviorPatterns: string[];
  hiddenCommitments: string[];
  bigAssumptions: string[];
  linkedInsightId?: string;
}

interface AIRevealedData {
  hiddenCommitments: string[];
  bigAssumptions: string[];
}

const STORAGE_KEY = 'aura-immunity-to-change-sessions';

// Goal categories with common examples
const GOAL_CATEGORIES = [
  {
    id: 'relationships',
    label: 'Relationships & Communication',
    icon: '💬',
    goals: [
      'Set clearer boundaries',
      'Speak up more in conversations',
      'Express my needs directly',
      'Be more vulnerable with others',
      'Reduce people-pleasing',
    ]
  },
  {
    id: 'work',
    label: 'Work & Performance',
    icon: '💼',
    goals: [
      'Delegate tasks more effectively',
      'Take on more leadership',
      'Ask for help when needed',
      'Stop overworking',
      'Speak up in meetings',
    ]
  },
  {
    id: 'habits',
    label: 'Health & Habits',
    icon: '🏃',
    goals: [
      'Exercise consistently (3+ times/week)',
      'Eat healthier meals',
      'Get 7-8 hours of sleep',
      'Reduce screen time',
      'Practice meditation daily',
    ]
  },
  {
    id: 'growth',
    label: 'Personal Growth',
    icon: '🌱',
    goals: [
      'Try new things outside comfort zone',
      'Process emotions instead of avoiding',
      'Stop perfectionism',
      'Take more risks',
      'Accept criticism constructively',
    ]
  }
];

// Common behavior patterns that undermine goals
const BEHAVIOR_PATTERNS = [
  { id: 'avoidance', label: 'I avoid the situation entirely', icon: '🚪' },
  { id: 'delay', label: 'I delay or procrastinate', icon: '⏰' },
  { id: 'distraction', label: 'I distract myself with other tasks', icon: '📱' },
  { id: 'rationalize', label: 'I rationalize why I can\'t do it', icon: '🤔' },
  { id: 'perfectionism', label: 'I wait for perfect conditions', icon: '✨' },
  { id: 'busy', label: 'I stay too busy to act', icon: '🏃' },
  { id: 'undermine', label: 'I sabotage my own progress', icon: '💥' },
  { id: 'forget', label: 'I "forget" or deprioritize it', icon: '🤷' },
];

const ProgressBar = ({ currentStep }: { currentStep: WizardStep }) => {
  const steps: { label: string; value: WizardStep }[] = [
    { label: 'Intro', value: 'INTRODUCTION' },
    { label: 'Goal', value: 'GOAL_CATEGORY' },
    { label: 'Details', value: 'GOAL_DETAILS' },
    { label: 'Frequency', value: 'BEHAVIOR_FREQUENCY' },
    { label: 'Patterns', value: 'BEHAVIOR_PATTERNS' },
    { label: 'Reveal', value: 'REVELATION' },
    { label: 'Complete', value: 'COMPLETE' },
  ];

  const currentIndex = steps.findIndex(s => s.value === currentStep);

  return (
    <div className="flex items-center justify-between mt-4 mb-6">
      {steps.map((step, index) => (
        <React.Fragment key={step.value}>
          <div className="flex flex-col items-center flex-1">
            <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-300 text-xs sm:text-sm ${
              index < currentIndex ? 'bg-cyan-500 text-white' :
              index === currentIndex ? 'bg-cyan-600 text-white ring-4 ring-cyan-500/30' :
              'bg-neutral-700 text-slate-400'
            }`}>
              {index < currentIndex ? '✓' : index + 1}
            </div>
            <p className={`mt-1 sm:mt-2 text-[10px] sm:text-xs text-center max-w-[60px] sm:max-w-[80px] leading-tight ${
              index === currentIndex ? 'text-cyan-300 font-bold' : 'text-slate-400'
            }`}>
              {step.label}
            </p>
          </div>
          {index < steps.length - 1 && (
            <div className={`flex-auto h-0.5 transition-all duration-300 ${
              index < currentIndex ? 'bg-cyan-500' : 'bg-neutral-700'
            }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default function ImmunityToChangeWizard({
  onClose,
  userId,
  insightContext,
  markInsightAsAddressed,
  onSave
}: ImmunityToChangeWizardProps) {
  const [currentStep, setCurrentStep] = useState<WizardStep>('INTRODUCTION');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedGoal, setSelectedGoal] = useState<string>('');
  const [customGoal, setCustomGoal] = useState('');
  const [goalClarification, setGoalClarification] = useState('');
  const [behaviorFrequencies, setBehaviorFrequencies] = useState<Record<string, number>>({});
  const [selectedPatterns, setSelectedPatterns] = useState<string[]>([]);
  const [customBehavior, setCustomBehavior] = useState('');
  const [hiddenCommitments, setHiddenCommitments] = useState<string[]>([]);
  const [bigAssumptions, setBigAssumptions] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [linkedInsightId] = useState<string | undefined>(insightContext?.id);

  // Memoized lookups for performance optimization
  const behaviorPatternsMap = useMemo(
    () => new Map(BEHAVIOR_PATTERNS.map(p => [p.id, p])),
    []
  );

  const selectedCategoryGoals = useMemo(
    () => GOAL_CATEGORIES.find(c => c.id === selectedCategory)?.goals ?? [],
    [selectedCategory]
  );

  const getFullGoalText = () => {
    if (selectedGoal === 'custom') {
      return customGoal;
    }
    const category = GOAL_CATEGORIES.find(c => c.id === selectedCategory);
    const goal = category?.goals.find(g => g === selectedGoal);
    return goalClarification ? `${goal}: ${goalClarification}` : (goal || '');
  };

  const getBehaviorDescriptions = () => {
    const behaviors: string[] = [];

    // Add frequency-based behaviors
    Object.entries(behaviorFrequencies).forEach(([behavior, frequency]) => {
      if (frequency > 2) {
        behaviors.push(`I ${behavior} (frequency: ${frequency}/5)`);
      }
    });

    // Add pattern-based behaviors
    selectedPatterns.forEach(patternId => {
      const pattern = behaviorPatternsMap.get(patternId);
      if (pattern) {
        behaviors.push(pattern.label);
      }
    });

    // Add custom behavior
    if (customBehavior.trim()) {
      behaviors.push(customBehavior);
    }

    return behaviors;
  };

  const togglePattern = (patternId: string) => {
    setSelectedPatterns(prev =>
      prev.includes(patternId)
        ? prev.filter(id => id !== patternId)
        : [...prev, patternId]
    );
  };

  const revealHiddenCommitmentsAndAssumptions = async () => {
    setIsGenerating(true);
    setError('');

    try {
      const fullGoal = getFullGoalText();
      const behaviors = getBehaviorDescriptions();

      const prompt = `You are an expert in Robert Kegan & Lisa Lahey's "Immunity to Change" framework. Based on the user's improvement goal and observed behaviors, reveal their hidden competing commitments and big assumptions.

**Framework Context:**
- Column 1: Improvement Goal (what they want)
- Column 2: Behaviors (what they're doing/not doing instead)
- Column 3: Hidden Competing Commitments (what they're unconsciously committed to that blocks change)
- Column 4: Big Assumptions (the beliefs that make the competing commitment feel necessary)

**User's Input:**
Improvement Goal: "${fullGoal}"

Behaviors (what I'm doing/not doing instead):
${behaviors.map((b, i) => `${i + 1}. ${b}`).join('\n')}

**Your Task:**
Generate 2-3 hidden competing commitments and 2-3 big assumptions that reveal why this person's immunity to change persists.

Hidden commitments should:
- Be unconscious commitments that protect the person
- Directly conflict with the stated improvement goal
- Feel emotionally resonant and "true" when revealed

Big assumptions should:
- Be deep beliefs that make the competing commitments feel necessary
- Start with "If..." or "I can't..." or similar framing
- Challenge fundamental beliefs about self, others, or the world

Return JSON:
{
  "hiddenCommitments": ["commitment 1", "commitment 2", ...],
  "bigAssumptions": ["assumption 1", "assumption 2", ...]
}

Be specific, insightful, and compassionate. The goal is breakthrough awareness, not judgment.`;

      const result = await callGrokThenAIJson<AIRevealedData>(
        'ImmunityToChangeWizard',
        prompt
      );

      if (result && result.hiddenCommitments && result.bigAssumptions) {
        setHiddenCommitments(result.hiddenCommitments);
        setBigAssumptions(result.bigAssumptions);
      } else {
        throw new Error('Invalid response format from AI');
      }
    } catch (err) {
      console.error('Error revealing immunity:', err);
      setError('Failed to reveal hidden commitments and assumptions. Please try again or adjust your inputs.');
    } finally {
      setIsGenerating(false);
    }
  };

  const saveSession = () => {
    const session: ImmunityToChangeSession = {
      id: `immunity-${Date.now()}`,
      date: new Date().toISOString(),
      improvementGoal: getFullGoalText(),
      goalCategory: selectedCategory,
      behaviors: getBehaviorDescriptions(),
      behaviorFrequencies,
      behaviorPatterns: selectedPatterns,
      hiddenCommitments,
      bigAssumptions,
      linkedInsightId
    };

    // Use the onSave callback if provided (from useWizardSessions hook)
    if (onSave) {
      onSave(session);
    } else {
      // Fallback to direct localStorage for standalone usage
      const existingSessions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      existingSessions.push(session);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existingSessions));

      if (linkedInsightId && markInsightAsAddressed) {
        markInsightAsAddressed(linkedInsightId, 'immunity-to-change', session.id);
      }
    }

    return session;
  };

  const exportToMarkdown = () => {
    const markdown = `# Immunity to Change Map

**Date**: ${new Date().toLocaleDateString()}

## Column 1: Improvement Goal
${getFullGoalText()}

## Column 2: What I'm Doing/Not Doing Instead (Behaviors)
${getBehaviorDescriptions().map((b, i) => `${i + 1}. ${b}`).join('\n')}

## Column 3: Hidden Competing Commitments
${hiddenCommitments.map((c, i) => `${i + 1}. ${c}`).join('\n')}

## Column 4: Big Assumptions
${bigAssumptions.map((a, i) => `${i + 1}. ${a}`).join('\n')}

---

*Based on Robert Kegan & Lisa Lahey's "Immunity to Change" framework*
`;

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `immunity-to-change-map-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNext = async () => {
    setError('');

    switch (currentStep) {
      case 'INTRODUCTION':
        setCurrentStep('GOAL_CATEGORY');
        break;

      case 'GOAL_CATEGORY':
        if (!selectedCategory) {
          setError('Please select a goal category.');
          return;
        }
        setCurrentStep('GOAL_DETAILS');
        break;

      case 'GOAL_DETAILS':
        if (!selectedGoal) {
          setError('Please select or enter a goal.');
          return;
        }
        if (selectedGoal === 'custom' && !customGoal.trim()) {
          setError('Please describe your custom goal.');
          return;
        }
        setCurrentStep('BEHAVIOR_FREQUENCY');
        break;

      case 'BEHAVIOR_FREQUENCY':
        const hasSignificantFrequencies = Object.values(behaviorFrequencies).some(f => f > 2);
        if (!hasSignificantFrequencies) {
          setError('Please rate at least one behavior with a frequency of 3 or higher to continue.');
          return;
        }
        setCurrentStep('BEHAVIOR_PATTERNS');
        break;

      case 'BEHAVIOR_PATTERNS':
        if (selectedPatterns.length === 0 && !customBehavior.trim()) {
          setError('Please select at least one behavior pattern or describe your own.');
          return;
        }
        await revealHiddenCommitmentsAndAssumptions();
        setCurrentStep('REVELATION');
        break;

      case 'REVELATION':
        saveSession();
        setCurrentStep('COMPLETE');
        break;

      case 'COMPLETE':
        onClose();
        break;
    }
  };

  const handleBack = () => {
    setError('');
    switch (currentStep) {
      case 'GOAL_CATEGORY':
        setCurrentStep('INTRODUCTION');
        break;
      case 'GOAL_DETAILS':
        setCurrentStep('GOAL_CATEGORY');
        break;
      case 'BEHAVIOR_FREQUENCY':
        setCurrentStep('GOAL_DETAILS');
        break;
      case 'BEHAVIOR_PATTERNS':
        setCurrentStep('BEHAVIOR_FREQUENCY');
        break;
      case 'REVELATION':
        setCurrentStep('BEHAVIOR_PATTERNS');
        break;
      case 'COMPLETE':
        setCurrentStep('REVELATION');
        break;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4">
      <div className="relative w-full sm:max-w-2xl lg:max-w-5xl h-full sm:h-auto max-h-full sm:max-h-[90vh] bg-neutral-950 rounded-none sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col border-x sm:border border-cyan-500/20">
        {/* Header with Cyan Gradient */}
        <div className="relative bg-gradient-to-r from-cyan-900/40 to-cyan-800/40 text-white p-3 sm:p-6 border-b border-cyan-500/30">
          <button
            onClick={onClose}
            className="absolute top-2 sm:top-4 right-2 sm:right-4 p-2 hover:bg-white/10 rounded-lg transition-colors shrink-0"
            aria-label="Close wizard"
          >
            <X size={20} />
          </button>
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight font-display truncate pr-8" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Immunity to Change
          </h1>
          <p className="text-xs sm:text-sm text-cyan-100/70 mt-1 sm:mt-2 font-sans">
            Uncover hidden commitments blocking change
          </p>
        </div>

        {/* Progress Bar */}
        <div className="px-3 sm:px-6 pt-3 sm:pt-4 bg-neutral-950">
          <ProgressBar currentStep={currentStep} />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-neutral-950">
          {/* Introduction */}
          {currentStep === 'INTRODUCTION' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="bg-gradient-to-br from-cyan-900/20 to-cyan-800/10 border border-cyan-500/30 rounded-xl p-6 sm:p-8">
                <h2 className="text-xl sm:text-2xl font-bold text-cyan-100 mb-4 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Why We Resist Change
                </h2>
                <p className="text-slate-300 leading-relaxed mb-4 text-sm sm:text-base">
                  Most change efforts fail not from lack of motivation, but from hidden competing commitments. Your "immune system" protects you from change that feels threatening.
                </p>
                <p className="text-slate-300 leading-relaxed mb-6 text-sm sm:text-base">
                  This four-column process reveals what's actually blocking your progress and enables genuine transformation.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
                  <div className="bg-neutral-900/60 border border-cyan-500/20 rounded-lg p-3 sm:p-4 text-center">
                    <div className="text-cyan-400 font-bold text-xs sm:text-sm mb-1 sm:mb-2">Column 1</div>
                    <div className="text-slate-300 text-xs">Improvement Goal</div>
                    <div className="text-slate-400 text-[10px] sm:text-xs mt-1">What you want</div>
                  </div>
                  <div className="bg-neutral-900/60 border border-orange-500/20 rounded-lg p-3 sm:p-4 text-center">
                    <div className="text-orange-400 font-bold text-xs sm:text-sm mb-1 sm:mb-2">Column 2</div>
                    <div className="text-slate-300 text-xs">Behaviors</div>
                    <div className="text-slate-400 text-[10px] sm:text-xs mt-1">What you do instead</div>
                  </div>
                  <div className="bg-neutral-900/60 border border-purple-500/20 rounded-lg p-3 sm:p-4 text-center relative">
                    <Lock size={14} className="absolute top-2 right-2 text-purple-400 opacity-50" />
                    <div className="text-purple-400 font-bold text-xs sm:text-sm mb-1 sm:mb-2">Column 3</div>
                    <div className="text-slate-300 text-xs">Hidden Commitments</div>
                    <div className="text-slate-400 text-[10px] sm:text-xs mt-1">AI reveals these</div>
                  </div>
                  <div className="bg-neutral-900/60 border border-pink-500/20 rounded-lg p-3 sm:p-4 text-center relative">
                    <Lock size={14} className="absolute top-2 right-2 text-pink-400 opacity-50" />
                    <div className="text-pink-400 font-bold text-xs sm:text-sm mb-1 sm:mb-2">Column 4</div>
                    <div className="text-slate-300 text-xs">Big Assumptions</div>
                    <div className="text-slate-400 text-[10px] sm:text-xs mt-1">AI challenges these</div>
                  </div>
                </div>

                <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Lightbulb size={20} className="text-cyan-400 flex-shrink-0 mt-1" />
                    <div className="text-xs sm:text-sm text-slate-300">
                      <strong className="text-cyan-300">Example:</strong> Goal: "Delegate more" → Hidden Commitment: "Maintaining control" → Big Assumption: "If I don't do it, it won't be done right"
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Goal Category Selection */}
          {currentStep === 'GOAL_CATEGORY' && (
            <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
              <div className="bg-gradient-to-br from-cyan-900/20 to-cyan-800/10 border-2 border-cyan-500/40 rounded-xl p-4 sm:p-8">
                <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                  <div className="w-8 sm:w-10 h-8 sm:h-10 bg-cyan-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-cyan-300 font-bold text-sm">1</span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-bold text-cyan-100 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Choose Your Focus Area
                  </h2>
                </div>
                <p className="text-slate-400 mb-4 sm:mb-6 text-xs sm:text-sm">
                  What area of life are you trying to change?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {GOAL_CATEGORIES.map(category => (
                    <button
                      key={category.id}
                      onClick={() => {
                        setSelectedCategory(category.id);
                        setSelectedGoal('');
                      }}
                      className={`text-left p-4 sm:p-6 rounded-xl border-2 transition-all ${
                        selectedCategory === category.id
                          ? 'bg-cyan-500/20 border-cyan-400 shadow-lg shadow-cyan-500/20'
                          : 'bg-neutral-900/40 border-slate-700 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl sm:text-3xl">{category.icon}</span>
                        <h3 className="font-bold text-slate-100 text-sm sm:text-base">{category.label}</h3>
                      </div>
                      <p className="text-xs text-slate-400">
                        {category.goals.length} common goals
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Specific Goal Selection */}
          {currentStep === 'GOAL_DETAILS' && (
            <div className="space-y-4 sm:space-y-6 max-w-3xl mx-auto">
              <div className="bg-gradient-to-br from-cyan-900/20 to-cyan-800/10 border-2 border-cyan-500/40 rounded-xl p-4 sm:p-8">
                <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                  <div className="w-8 sm:w-10 h-8 sm:h-10 bg-cyan-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-cyan-300 font-bold text-sm">1</span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-bold text-cyan-100 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Select Your Goal
                  </h2>
                </div>

                <p className="text-slate-400 mb-4 sm:mb-6 text-xs sm:text-sm">
                  What specific change do you want to make?
                </p>

                <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                  {selectedCategoryGoals.map(goal => (
                    <button
                      key={goal}
                      onClick={() => {
                        setSelectedGoal(goal);
                        setCustomGoal('');
                      }}
                      className={`w-full text-left p-3 sm:p-4 rounded-lg border transition-all text-xs sm:text-sm ${
                        selectedGoal === goal
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100 font-medium'
                          : 'bg-neutral-900/40 border-slate-700 text-slate-300 hover:border-cyan-500/50'
                      }`}
                    >
                      {goal}
                    </button>
                  ))}

                  <button
                    onClick={() => setSelectedGoal('custom')}
                    className={`w-full text-left p-3 sm:p-4 rounded-lg border transition-all text-xs sm:text-sm ${
                      selectedGoal === 'custom'
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100 font-medium'
                        : 'bg-neutral-900/40 border-slate-700 text-slate-300 hover:border-cyan-500/50'
                    }`}
                  >
                    ✏️ Write my own goal...
                  </button>
                </div>

                {selectedGoal === 'custom' && (
                  <div className="mb-4 sm:mb-6">
                    <label className="block text-slate-300 text-xs sm:text-sm mb-2 font-medium">
                      Describe your goal (keep it brief):
                    </label>
                    <input
                      type="text"
                      value={customGoal}
                      onChange={(e) => setCustomGoal(e.target.value)}
                      placeholder="e.g., Stop overthinking decisions"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-neutral-900 border border-cyan-500/30 rounded-lg focus:outline-none focus:border-cyan-400 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500"
                      maxLength={100}
                    />
                  </div>
                )}

                {selectedGoal && selectedGoal !== 'custom' && (
                  <div>
                    <label className="block text-slate-300 text-xs sm:text-sm mb-2 font-medium">
                      Any specific context? (optional)
                    </label>
                    <input
                      type="text"
                      value={goalClarification}
                      onChange={(e) => setGoalClarification(e.target.value)}
                      placeholder="e.g., especially with my manager"
                      className="w-full px-3 sm:px-4 py-2 bg-neutral-900 border border-cyan-500/30 rounded-lg focus:outline-none focus:border-cyan-400 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500"
                      maxLength={80}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Behavior Frequency Rating */}
          {currentStep === 'BEHAVIOR_FREQUENCY' && (
            <div className="space-y-4 sm:space-y-6 max-w-3xl mx-auto">
              <div className="bg-gradient-to-br from-orange-900/20 to-orange-800/10 border-2 border-orange-500/40 rounded-xl p-4 sm:p-8">
                <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                  <div className="w-8 sm:w-10 h-8 sm:h-10 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-orange-300 font-bold text-sm">2</span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-bold text-orange-100 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    How Often Do You...
                  </h2>
                </div>

                <p className="text-slate-400 mb-4 sm:mb-6 text-xs sm:text-sm">
                  Rate how frequently these behaviors occur (0 = never, 5 = constantly):
                </p>

                <div className="space-y-4 sm:space-y-6">
                  {[
                    'avoid or delay taking action',
                    'rationalize why I can\'t do it',
                    'tell myself I\'ll do it later',
                    'make excuses to myself or others',
                    'start but don\'t follow through',
                  ].map((behavior, index) => (
                    <div key={index} className="bg-neutral-900/60 rounded-lg p-3 sm:p-4">
                      <label className="block text-slate-200 text-xs sm:text-sm mb-2 sm:mb-3 font-medium">
                        {behavior}
                      </label>
                      <div className="flex items-center gap-2 sm:gap-4">
                        <span className="text-slate-500 text-xs">Never</span>
                        <div className="flex-1 flex gap-1 sm:gap-2">
                          {[0, 1, 2, 3, 4, 5].map(value => (
                            <button
                              key={value}
                              onClick={() => setBehaviorFrequencies(prev => ({
                                ...prev,
                                [behavior]: value
                              }))}
                              className={`flex-1 h-8 sm:h-10 rounded-lg border-2 transition-all text-xs sm:text-sm font-bold ${
                                behaviorFrequencies[behavior] === value
                                  ? 'bg-orange-500 border-orange-400 text-white scale-110'
                                  : 'bg-neutral-800 border-slate-700 text-slate-400 hover:border-orange-500/50'
                              }`}
                            >
                              {value}
                            </button>
                          ))}
                        </div>
                        <span className="text-slate-500 text-xs">Always</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3 sm:p-4 mt-4 sm:mt-6">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <AlertCircle size={16} className="text-orange-400 flex-shrink-0 mt-1" />
                    <p className="text-xs sm:text-sm text-slate-300">
                      Be honest—higher ratings help reveal stronger competing commitments.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Behavior Patterns */}
          {currentStep === 'BEHAVIOR_PATTERNS' && (
            <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
              <div className="bg-gradient-to-br from-orange-900/20 to-orange-800/10 border-2 border-orange-500/40 rounded-xl p-4 sm:p-8">
                <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                  <div className="w-8 sm:w-10 h-8 sm:h-10 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-orange-300 font-bold text-sm">2</span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-bold text-orange-100 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Your Behavior Patterns
                  </h2>
                </div>

                <p className="text-slate-400 mb-4 sm:mb-6 text-xs sm:text-sm">
                  Select all patterns that resonate with you:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 mb-4 sm:mb-6">
                  {BEHAVIOR_PATTERNS.map(pattern => (
                    <button
                      key={pattern.id}
                      onClick={() => togglePattern(pattern.id)}
                      className={`text-left p-3 sm:p-4 rounded-lg border-2 transition-all ${
                        selectedPatterns.includes(pattern.id)
                          ? 'bg-orange-500/20 border-orange-400 shadow-lg'
                          : 'bg-neutral-900/40 border-slate-700 hover:border-orange-500/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        <span className="text-xl sm:text-2xl">{pattern.icon}</span>
                        <span className={`text-xs sm:text-sm ${
                          selectedPatterns.includes(pattern.id) ? 'text-orange-100 font-medium' : 'text-slate-300'
                        }`}>
                          {pattern.label}
                        </span>
                        {selectedPatterns.includes(pattern.id) && (
                          <Check size={16} className="text-orange-400 ml-auto" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="bg-neutral-900/60 rounded-lg p-3 sm:p-4">
                  <label className="block text-slate-300 text-xs sm:text-sm mb-2 font-medium">
                    Other behaviors you notice (optional):
                  </label>
                  <input
                    type="text"
                    value={customBehavior}
                    onChange={(e) => setCustomBehavior(e.target.value)}
                    placeholder="e.g., I always find something 'more urgent' to do"
                    className="w-full px-3 sm:px-4 py-2 bg-neutral-800 border border-orange-500/30 rounded-lg focus:outline-none focus:border-orange-400 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500"
                    maxLength={120}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Revelation */}
          {currentStep === 'REVELATION' && (
            <div className="space-y-4 sm:space-y-6 max-w-5xl mx-auto">
              {isGenerating ? (
                <div className="text-center py-12 sm:py-16">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-4 border-cyan-500 border-t-transparent mb-4"></div>
                  <p className="text-slate-300 text-base sm:text-lg">Revealing your immunity to change...</p>
                  <p className="text-slate-500 text-xs sm:text-sm mt-2">Analyzing patterns with AI</p>
                </div>
              ) : (
                <>
                  {/* Review Columns 1 & 2 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                    <div className="bg-cyan-900/20 border border-cyan-500/30 rounded-lg p-4 sm:p-6">
                      <div className="flex items-center gap-2 mb-2 sm:mb-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-cyan-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-cyan-300 font-bold text-xs sm:text-sm">1</span>
                        </div>
                        <h3 className="text-sm sm:text-lg font-bold text-cyan-100">Improvement Goal</h3>
                      </div>
                      <p className="text-slate-300 text-xs sm:text-sm">{getFullGoalText()}</p>
                    </div>

                    <div className="bg-orange-900/20 border border-orange-500/30 rounded-lg p-4 sm:p-6">
                      <div className="flex items-center gap-2 mb-2 sm:mb-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-orange-300 font-bold text-xs sm:text-sm">2</span>
                        </div>
                        <h3 className="text-sm sm:text-lg font-bold text-orange-100">Behaviors</h3>
                      </div>
                      <ul className="text-slate-300 text-xs sm:text-sm space-y-1">
                        {getBehaviorDescriptions().slice(0, 5).map((b, i) => (
                          <li key={i} className="truncate">• {b}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Chain visual separator */}
                  <div className="flex items-center justify-center py-2 sm:py-4">
                    <div className="flex items-center gap-2">
                      <ChevronRight size={20} className="text-cyan-500 sm:w-6 sm:h-6" />
                      <Unlock size={20} className="text-purple-400 animate-pulse sm:w-6 sm:h-6" />
                      <ChevronRight size={20} className="text-cyan-500 sm:w-6 sm:h-6" />
                    </div>
                  </div>

                  {/* Revealed Columns 3 & 4 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="bg-purple-900/20 border-2 border-purple-500/40 rounded-lg p-4 sm:p-6 animate-slide-in-right">
                      <div className="flex items-center gap-2 mb-2 sm:mb-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-purple-300 font-bold text-xs sm:text-sm">3</span>
                        </div>
                        <h3 className="text-sm sm:text-lg font-bold text-purple-100">Hidden Competing Commitments</h3>
                      </div>
                      <p className="text-slate-400 text-xs mb-3 sm:mb-4">What you're unconsciously committed to that blocks change:</p>
                      <ul className="text-slate-300 text-xs sm:text-sm space-y-2 sm:space-y-3">
                        {hiddenCommitments.map((c, i) => (
                          <li key={i} className="bg-purple-500/10 border border-purple-500/30 rounded p-2 sm:p-3">
                            <strong className="text-purple-300">#{i + 1}</strong> {c}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-pink-900/20 border-2 border-pink-500/40 rounded-lg p-4 sm:p-6 animate-slide-in-right" style={{ animationDelay: '0.2s' }}>
                      <div className="flex items-center gap-2 mb-2 sm:mb-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-pink-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-pink-300 font-bold text-xs sm:text-sm">4</span>
                        </div>
                        <h3 className="text-sm sm:text-lg font-bold text-pink-100">Big Assumptions</h3>
                      </div>
                      <p className="text-slate-400 text-xs mb-3 sm:mb-4">The beliefs that make the competing commitments feel necessary:</p>
                      <ul className="text-slate-300 text-xs sm:text-sm space-y-2 sm:space-y-3">
                        {bigAssumptions.map((a, i) => (
                          <li key={i} className="bg-pink-500/10 border border-pink-500/30 rounded p-2 sm:p-3">
                            <strong className="text-pink-300">#{i + 1}</strong> {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4 sm:p-6 mt-4 sm:mt-6">
                    <div className="flex items-start gap-2 sm:gap-3">
                      <Lightbulb size={20} className="text-cyan-400 flex-shrink-0 mt-1" />
                      <div className="text-xs sm:text-sm text-slate-300 space-y-2">
                        <p>
                          <strong className="text-cyan-300">Next Steps:</strong> Test these assumptions through small experiments. Ask yourself: "What would happen if this assumption weren't true?"
                        </p>
                        <p className="text-slate-400 text-xs">
                          Recommended reading: "Immunity to Change" by Robert Kegan & Lisa Lahey
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={exportToMarkdown}
                      className="px-3 sm:px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors flex items-center gap-2 text-xs sm:text-sm"
                    >
                      <Download size={16} />
                      Export Map
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Complete */}
          {currentStep === 'COMPLETE' && (
            <div className="text-center space-y-4 sm:space-y-6 max-w-2xl mx-auto py-8 sm:py-12">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-cyan-400">
                <Check size={32} className="text-cyan-400 sm:w-10 sm:h-10" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-cyan-100 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Immunity Revealed!
              </h2>
              <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                Your Immunity to Change map has been saved. You now have visibility into the hidden dynamics that have been blocking your progress.
              </p>
              <div className="bg-cyan-900/20 border border-cyan-500/30 rounded-lg p-4 sm:p-6">
                <p className="text-slate-300 text-xs sm:text-sm">
                  <strong className="text-cyan-300">Remember:</strong> The goal isn't to eliminate your competing commitments—they're protecting something important. The goal is to test your big assumptions and find ways to honor both commitments.
                </p>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-3 sm:p-4 bg-red-900/20 border-2 border-red-500/40 rounded-lg">
              <p className="text-red-300 text-xs sm:text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="bg-neutral-900 border-t border-cyan-500/20 p-3 sm:p-6 flex items-center justify-between gap-2">
          <button
            onClick={handleBack}
            disabled={currentStep === 'INTRODUCTION' || isGenerating}
            className="px-3 sm:px-6 py-2 border-2 border-cyan-500 text-cyan-300 rounded-lg hover:bg-cyan-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 sm:gap-2 text-xs sm:text-base"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Back</span>
          </button>

          <button
            onClick={handleNext}
            disabled={isGenerating}
            className="px-3 sm:px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 sm:gap-2 text-xs sm:text-base"
          >
            {currentStep === 'COMPLETE' ? 'Close' : 'Next'}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slide-in-right {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
