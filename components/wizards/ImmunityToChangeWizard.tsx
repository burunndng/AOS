import React, { useState, useMemo } from 'react';
import { z } from 'zod';
import { X, ArrowLeft, ArrowRight, Download, Lock, Unlock, ChevronRight, Lightbulb, Check, AlertCircle } from 'lucide-react';
import { callGrokThenAIJson } from '../../services/aiService.ts';
import { IntegratedInsight, ImmunityToChangeSession } from '../../types.ts';
import { getIconComponent } from '../../.claude/lib/iconMap.ts';
import { StorageManager } from '../../.claude/lib/storageManager';
import { detectCrisisLevel } from '../../utils/crisisDetection';
import SafetyBanner from '../shared/SafetyBanner';
import { generateInsightFromSession } from '../../services/insightGenerator';
import { practices as allPractices } from '../../constants';
import { useWizardDraft } from '../../hooks/useWizardDraft';
import { useInsightsContext } from '../../contexts/InsightsContext';

interface ImmunityToChangeWizardProps {
  onClose: () => void;
  userId: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
  onSave?: (session: ImmunityToChangeSession) => void;
}

type WizardStep = 'INTRODUCTION' | 'GOAL_CATEGORY' | 'GOAL_DETAILS' | 'BEHAVIOR_FREQUENCY' | 'BEHAVIOR_PATTERNS' | 'REVELATION' | 'COMPLETE';

// Zod schema for AI response validation
const AIRevealedDataSchema = z.object({
  hiddenCommitments: z.array(z.string()).min(1),
  bigAssumptions: z.array(z.string()).min(1),
});
type AIRevealedData = z.infer<typeof AIRevealedDataSchema>;

const STORAGE_KEY = 'aura-immunity-to-change-sessions';

// Goal categories with rigorous, academically-framed examples
const GOAL_CATEGORIES = [
  {
    id: 'relationships',
    label: 'Relational Systems & Communication',
    iconName: 'PulseMatrix',
    goals: [
      'Establish and maintain relational boundaries with greater consistency',
      'Increase authentic self-expression in interpersonal contexts',
      'Articulate genuine needs and preferences in relationships',
      'Develop greater psychological vulnerability and authentic presence',
      'Reduce compensatory people-pleasing behavioral patterns',
    ]
  },
  {
    id: 'work',
    label: 'Organizational & Professional Development',
    iconName: 'Algorithm',
    goals: [
      'Distribute task authority and delegation more strategically',
      'Assume expanded leadership roles and decision-making responsibilities',
      'Request instrumental support and collaborative resources',
      'Establish boundaries around work intensity and productivity expectations',
      'Increase voice and perspective contribution in professional settings',
    ]
  },
  {
    id: 'habits',
    label: 'Embodied Practices & Health Integration',
    iconName: 'AscensionFlame',
    goals: [
      'Establish consistent physical practice routines (3+ sessions weekly)',
      'Optimize nutritional patterns and dietary consistency',
      'Achieve adequate restorative sleep (7-8 hours nightly)',
      'Reduce screen-mediated stimulation and attentional fragmentation',
      'Develop sustained contemplative or somatic practice',
    ]
  },
  {
    id: 'growth',
    label: 'Developmental Expansion & Self-Authorship',
    iconName: 'TransformativeArc',
    goals: [
      'Engage with novel experiences beyond established comfort zones',
      'Develop greater capacity for emotional processing and integration',
      'Transcend perfectionist cognitive patterns and associated paralysis',
      'Increase willingness to assume uncertainty and appropriate risk',
      'Cultivate constructive receptivity to critical feedback and perspective',
    ]
  }
];

// Rigorous behavioral frequency questionnaire framed in Kegan/Lahey terms
const BEHAVIOR_FREQUENCY_QUESTIONS = [
  {
    id: 'avoidance',
    question: 'To what extent do you avoid or remove yourself from situations where this change would need to be enacted?',
    descriptor: 'Situational avoidance'
  },
  {
    id: 'rationalization',
    question: 'How frequently do you generate compelling rationales or justifications for why this change cannot be made?',
    descriptor: 'Cognitive rationalization'
  },
  {
    id: 'delay',
    question: 'How often do you postpone, delay, or continuously reschedule engagement with this improvement goal?',
    descriptor: 'Temporal postponement'
  },
  {
    id: 'distraction',
    question: 'To what degree do you redirect your attention and energy toward seemingly more urgent or important activities?',
    descriptor: 'Attentional redirection'
  },
  {
    id: 'contradiction',
    question: 'How frequently do you take actions that directly contradict your stated improvement goal?',
    descriptor: 'Behavioral contradiction'
  },
  {
    id: 'performance',
    question: 'How often do you engage surface-level efforts that create an appearance of progress while maintaining the status quo?',
    descriptor: 'Performative action'
  },
  {
    id: 'externalize',
    question: 'To what extent do you attribute barriers to this change to external circumstances beyond your agency?',
    descriptor: 'Externalized causation'
  },
  {
    id: 'invalidation',
    question: 'How frequently do you intellectually dispute or invalidate the value of this improvement goal?',
    descriptor: 'Cognitive invalidation'
  },
];

// Common behavior patterns that undermine goals - academically framed
const BEHAVIOR_PATTERNS = [
  { id: 'avoidance', label: 'Systematic avoidance of change-relevant contexts', iconName: 'VoidEclipse' },
  { id: 'delay', label: 'Chronic postponement and temporal displacement', iconName: 'Chronolith' },
  { id: 'distraction', label: 'Attentional redirection toward competing demands', iconName: 'FocusAperture' },
  { id: 'rationalize', label: 'Constructive rationalization and cognitive justification', iconName: 'Algorithm' },
  { id: 'perfectionism', label: 'Perfectionist paralysis and conditional readiness', iconName: 'Crucible' },
  { id: 'busy', label: 'Excessive commitments and strategic overload', iconName: 'PulseMatrix' },
  { id: 'undermine', label: 'Self-sabotage and unconscious contradictory action', iconName: 'ParadoxGate' },
  { id: 'forget', label: 'Deprioritization and strategic amnesia', iconName: 'EngramArchive' },
];

const ProgressBar = ({ currentStep }: { currentStep: WizardStep }) => {
  const steps: { label: string; value: WizardStep }[] = [
    { label: 'Intro', value: 'INTRODUCTION' },
    { label: 'Domain', value: 'GOAL_CATEGORY' },
    { label: 'Goal', value: 'GOAL_DETAILS' },
    { label: 'Behaviors', value: 'BEHAVIOR_FREQUENCY' },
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
  const [crisisLevel, setCrisisLevel] = useState<'none' | 'concern' | 'high'>('none');
  const [linkedInsightId] = useState<string | undefined>(insightContext?.id);

  // Draft save/resume
  const [draft, updateDraft] = useWizardDraft<Partial<ImmunityToChangeSession>>(
    'aura-immunity-draft',
    {}
  );

  // Insights context
  const { setIntegratedInsights } = useInsightsContext();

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
    Object.entries(behaviorFrequencies).forEach(([behaviorId, frequency]) => {
      if (frequency > 2) {
        const question = BEHAVIOR_FREQUENCY_QUESTIONS.find(q => q.id === behaviorId);
        if (question) {
          behaviors.push(`${question.descriptor} (intensity: ${frequency}/5)`);
        }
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

      const validated = AIRevealedDataSchema.safeParse(result);
      if (!validated.success) {
        throw new Error('Invalid AI response format: ' + validated.error.message);
      }
      setHiddenCommitments(validated.data.hiddenCommitments);
      setBigAssumptions(validated.data.bigAssumptions);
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

    // Generate and add insight async
    generateInsightFromSession({
      wizardType: 'Immunity to Change',
      sessionId: session.id,
      sessionName: `Immunity Map: ${session.improvementGoal.slice(0, 50)}`,
      sessionReport: `Goal: ${session.improvementGoal}\nBehaviors: ${session.behaviors.join(', ')}\nHidden Commitments: ${session.hiddenCommitments.join('; ')}\nBig Assumptions: ${session.bigAssumptions.join('; ')}`,
      sessionSummary: `Mapped immunity to change for: ${session.improvementGoal.slice(0, 80)}`,
      userId: userId || 'anonymous',
      availablePractices: [
        ...(allPractices.mind ?? []).map(p => ({ id: p.id, name: p.name, category: 'mind' })),
        ...(allPractices.shadow ?? []).map(p => ({ id: p.id, name: p.name, category: 'shadow' })),
        ...(allPractices.body ?? []).map(p => ({ id: p.id, name: p.name, category: 'body' })),
        ...(allPractices.spirit ?? []).map(p => ({ id: p.id, name: p.name, category: 'spirit' })),
      ],
    }).then(insight => {
      setIntegratedInsights(prev => [...prev, insight]);
    }).catch(err => console.warn('[ImmunityToChangeWizard] Insight gen failed:', err));

    // Clear draft after saving
    updateDraft({});
    return session;
  };

  const exportToMarkdown = () => {
    const markdown = `# Immunity to Change Analysis

**Date**: ${new Date().toLocaleDateString()}

## Column 1: Articulated Improvement Goal
${getFullGoalText()}

## Column 2: Observable Behavioral Patterns & Contradictions
${getBehaviorDescriptions().map((b, i) => `${i + 1}. ${b}`).join('\n')}

## Column 3: Hidden Competing Commitments
${hiddenCommitments.map((c, i) => `${i + 1}. ${c}`).join('\n')}

## Column 4: Underlying Big Assumptions
${bigAssumptions.map((a, i) => `${i + 1}. ${a}`).join('\n')}

---

*Framework: Robert Kegan & Lisa Lahey's "Immunity to Change" Model*
*Purpose: Revealing the unconscious dynamics that maintain homeostasis and resist developmental change*
`;

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `immunity-to-change-analysis-${Date.now()}.md`;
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
          setError('Please select a developmental domain.');
          return;
        }
        setCurrentStep('GOAL_DETAILS');
        break;

      case 'GOAL_DETAILS':
        if (!selectedGoal) {
          setError('Please select or specify your improvement goal.');
          return;
        }
        if (selectedGoal === 'custom' && !customGoal.trim()) {
          setError('Please articulate your improvement goal.');
          return;
        }
        setCurrentStep('BEHAVIOR_FREQUENCY');
        break;

      case 'BEHAVIOR_FREQUENCY':
        const hasSignificantFrequencies = Object.values(behaviorFrequencies).some(f => f > 2);
        if (!hasSignificantFrequencies) {
          setError('Please rate at least one behavioral pattern with intensity of 3 or higher.');
          return;
        }
        setCurrentStep('BEHAVIOR_PATTERNS');
        break;

      case 'BEHAVIOR_PATTERNS':
        if (selectedPatterns.length === 0 && !customBehavior.trim()) {
          setError('Please identify at least one behavioral pattern or specify your own.');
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
      <div className="relative w-full sm:max-w-2xl lg:max-w-5xl h-full sm:h-auto max-h-full sm:max-h-[90vh] bg-neutral-950 rounded-none sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col border-x sm:border border-amber-500/20">
        {/* Header with Cyan Gradient */}
        <div className="relative bg-gradient-to-r from-amber-900/40 to-amber-800/40 text-white p-3 sm:p-6 border-b border-amber-500/30">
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
            Kegan & Lahey framework for revealing hidden competing commitments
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
              <div className="bg-gradient-to-br from-amber-900/20 to-amber-800/10 border border-amber-500/30 rounded-xl p-6 sm:p-8">
                <h2 className="text-xl sm:text-2xl font-bold text-cyan-100 mb-4 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  The Architecture of Immunity to Change
                </h2>
                <p className="text-slate-300 leading-relaxed mb-4 text-sm sm:text-base">
                  Persistent, contradictory behavioral patterns often reflect not a lack of commitment or willpower, but rather hidden competing commitments—unconscious allegiances that protect us from perceived threats while simultaneously preventing desired development.
                </p>
                <p className="text-slate-300 leading-relaxed mb-6 text-sm sm:text-base">
                  This assessment reveals the four-column structure that illuminates the psychological homeostasis maintaining your current state, enabling genuine transformation through conscious engagement with your system's deeper logic.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
                  <div className="bg-neutral-900/60 border border-amber-500/20 rounded-lg p-3 sm:p-4 text-center">
                    <div className="text-amber-400 font-bold text-xs sm:text-sm mb-1 sm:mb-2">I. Goal</div>
                    <div className="text-slate-300 text-xs">Stated improvement</div>
                    <div className="text-slate-400 text-[10px] sm:text-xs mt-1">What you aspire to</div>
                  </div>
                  <div className="bg-neutral-900/60 border border-orange-500/20 rounded-lg p-3 sm:p-4 text-center">
                    <div className="text-orange-400 font-bold text-xs sm:text-sm mb-1 sm:mb-2">II. Behaviors</div>
                    <div className="text-slate-300 text-xs">Contradictory patterns</div>
                    <div className="text-slate-400 text-[10px] sm:text-xs mt-1">What you do instead</div>
                  </div>
                  <div className="bg-neutral-900/60 border border-purple-500/20 rounded-lg p-3 sm:p-4 text-center relative">
                    <Lock size={14} className="absolute top-2 right-2 text-purple-400 opacity-50" />
                    <div className="text-purple-400 font-bold text-xs sm:text-sm mb-1 sm:mb-2">III. Commitments</div>
                    <div className="text-slate-300 text-xs">Hidden allegiances</div>
                    <div className="text-slate-400 text-[10px] sm:text-xs mt-1">Unconscious protection</div>
                  </div>
                  <div className="bg-neutral-900/60 border border-pink-500/20 rounded-lg p-3 sm:p-4 text-center relative">
                    <Lock size={14} className="absolute top-2 right-2 text-pink-400 opacity-50" />
                    <div className="text-pink-400 font-bold text-xs sm:text-sm mb-1 sm:mb-2">IV. Assumptions</div>
                    <div className="text-slate-300 text-xs">Deep beliefs</div>
                    <div className="text-slate-400 text-[10px] sm:text-xs mt-1">What makes it necessary</div>
                  </div>
                </div>

                <div className="bg-cyan-500/10 border border-amber-500/30 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Lightbulb size={20} className="text-amber-400 flex-shrink-0 mt-1" />
                    <div className="text-xs sm:text-sm text-slate-300">
                      <strong className="text-cyan-300">Example:</strong> Goal: "Delegate more" → Hidden Commitment: "Maintaining control safeguards quality" → Big Assumption: "If I don't do it, it won't meet my standards, which means I've failed"
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Goal Category Selection */}
          {currentStep === 'GOAL_CATEGORY' && (
            <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
              <div className="bg-gradient-to-br from-amber-900/20 to-amber-800/10 border-2 border-amber-500/40 rounded-xl p-4 sm:p-8">
                <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                  <div className="w-8 sm:w-10 h-8 sm:h-10 bg-amber-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-cyan-300 font-bold text-sm">1</span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-bold text-cyan-100 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Select Developmental Domain
                  </h2>
                </div>
                <p className="text-slate-400 mb-4 sm:mb-6 text-xs sm:text-sm">
                  Which life domain contains the improvement goal you want to explore?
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
                          ? 'bg-amber-500/20 border-cyan-400 shadow-lg shadow-cyan-500/20'
                          : 'bg-neutral-900/40 border-slate-700 hover:border-amber-500/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 text-amber-400/70">
                          {React.createElement(getIconComponent(category.iconName) || 'div', { size: 32 })}
                        </div>
                        <h3 className="font-bold text-slate-100 text-sm sm:text-base">{category.label}</h3>
                      </div>
                      <p className="text-xs text-slate-400">
                        {category.goals.length} domains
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
              <div className="bg-gradient-to-br from-amber-900/20 to-amber-800/10 border-2 border-amber-500/40 rounded-xl p-4 sm:p-8">
                <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                  <div className="w-8 sm:w-10 h-8 sm:h-10 bg-amber-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-cyan-300 font-bold text-sm">1</span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-bold text-cyan-100 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Specify Your Goal
                  </h2>
                </div>

                <p className="text-slate-400 mb-4 sm:mb-6 text-xs sm:text-sm">
                  Select the specific improvement you seek, or articulate your own developmental aim.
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
                          ? 'bg-amber-500/20 border-cyan-400 text-cyan-100 font-medium'
                          : 'bg-neutral-900/40 border-slate-700 text-slate-300 hover:border-amber-500/50'
                      }`}
                    >
                      {goal}
                    </button>
                  ))}

                  <button
                    onClick={() => setSelectedGoal('custom')}
                    className={`w-full text-left p-3 sm:p-4 rounded-lg border transition-all text-xs sm:text-sm ${
                      selectedGoal === 'custom'
                        ? 'bg-amber-500/20 border-cyan-400 text-cyan-100 font-medium'
                        : 'bg-neutral-900/40 border-slate-700 text-slate-300 hover:border-amber-500/50'
                    }`}
                  >
                    ✎ Articulate a custom goal...
                  </button>
                </div>

                {selectedGoal === 'custom' && (
                  <div className="mb-4 sm:mb-6">
                    <label className="block text-slate-300 text-xs sm:text-sm mb-2 font-medium">
                      Specify your improvement goal:
                    </label>
                    <input
                      type="text"
                      value={customGoal}
                      onChange={(e) => {
                        setCustomGoal(e.target.value);
                        setCrisisLevel(detectCrisisLevel(e.target.value));
                      }}
                      placeholder="e.g., Increase epistemic humility in decision-making"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-neutral-900 border border-amber-500/30 rounded-lg focus:outline-none focus:border-amber-400 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500"
                      maxLength={100}
                    />
                  </div>
                )}

                {selectedGoal && selectedGoal !== 'custom' && (
                  <div>
                    <label className="block text-slate-300 text-xs sm:text-sm mb-2 font-medium">
                      Contextual specification (optional):
                    </label>
                    <input
                      type="text"
                      value={goalClarification}
                      onChange={(e) => {
                        setGoalClarification(e.target.value);
                        setCrisisLevel(detectCrisisLevel(e.target.value));
                      }}
                      placeholder="e.g., specifically within professional hierarchies"
                      className="w-full px-3 sm:px-4 py-2 bg-neutral-900 border border-amber-500/30 rounded-lg focus:outline-none focus:border-amber-400 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500"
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
                    Behavioral Frequency Assessment
                  </h2>
                </div>

                <p className="text-slate-400 mb-4 sm:mb-6 text-xs sm:text-sm">
                  For each dimension below, rate the frequency/intensity on a 0-5 scale, where 0 = never/not present and 5 = constantly/pervasive.
                </p>

                <div className="space-y-4 sm:space-y-6">
                  {BEHAVIOR_FREQUENCY_QUESTIONS.map((question, index) => (
                    <div key={index} className="bg-neutral-900/60 rounded-lg p-3 sm:p-4 border border-slate-800">
                      <label className="block text-slate-200 text-xs sm:text-sm mb-2 sm:mb-3 font-medium leading-snug">
                        {question.question}
                      </label>
                      <div className="flex items-center gap-2 sm:gap-4">
                        <span className="text-slate-500 text-xs whitespace-nowrap">0: Not present</span>
                        <div className="flex-1 flex gap-1 sm:gap-2">
                          {[0, 1, 2, 3, 4, 5].map(value => (
                            <button
                              key={value}
                              onClick={() => setBehaviorFrequencies(prev => ({
                                ...prev,
                                [question.id]: value
                              }))}
                              className={`flex-1 h-8 sm:h-10 rounded-lg border-2 transition-all text-xs sm:text-sm font-bold ${
                                behaviorFrequencies[question.id] === value
                                  ? 'bg-orange-500 border-orange-400 text-white scale-110'
                                  : 'bg-neutral-800 border-slate-700 text-slate-400 hover:border-orange-500/50'
                              }`}
                            >
                              {value}
                            </button>
                          ))}
                        </div>
                        <span className="text-slate-500 text-xs whitespace-nowrap">5: Pervasive</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3 sm:p-4 mt-4 sm:mt-6">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <AlertCircle size={16} className="text-orange-400 flex-shrink-0 mt-1" />
                    <p className="text-xs sm:text-sm text-slate-300">
                      Precise honesty in this assessment enables more penetrating revelation of your system's underlying logic and commitments.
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
                    Behavioral Pattern Identification
                  </h2>
                </div>

                <p className="text-slate-400 mb-4 sm:mb-6 text-xs sm:text-sm">
                  Select all patterns that characterize your defensive engagement with this change process:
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
                        <div className="w-6 h-6 sm:w-8 sm:h-8 text-orange-400/70 flex-shrink-0">
                          {React.createElement(getIconComponent(pattern.iconName) || 'div', { size: 24 })}
                        </div>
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

                <div className="bg-neutral-900/60 rounded-lg p-3 sm:p-4 border border-slate-800">
                  <label className="block text-slate-300 text-xs sm:text-sm mb-2 font-medium">
                    Additional patterns you observe (optional):
                  </label>
                  <input
                    type="text"
                    value={customBehavior}
                    onChange={(e) => setCustomBehavior(e.target.value)}
                    placeholder="e.g., Strategic reframing of threats to maintain psychological safety"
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
                  <div className="inline-block animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-4 border-amber-500 border-t-transparent mb-4"></div>
                  <p className="text-slate-300 text-base sm:text-lg">Analyzing psychological homeostasis patterns...</p>
                  <p className="text-slate-500 text-xs sm:text-sm mt-2">Revealing hidden competing commitments</p>
                </div>
              ) : (
                <>
                  {/* Review Columns 1 & 2 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                    <div className="bg-cyan-900/20 border border-amber-500/30 rounded-lg p-4 sm:p-6">
                      <div className="flex items-center gap-2 mb-2 sm:mb-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-amber-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-cyan-300 font-bold text-xs sm:text-sm">I</span>
                        </div>
                        <h3 className="text-sm sm:text-lg font-bold text-cyan-100">Improvement Goal</h3>
                      </div>
                      <p className="text-slate-300 text-xs sm:text-sm">{getFullGoalText()}</p>
                    </div>

                    <div className="bg-orange-900/20 border border-orange-500/30 rounded-lg p-4 sm:p-6">
                      <div className="flex items-center gap-2 mb-2 sm:mb-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-orange-300 font-bold text-xs sm:text-sm">II</span>
                        </div>
                        <h3 className="text-sm sm:text-lg font-bold text-orange-100">Behavioral Patterns</h3>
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
                          <span className="text-purple-300 font-bold text-xs sm:text-sm">III</span>
                        </div>
                        <h3 className="text-sm sm:text-lg font-bold text-purple-100">Hidden Competing Commitments</h3>
                      </div>
                      <p className="text-slate-400 text-xs mb-3 sm:mb-4">Unconscious allegiances protecting the current system:</p>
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
                          <span className="text-pink-300 font-bold text-xs sm:text-sm">IV</span>
                        </div>
                        <h3 className="text-sm sm:text-lg font-bold text-pink-100">Big Assumptions</h3>
                      </div>
                      <p className="text-slate-400 text-xs mb-3 sm:mb-4">Foundational beliefs that make competing commitments feel necessary:</p>
                      <ul className="text-slate-300 text-xs sm:text-sm space-y-2 sm:space-y-3">
                        {bigAssumptions.map((a, i) => (
                          <li key={i} className="bg-pink-500/10 border border-pink-500/30 rounded p-2 sm:p-3">
                            <strong className="text-pink-300">#{i + 1}</strong> {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-cyan-500/10 border border-amber-500/30 rounded-lg p-4 sm:p-6 mt-4 sm:mt-6">
                    <div className="flex items-start gap-2 sm:gap-3">
                      <Lightbulb size={20} className="text-amber-400 flex-shrink-0 mt-1" />
                      <div className="text-xs sm:text-sm text-slate-300 space-y-2">
                        <p>
                          <strong className="text-cyan-300">Developmental Engagement:</strong> The goal is not elimination of these commitments—they serve protective functions—but rather conscious exploration and potential evolution of the underlying assumptions that make them feel necessary.
                        </p>
                        <p className="text-slate-400 text-xs">
                          <strong>Reference:</strong> Kegan, R., & Lahey, L. L. (2009). Immunity to Change: How to Overcome It and Unlock Potential in Yourself and Your Organization. Harvard Business School Press.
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
                      Export Analysis
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Complete */}
          {currentStep === 'COMPLETE' && (
            <div className="text-center space-y-4 sm:space-y-6 max-w-2xl mx-auto py-8 sm:py-12">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-cyan-400">
                <Check size={32} className="text-amber-400 sm:w-10 sm:h-10" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-cyan-100 font-display" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                System Revealed
              </h2>
              <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                Your Immunity to Change analysis has been saved. You now possess explicit visibility into the psychological homeostasis that maintains your current equilibrium—the foundation for genuine developmental transformation.
              </p>
              <div className="bg-cyan-900/20 border border-amber-500/30 rounded-lg p-4 sm:p-6">
                <p className="text-slate-300 text-xs sm:text-sm">
                  <strong className="text-cyan-300">Integration Path:</strong> These competing commitments are not obstacles to overcome but wisdom to integrate. Test your big assumptions through small experiments. What becomes possible when you no longer believe these foundational assumptions to be unquestionable truth?
                </p>
              </div>
            </div>
          )}

          {/* Safety Banner */}
          {crisisLevel !== 'none' && (
            <SafetyBanner level={crisisLevel} />
          )}

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-3 sm:p-4 bg-red-900/20 border-2 border-red-500/40 rounded-lg">
              <p className="text-red-300 text-xs sm:text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="bg-neutral-900 border-t border-amber-500/20 p-3 sm:p-6 flex items-center justify-between gap-2">
          <button
            onClick={handleBack}
            disabled={currentStep === 'INTRODUCTION' || isGenerating}
            className="px-3 sm:px-6 py-2 border-2 border-amber-500 text-cyan-300 rounded-lg hover:bg-cyan-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 sm:gap-2 text-xs sm:text-base"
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
