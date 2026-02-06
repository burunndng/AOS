import React, { useState, useEffect, ElementType } from 'react';
import {
  KeganAssessmentSession,
  KeganAssessmentStep,
  KeganResponse,
  KeganPrompt,
  KeganDomain,
  KeganStage,
  KeganProbeSession,
  IntegratedInsight
} from '../../types.ts';
import { X, ArrowLeft, ArrowRight, Sparkles, Brain, Users, Target, MessageSquare, User, Download } from 'lucide-react';
import * as aiService from '../../services/aiService.ts';
import * as ragService from '../../services/ragService.ts';
import KeganPostDialogueProbe from '../shared/KeganPostDialogueProbe.tsx';

interface KeganAssessmentWizardProps {
  onClose: () => void;
  onSave: (session: KeganAssessmentSession) => void;
  session: KeganAssessmentSession | null;
  setDraft: (session: KeganAssessmentSession | null) => void;
  userId: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, wizardType: string, sessionId: string) => void;
}

// Research-validated prompts based on Kegan & Lahey's work and the Subject-Object Interview
const KEGAN_PROMPTS: KeganPrompt[] = [
  // RELATIONSHIPS
  {
    id: 'rel-1',
    domain: 'Relationships',
    prompt: 'Describe a recent conflict or disagreement with someone important to you. What made it difficult?',
    instruction: 'Focus on how you experienced the conflict internally, not just what happened. What felt at stake for you?',
    stage3Indicator: 'Focus on preserving harmony, fear of disapproval, worry about what others think, feeling like "I am the relationship"',
    stage4Indicator: 'Focus on boundaries, your own principles being violated, maintaining integrity while negotiating, "I have relationships"',
    stage5Indicator: 'Awareness of multiple valid perspectives, seeing your own ideology as partial, comfort with paradox and incompleteness'
  },
  {
    id: 'rel-2',
    domain: 'Relationships',
    prompt: 'When someone you respect criticizes you, what goes through your mind? How do you typically respond?',
    instruction: 'Be honest about your internal experience, not what you think you "should" feel.',
    stage3Indicator: 'Devastated, identity threatened, need to repair relationship immediately, can\'t separate criticism from self-worth',
    stage4Indicator: 'Can evaluate if criticism is valid, defend principles, might feel annoyed but not threatened, "that\'s their perspective"',
    stage5Indicator: 'Curious about what\'s generating their view, see criticism as information about the system, grateful for seeing blind spots'
  },
  // WORK & PURPOSE
  {
    id: 'work-1',
    domain: 'Work & Purpose',
    prompt: 'How do you know if you\'re doing meaningful work? What tells you your work matters?',
    instruction: 'What\'s your actual experience, not what you wish it was.',
    stage3Indicator: 'Others\' approval, recognition, being valued by team/boss, fulfilling role expectations, "they need me"',
    stage4Indicator: 'Alignment with internal values/goals, measurable impact on chosen mission, self-defined standards of excellence',
    stage5Indicator: 'Awareness that "meaningfulness" is constructed, multiple valid frames, comfort with work serving different purposes'
  },
  {
    id: 'work-2',
    domain: 'Work & Purpose',
    prompt: 'Imagine your current role or career path is no longer an option. How would you experience that?',
    instruction: 'What would be hardest about this loss? What does this tell you about your relationship to your work?',
    stage3Indicator: 'Loss of identity, "I don\'t know who I\'d be," social identity crisis, fear of disappointing others',
    stage4Indicator: 'Loss of progress toward goals, need to rebuild strategic plan, frustration but would adapt with new direction',
    stage5Indicator: 'Recognition that identity transcends roles, opportunity to question assumptions, awareness of attachment to "career self"'
  },
  // VALUES & BELIEFS
  {
    id: 'values-1',
    domain: 'Values & Beliefs',
    prompt: 'Describe a core value or belief that\'s important to you. How did you come to hold this value?',
    instruction: 'Trace the origin. Did you choose it or absorb it? Could you change it?',
    stage3Indicator: 'Absorbed from important others, community, culture; difficulty imagining not holding it; "it\'s just right"',
    stage4Indicator: 'Examined and chosen, can articulate why, aware others disagree, consciously authored, "I decided this matters"',
    stage5Indicator: 'Awareness the value serves a purpose in a context, can see it as historically/culturally embedded, holds it lightly'
  },
  {
    id: 'values-2',
    domain: 'Values & Beliefs',
    prompt: 'Think of a time when two of your deeply held values came into conflict. How did you resolve it?',
    instruction: 'What was that experience like? Could you hold both as valid?',
    stage3Indicator: 'Confused, paralyzed, looked to others for "right answer," felt torn between loyalties',
    stage4Indicator: 'Analyzed priorities, made conscious choice based on hierarchy of values, possibly felt loss but had clarity',
    stage5Indicator: 'Comfortable holding paradox, both/and thinking, saw conflict as revealing limits of value system itself'
  },
  // CONFLICT & FEEDBACK
  {
    id: 'conflict-1',
    domain: 'Conflict & Feedback',
    prompt: 'When you receive feedback that challenges your self-image, what happens internally?',
    instruction: 'Be specific. What sensations, thoughts, emotions arise? How long does it take to process?',
    stage3Indicator: 'Self-image feels threatened, defensive, need to explain/justify, seek reassurance, questioning whole self',
    stage4Indicator: 'Can hear it as data, evaluate validity against internal standards, minor identity threat, recover fairly quickly',
    stage5Indicator: 'Curious about gap between self-image and feedback, question the "self-image" itself, meta-awareness of ego defending'
  },
  {
    id: 'conflict-2',
    domain: 'Conflict & Feedback',
    prompt: 'Describe a situation where you had to stand against group consensus. What was most difficult about it?',
    instruction: 'Not whether you did it, but what internal experience it produced.',
    stage3Indicator: 'Terrifying, felt like betrayal, worried about exclusion, needed validation afterward, "maybe I\'m wrong"',
    stage4Indicator: 'Difficult but manageable, believed in position, maintained conviction despite pressure, lonely but clear',
    stage5Indicator: 'Aware of social construction of "consensus," curious about own need to dissent, holds position without attachment'
  },
  // IDENTITY & SELF
  {
    id: 'identity-1',
    domain: 'Identity & Self',
    prompt: 'Complete this sentence in at least 3-4 different ways: "I am..."',
    instruction: 'After each one, ask: Is this something I HAVE (can observe) or something I AM (can\'t separate from)?',
    stage3Indicator: 'Mostly roles and relationships, "I am a mother/teacher/friend," difficulty separating from identifications',
    stage4Indicator: 'Mix of roles (have) and values/characteristics (am), some awareness of difference, "I am someone who values..."',
    stage5Indicator: 'Aware that all descriptions are partial, resistance to fixed identity, "I am a process," meta-awareness of constructing self'
  },
  {
    id: 'identity-2',
    domain: 'Identity & Self',
    prompt: 'What would you lose if you changed fundamentally as a person? What would that cost you?',
    instruction: 'Imagine becoming quite different. What feels impossible to lose?',
    stage3Indicator: 'Everything, can\'t imagine it, "I\'d lose myself," relationships would collapse, no continuity of self',
    stage4Indicator: 'Might lose some goals/plans, but core authorship remains, could rebuild identity around different values',
    stage5Indicator: 'Recognition that self is always changing, attachment to continuity is the issue, loss is inherent in transformation'
  }
];

const STEPS: KeganAssessmentStep[] = [
  'INTRODUCTION',
  'RELATIONSHIPS',
  'WORK_PURPOSE',
  'VALUES_BELIEFS',
  'CONFLICT_FEEDBACK',
  'IDENTITY_SELF',
  'ANALYSIS',
  'RESULTS',
  'REFLECTION'
];

const domainIcons: Record<KeganDomain, ElementType> = {
  'Relationships': Users,
  'Work & Purpose': Target,
  'Values & Beliefs': Brain,
  'Conflict & Feedback': MessageSquare,
  'Identity & Self': User
};

export default function KeganAssessmentWizard({ onClose, onSave, session: draft, setDraft, userId, insightContext, markInsightAsAddressed }: KeganAssessmentWizardProps) {
  const [session, setSession] = useState<KeganAssessmentSession>(draft || {
    id: `kegan-${Date.now()}`,
    date: new Date().toISOString(),
    responses: []
  });

  const [currentStep, setCurrentStep] = useState<KeganAssessmentStep>('INTRODUCTION');
  const [currentResponse, setCurrentResponse] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  // FIX: Added useState for error state
  const [error, setError] = useState<string | null>(null);
  const [showProbeDialogue, setShowProbeDialogue] = useState(false);
  const [probeSession, setProbeSession] = useState<KeganProbeSession | null>(null);
  const [ragSyncing, setRagSyncing] = useState(false);
  const [linkedInsightId, setLinkedInsightId] = useState<string | undefined>(draft?.linkedInsightId || insightContext?.id);

  useEffect(() => { if (draft) setSession(draft); }, [draft]);

  // Sync linkedInsightId with insightContext changes
  useEffect(() => {
    if (insightContext && linkedInsightId !== insightContext.id) {
      setLinkedInsightId(insightContext.id);
    }
  }, [insightContext]);

  const handleSaveDraftAndClose = () => { setDraft(session); onClose(); };

  const handleCompleteWithRAG = async (completedSession: KeganAssessmentSession) => {
    setRagSyncing(true);
    try {
      // Generate RAG insights
      const insights = await ragService.generateSessionInsights(userId, {
        responses: completedSession.responses.map(r => ({
          domain: r.domain,
          response: r.response,
        })),
        developmentalStage: completedSession.overallInterpretation?.centerOfGravity || 'unknown',
      }, 'kegan_assessment');

      // Sync the completed session to backend
      await ragService.syncUserSession(userId, {
        sessionId: completedSession.id,
        userId: userId,
        type: 'kegan_assessment',
        content: {
          domainsExplored: Array.from(new Set(completedSession.responses.map(r => r.domain))),
          responsesProvided: completedSession.responses.length,
          detectedStage: completedSession.overallInterpretation?.centerOfGravity || '',
        },
        insights: insights.metadata?.insights || [],
        createdAt: new Date().toISOString(),
      });

      // Mark Intelligence Hub insight as addressed
      if (linkedInsightId) {
        markInsightAsAddressed(linkedInsightId, 'Kegan Assessment', completedSession.id);
      }

      console.log('[KeganAssessmentWizard] Session synced and indexed');
    } catch (err) {
      console.error('[KeganAssessmentWizard] RAG sync error:', err);
      // Don't block completion if RAG fails
    } finally {
      setRagSyncing(false);
    }
  };

  const getCurrentDomain = (): KeganDomain | null => {
    const domainMap: Record<string, KeganDomain> = {
      'RELATIONSHIPS': 'Relationships',
      'WORK_PURPOSE': 'Work & Purpose',
      'VALUES_BELIEFS': 'Values & Beliefs',
      'CONFLICT_FEEDBACK': 'Conflict & Feedback',
      'IDENTITY_SELF': 'Identity & Self'
    };
    return domainMap[currentStep] || null;
  };

  const getCurrentPrompts = (): KeganPrompt[] => {
    const domain = getCurrentDomain();
    return domain ? KEGAN_PROMPTS.filter(p => p.domain === domain) : [];
  };

  const getCurrentPromptIndex = (): number => {
    const domain = getCurrentDomain();
    if (!domain) return 0;
    const domainResponses = session.responses.filter(r => r.domain === domain);
    return domainResponses.length;
  };

  const currentPrompts = getCurrentPrompts();
  const currentPromptIndex = getCurrentPromptIndex();
  const currentPrompt = currentPrompts[currentPromptIndex];

  const canProceedToNext = () => {
    if (isAnalyzing) return false;
    // For prompt steps, check if response is valid
    if (['RELATIONSHIPS', 'WORK_PURPOSE', 'VALUES_BELIEFS', 'CONFLICT_FEEDBACK', 'IDENTITY_SELF'].includes(currentStep)) {
      return currentResponse.trim().length > 30;
    }
    // For other steps, always allow proceeding unless currently analyzing
    return true;
  };

  const handleNext = async () => {
    // FIX: Set error state to null at the beginning of the function
    setError(null);
    let tempResponses = session.responses; // Use current state as base for mutation in this function call

    // 1. If currently on a prompt step, validate and capture response
    const isPromptStep = ['RELATIONSHIPS', 'WORK_PURPOSE', 'VALUES_BELIEFS', 'CONFLICT_FEEDBACK', 'IDENTITY_SELF'].includes(currentStep);
    if (isPromptStep) {
      if (!currentResponse.trim() || currentResponse.trim().length < 30) {
        // FIX: Set error state when validation fails
        setError("Please write at least 30 characters for your response.");
        return;
      }
      if (currentPrompt) { // Ensure currentPrompt is defined before attempting to add response
        const newResponse: KeganResponse = {
          promptId: currentPrompt.id,
          domain: currentPrompt.domain,
          response: currentResponse.trim()
        };
        tempResponses = [...tempResponses, newResponse]; // Add new response to temp array
        setCurrentResponse(''); // Clear input for next prompt
      }
    }

    // 2. Determine the next wizard step
    let nextStep: KeganAssessmentStep = currentStep;
    const currentStepIndex = STEPS.indexOf(currentStep);
    const currentDomain = getCurrentDomain(); // Based on currentStep

    if (currentStep === 'INTRODUCTION') {
        nextStep = 'RELATIONSHIPS';
    } else if (currentDomain) { // If it's one of the domain-specific prompt steps
        const domainResponsesCount = tempResponses.filter(r => r.domain === currentDomain).length;
        const totalDomainPrompts = KEGAN_PROMPTS.filter(p => p.domain === currentDomain).length;

        if (domainResponsesCount === totalDomainPrompts) {
            // All prompts for the current domain are now collected. Move to the *next sequential major step*.
            if (currentStep === 'IDENTITY_SELF') {
                nextStep = 'ANALYSIS';
            } else {
                nextStep = STEPS[currentStepIndex + 1]; // Move to next domain step (e.g., WORK_PURPOSE)
            }
        } else {
            // Not all prompts for the current domain are collected yet. Stay on this domain step.
            // `currentPrompt` will automatically update for the next prompt in the sequence.
            nextStep = currentStep;
        }
    } else if (currentStep === 'RESULTS') {
        nextStep = 'REFLECTION';
    } else if (currentStep === 'REFLECTION') {
        // Final step - save and close
        setSession(prev => ({ ...prev!, responses: tempResponses })); // Ensure final responses are part of session for onSave
        const completedSession = { ...session, responses: tempResponses, linkedInsightId } as KeganAssessmentSession;
        onSave(completedSession); // Pass the updated session to onSave
        handleCompleteWithRAG(completedSession);
        onClose();
        return; // Exit
    }
    // No explicit handling for 'ANALYSIS' step here, as `performAnalysis` handles its own `setCurrentStep` to 'RESULTS'

    // 3. Update main session state with new responses and move to next step
    setSession(prev => ({ ...prev!, responses: tempResponses }));
    setCurrentStep(nextStep);

    // 4. Trigger analysis if transitioning to the 'ANALYSIS' step
    if (nextStep === 'ANALYSIS' && currentStep !== 'ANALYSIS') {
        await performAnalysis();
    }
  };
  
  const handleBack = () => {
    const currentStepIndex = STEPS.indexOf(currentStep);
    if (currentStepIndex > 0) {
      setCurrentStep(STEPS[currentStepIndex - 1]);
    }
  };

  const handleDownload = () => {
    const content = `# Kegan Developmental Stage Assessment
Date: ${new Date(session.date).toLocaleDateString()}

## Your Responses

${session.responses.map(r => `### ${r.domain}
**Prompt:** ${KEGAN_PROMPTS.find(p => p.id === r.promptId)?.prompt}
**Response:** ${r.response}
`).join('\n')}

## Interpretation

${session.overallInterpretation ? `
**Center of Gravity:** ${session.overallInterpretation.centerOfGravity}
**Confidence:** ${session.overallInterpretation.confidence}

**Full Analysis:**
${session.overallInterpretation.fullAnalysis}

**Developmental Edge:**
${session.overallInterpretation.developmentalEdge}

**Recommendations:**
${session.overallInterpretation.recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}
` : 'Analysis pending'}

## Your Reflection
${session.selfReflection || 'Not yet completed'}
`;

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kegan-assessment-${new Date().toISOString().split('T')[0]}.md`;
    a.click();
  };

  const performAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const interpretation = await aiService.analyzeKeganStage(session.responses); 
      setSession(prev => ({
        ...prev,
        overallInterpretation: interpretation
      }));
      // Auto-advance to RESULTS after successful analysis, without artificial delay
      setCurrentStep('RESULTS');
    } catch (error) {
      console.error('Analysis error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      setAnalysisError(`Analysis failed: ${errorMessage}. Please try again or check your API key configuration.`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const renderIntroduction = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center space-y-4">
        <Brain size={64} className="mx-auto text-accent" />
        <h2 className="text-3xl font-bold text-slate-100">Kegan Developmental Stage Assessment</h2>
        <p className="text-slate-300 max-w-2xl mx-auto leading-relaxed">
          This assessment explores your "center of gravity" across Robert Kegan's stages of adult development:
          the Socialized Mind, Self-Authoring Mind, and Self-Transforming Mind.
        </p>
      </div>

      <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6 space-y-4">
        <h3 className="text-xl font-bold text-slate-100">The Three Stages</h3>

        <div className="space-y-4">
          <div className="border-l-4 border-blue-500 pl-4">
            <h4 className="font-bold text-blue-300">Socialized Mind (Stage 3)</h4>
            <p className="text-sm text-slate-300 mt-1">
              You are shaped by the expectations and judgments of your environment. Your sense of self is embedded in relationships.
              Approval, disapproval, and interpersonal conflict directly affect your identity. You cannot fully step back from
              your relationships to examine them objectively.
            </p>
            <p className="text-xs text-slate-400 mt-2 italic">
              Subject to: relationships, others' expectations, social roles<br/>
              Object: impulses, needs, perceptions
            </p>
          </div>

          <div className="border-l-4 border-purple-500 pl-4">
            <h4 className="font-bold text-purple-300">Self-Authoring Mind (Stage 4)</h4>
            <p className="text-sm text-slate-300 mt-1">
              You have your own internal compass, ideology, and values. You can step back from relationships and social
              expectations to make your own judgments. You create your identity and take responsibility for it. However,
              you may be unable to see your own ideology as partial or limited.
            </p>
            <p className="text-xs text-slate-400 mt-2 italic">
              Subject to: your ideology, internal system, identity<br/>
              Object: relationships, expectations, social roles
            </p>
          </div>

          <div className="border-l-4 border-amber-500 pl-4">
            <h4 className="font-bold text-amber-300">Self-Transforming Mind (Stage 5)</h4>
            <p className="text-sm text-slate-300 mt-1">
              You can step back from your own ideology and identity to see them as partial and incomplete. You can hold
              contradictions, multiple perspectives, and paradoxes without needing to resolve them. You recognize that
              all systems (including your own) are constructions and remain open to ongoing transformation.
            </p>
            <p className="text-xs text-slate-400 mt-2 italic">
              Subject to: dialectical process, transformation itself<br/>
              Object: ideology, identity, authorship
            </p>
          </div>
        </div>
      </div>

      <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-4">
        <h4 className="font-bold text-amber-300 flex items-center gap-2 mb-2">
          <Sparkles size={18} />
          Important Notes
        </h4>
        <ul className="text-sm text-slate-300 space-y-2">
          <li>• Later stages are not "better" - they're more complex and come with their own challenges</li>
          <li>• Most people are in transition between stages, not cleanly "at" one stage</li>
          <li>• You may show different stages in different life domains</li>
          <li>• This is descriptive, not prescriptive - development can't be forced</li>
          <li>• Answer honestly from your actual experience, not how you think you "should" be</li>
        </ul>
      </div>

      <div className="text-center space-y-2">
        <p className="text-slate-400 text-sm">
          You'll be asked 10 questions across 5 domains. Take your time and be honest.
          Your answers will be analyzed to identify your developmental center of gravity.
        </p>
        <p className="text-accent text-sm font-semibold">
          ⏱️ Estimated time: 15-20 minutes
        </p>
      </div>
    </div>
  );

  const renderPromptStep = () => {
    if (!currentPrompt) return null;

    const Icon = domainIcons[currentPrompt.domain];
    const domainResponses = session.responses.filter(r => r.domain === currentPrompt.domain);
    const totalDomainPrompts = KEGAN_PROMPTS.filter(p => p.domain === currentPrompt.domain).length;

    return (
      <div className="space-y-4 sm:space-y-6 animate-fade-in">
        <div className="flex items-center gap-2 sm:gap-3">
          <Icon size={24} className="text-accent shrink-0" />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-2xl font-bold text-slate-100 truncate">{currentPrompt.domain}</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Q {domainResponses.length + 1}/{totalDomainPrompts}
            </p>
          </div>
        </div>

        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 sm:p-6 space-y-3 sm:space-y-4">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-100 mb-1 sm:mb-2">{currentPrompt.prompt}</h3>
            <p className="text-xs sm:text-sm text-slate-400 italic">{currentPrompt.instruction}</p>
          </div>

          <textarea
            value={currentResponse}
            onChange={(e) => setCurrentResponse(e.target.value)}
            className="w-full h-40 sm:h-48 bg-neutral-900/50 border border-neutral-700 rounded-lg p-2 sm:p-4 text-xs sm:text-base text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-accent/50"
            placeholder="Write about your experience..."
          />

          <p className="text-xs text-slate-500">
            Minimum 30 characters. Current: {currentResponse.length}
          </p>
        </div>

        <details className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-2 sm:p-4">
          <summary className="text-xs sm:text-sm font-semibold text-blue-300 cursor-pointer">
            What to look for
          </summary>
          <div className="mt-2 sm:mt-3 space-y-1 sm:space-y-2 text-xs text-slate-300">
            <p><strong className="text-blue-300">Socialized Mind signs:</strong> {currentPrompt.stage3Indicator}</p>
            <p><strong className="text-purple-300">Self-Authoring signs:</strong> {currentPrompt.stage4Indicator}</p>
            <p><strong className="text-amber-300">Self-Transforming signs:</strong> {currentPrompt.stage5Indicator}</p>
          </div>
        </details>
      </div>
    );
  };

  const renderAnalysis = () => (
    <div className="space-y-6 animate-fade-in text-center">
      {analysisError ? (
        <>
          <div className="mx-auto w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center">
            <X size={32} className="text-red-400" />
          </div>
          <h2 className="text-3xl font-bold text-slate-100">Analysis Failed</h2>
          <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-6 max-w-2xl mx-auto">
            <p className="text-red-300">{analysisError}</p>
          </div>
          <button
            onClick={() => {
              setAnalysisError(null);
              performAnalysis();
            }}
            className="px-6 py-3 btn-luminous rounded-lg font-semibold mx-auto"
          >
            Try Again
          </button>
          <button
            onClick={() => setCurrentStep('IDENTITY_SELF')}
            className="block mx-auto text-slate-400 hover:text-slate-300 text-sm underline"
          >
            Go back to review your responses
          </button>
        </>
      ) : (
        <>
          <Sparkles size={64} className="mx-auto text-accent animate-pulse" />
          <h2 className="text-3xl font-bold text-slate-100">Analyzing Your Responses</h2>
          <p className="text-slate-300 max-w-2xl mx-auto">
            The AI is examining your responses for patterns in meaning-making structure, what appears to be
            subject (embedded in) vs. object (can observe), and developmental center of gravity...
          </p>
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
        </>
      )}
    </div>
  );

  const renderResults = () => {
    if (!session.overallInterpretation) {
      return (
        <div className="space-y-6 animate-fade-in text-center">
          <div className="mx-auto w-16 h-16 bg-amber-900/20 rounded-full flex items-center justify-center">
            <Sparkles size={32} className="text-amber-400" />
          </div>
          <h2 className="text-3xl font-bold text-slate-100">No Analysis Results</h2>
          <p className="text-slate-300 max-w-2xl mx-auto">
            Your responses haven't been analyzed yet, or the analysis failed. Please go back to complete the assessment or retry the analysis.
          </p>
          <button
            onClick={() => setCurrentStep('ANALYSIS')}
            className="px-6 py-3 btn-luminous rounded-lg font-semibold mx-auto"
          >
            Go to Analysis
          </button>
        </div>
      );
    }

    const { centerOfGravity, confidence, domainVariation, developmentalEdge, recommendations, fullAnalysis } = session.overallInterpretation;

    const stageColors: Record<KeganStage, string> = {
      'Socialized Mind': 'text-blue-300',
      'Socialized/Self-Authoring Transition': 'text-blue-300',
      'Self-Authoring Mind': 'text-purple-300',
      'Self-Authoring/Self-Transforming Transition': 'text-purple-300',
      'Self-Transforming Mind': 'text-amber-300'
    };

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-100 mb-2">Your Developmental Profile</h2>
          <p className="text-slate-400">Based on your responses</p>
        </div>

        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-accent/30 rounded-lg p-8 text-center">
          <p className="text-sm text-slate-400 mb-2">Center of Gravity</p>
          <h3 className={`text-4xl font-bold mb-3 ${stageColors[centerOfGravity]}`}> 
            {centerOfGravity}
          </h3>
          <p className="text-sm text-slate-400">Confidence: {confidence}</p>
        </div>

        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6 space-y-4">
          <h3 className="text-xl font-bold text-slate-100">Full Analysis</h3>
          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{fullAnalysis}</p>
        </div>

        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6 space-y-4">
          <h3 className="text-xl font-bold text-slate-100">Domain Variation</h3>
          <p className="text-sm text-slate-400 mb-4">
            You may show different stages in different life areas. This is normal.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            {Object.entries(domainVariation).map(([domain, stage]) => {
              const Icon = domainIcons[domain as KeganDomain];
              const typedStage = stage as KeganStage;
              return (
                <div key={domain} className="bg-neutral-900/50 rounded-lg p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
                  <Icon size={20} className="text-accent flex-shrink-0 sm:w-6 sm:h-6" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-200">{domain}</p>
                    <p className={`text-xs ${stageColors[typedStage]} truncate`}>{typedStage}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6 space-y-4">
          <h3 className="text-xl font-bold text-slate-100">Your Developmental Edge</h3>
          <p className="text-slate-300 leading-relaxed">{developmentalEdge}</p>
        </div>

        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6 space-y-4">
          <h3 className="text-xl font-bold text-slate-100">Recommendations</h3>
          <ul className="space-y-3">
            {recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="text-accent font-bold mt-0.5">{idx + 1}.</span>
                <span className="text-slate-300">{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-4">
          <p className="text-sm text-slate-300">
            <strong className="text-amber-300">Remember:</strong> This is an AI-assisted assessment, not a formal Subject-Object Interview.
            For a validated assessment, work with a trained developmental psychologist. Use these insights as a starting point
            for self-reflection and growth.
          </p>
        </div>
      </div>
    );
  };

  const renderReflection = () => (
    <div className="space-y-6 animate-fade-in">
      {insightContext && (
        <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
          <p className="text-sm text-blue-200">
            <strong>Working with pattern:</strong> "{insightContext.detectedPattern}"
          </p>
        </div>
      )}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-100 mb-2">Reflection</h2>
        <p className="text-slate-400">What do you make of these results?</p>
      </div>

      <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-100">Optional: Reflect on your assessment</h3>
        <p className="text-sm text-slate-400">
          After seeing your results, what resonates? What surprises you? What questions does this raise?
        </p>
        <textarea
          value={session.selfReflection || ''}
          onChange={(e) => setSession(prev => ({ ...prev, selfReflection: e.target.value }))}
          className="w-full h-32 bg-neutral-900/50 border border-neutral-700 rounded-lg p-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-accent/50"
          placeholder="Your reflections (optional)..."
        />
      </div>

      <div className="bg-accent/10 border border-accent/30 rounded-lg p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Brain size={24} className="text-accent mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-accent mb-2">Go Deeper: Interactive Developmental Probe</h3>
            <p className="text-sm text-slate-300 mb-4">
              Move beyond the static assessment to an interactive dialogue that tests the edges of your meaning-making system.
              This probe uses three specialized techniques to reveal what you can't yet see about your developmental structure.
            </p>
            <button
              onClick={() => setShowProbeDialogue(true)}
              className="bg-accent hover:bg-accent/90 text-slate-900 font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition"
            >
              <Brain size={20} />
              Launch Interactive Probe
            </button>
            {probeSession && (
              <p className="text-xs text-accent mt-2">✓ Probe completed - insights integrated</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
        <h4 className="font-semibold text-blue-300 mb-2">Next Steps</h4>
        <ul className="text-sm text-slate-300 space-y-2">
          <li>• Review the Subject-Object Explorer tool to work with specific patterns</li>
          <li>• Consider practices that support developmental growth (meditation, therapy, shadow work)</li>
          <li>• Retake this assessment in 6-12 months to track changes</li>
          <li>• Discuss results with a therapist, coach, or developmental guide</li>
        </ul>
      </div>
    </div>
  );

  const stepIndex = STEPS.indexOf(currentStep);
  const progress = ((stepIndex) / (STEPS.length - 1)) * 100;

  return (
    <div className="fixed inset-0 bg-black/80 animate-fade-in z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="bg-neutral-900 border-x sm:border border-neutral-700 rounded-none sm:rounded-xl w-full sm:max-w-2xl lg:max-w-4xl h-full sm:h-auto max-h-full sm:max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-neutral-900 border-b border-neutral-700 p-3 sm:p-6 z-10">
          <div className="flex items-center justify-between mb-3 sm:mb-4 gap-2">
            <h1 className="text-lg sm:text-2xl font-bold text-slate-100 truncate">Kegan Stage</h1>
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                onClick={handleDownload}
                className="p-2 hover:bg-neutral-800 rounded-lg transition"
                title="Download Report"
              >
                <Download size={18} className="text-slate-400" />
              </button>
              <button
                onClick={handleSaveDraftAndClose}
                className="p-2 hover:bg-neutral-800 rounded-lg transition"
                title="Save Draft & Close"
              >
                <X size={20} className="text-slate-400" />
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-neutral-800 rounded-full h-2">
            <div
              className="bg-accent rounded-full h-2 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1.5 sm:mt-2 text-[10px] sm:text-xs text-slate-500">
            <span>Step {stepIndex + 1} of {STEPS.length}</span>
            {['RELATIONSHIPS', 'WORK_PURPOSE', 'VALUES_BELIEFS', 'CONFLICT_FEEDBACK', 'IDENTITY_SELF'].includes(currentStep) && (
              <span className="text-accent font-semibold">
                Question {session.responses.length + 1} of {KEGAN_PROMPTS.length}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6">
          {/* FIX: Display error message */}
          {error && (
            <div className="bg-red-900/30 border border-red-700 rounded-md p-3 mb-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}
          {currentStep === 'INTRODUCTION' && renderIntroduction()}
          {['RELATIONSHIPS', 'WORK_PURPOSE', 'VALUES_BELIEFS', 'CONFLICT_FEEDBACK', 'IDENTITY_SELF'].includes(currentStep) && renderPromptStep()}
          {currentStep === 'ANALYSIS' && renderAnalysis()}
          {currentStep === 'RESULTS' && renderResults()}
          {currentStep === 'REFLECTION' && renderReflection()}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-neutral-900 border-t border-neutral-700 p-3 sm:p-6 flex justify-between gap-2">
          <button
            onClick={handleBack}
            disabled={stepIndex === 0}
            className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-neutral-800 text-slate-300 rounded-lg hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm sm:text-base"
          >
            <ArrowLeft size={18} className="sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <button
            onClick={handleNext}
            disabled={!canProceedToNext()}
            className="flex items-center gap-1 sm:gap-2 px-4 sm:px-6 py-2 btn-luminous rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition text-sm sm:text-base"
          >
            {currentStep === 'REFLECTION' ? 'Complete' : 'Next'}
            {currentStep !== 'REFLECTION' && <ArrowRight size={18} className="sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {/* Interactive Probe Dialogue */}
      {showProbeDialogue && (
        <KeganPostDialogueProbe
          assessmentSession={session}
          onClose={() => setShowProbeDialogue(false)}
          onComplete={(completedProbeSession) => {
            setProbeSession(completedProbeSession);
            setShowProbeDialogue(false);
          }}
        />
      )}
    </div>
  );
}
