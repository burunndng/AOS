/**
 * Schema Detective Wizard
 * 
 * A multi-phase wizard for identifying Early Maladaptive Schemas (EMS) based on
 * Jeffrey Young's Schema Therapy framework. Guides users through 4 assessments:
 * 1. Core Schema Assessment - Identify primary EMS
 * 2. Mode Identification - Discover active schema modes
 * 3. Coping Style Assessment - Understand coping patterns
 * 4. Trigger Pattern Analysis - Map emotional triggers
 * 
 * Integrates with Intelligence Hub for cross-modal insights.
 */

import React, { useState, useEffect } from 'react';
import { X, ArrowLeft, ArrowRight, Check, Download, Brain, Shield, Zap, Target, Sparkles, ChevronRight, AlertCircle, RefreshCw, ClipboardList, Activity, Heart, Clock, TrendingUp, MapPin } from 'lucide-react';
import type {
  SchemaTestId,
  SchemaTestResponse,
  SchemaTestResult,
  SchemaSession,
  SchemaUnifiedProfile,
  SchemaTestDefinition,
  IntegratedInsight
} from '../../types';
import {
  SCHEMA_TESTS,
  EMSA_90_ITEMS,
  analyzeSchemaTestResponses,
  synthesizeSchemaProfile
} from '../../services/schemaTherapyService';

interface SchemaDetectiveWizardProps {
  onClose: () => void;
  onSave: (session: SchemaSession) => void;
  session?: SchemaSession | null;
  setDraft?: (session: SchemaSession | null) => void;
  userId?: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
}

type WizardPhase = 'welcome' | 'test-selection' | 'test-questions' | 'analyzing' | 'test-results' | 'unified-profile' | 'synthesis' | 'complete';

const TEST_ICONS: Record<SchemaTestId, React.ReactNode> = {
  'core-schema': <Brain className="w-6 h-6" />,
  'mode-identification': <Shield className="w-6 h-6" />,
  'coping-style': <Zap className="w-6 h-6" />,
  'trigger-pattern': <Target className="w-6 h-6" />
};

const TEST_COLORS: Record<SchemaTestId, string> = {
  'core-schema': 'from-blue-600/30 to-blue-800/30 border-blue-500/40',
  'mode-identification': 'from-purple-600/30 to-purple-800/30 border-purple-500/40',
  'coping-style': 'from-amber-600/30 to-amber-800/30 border-amber-500/40',
  'trigger-pattern': 'from-rose-600/30 to-rose-800/30 border-rose-500/40'
};

export default function SchemaDetectiveWizard({
  onClose,
  onSave,
  session: existingSession,
  setDraft,
  userId,
  insightContext,
  markInsightAsAddressed
}: SchemaDetectiveWizardProps) {
  // Session state
  const [sessionId] = useState(() => existingSession?.sessionId || `schema-${Date.now()}`);
  const [phase, setPhase] = useState<WizardPhase>('welcome');
  const [completedTests, setCompletedTests] = useState<SchemaTestId[]>(existingSession?.completedTests || []);
  const [testResults, setTestResults] = useState<Record<SchemaTestId, SchemaTestResult>>(existingSession?.testResults || {} as Record<SchemaTestId, SchemaTestResult>);
  const [unifiedProfile, setUnifiedProfile] = useState<SchemaUnifiedProfile | undefined>(existingSession?.unifiedProfile);
  const [linkedInsightId, setLinkedInsightId] = useState<string | undefined>(existingSession?.linkedInsightId || insightContext?.id);

  // Current test state
  const [activeTest, setActiveTest] = useState<SchemaTestId | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<SchemaTestResponse[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [userNarrative, setUserNarrative] = useState('');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get test definitions
  const allTests = Object.values(SCHEMA_TESTS).sort((a, b) => a.recommendedOrder - b.recommendedOrder);

  // Sync linkedInsightId with insightContext changes
  useEffect(() => {
    if (insightContext && linkedInsightId !== insightContext.id) {
      setLinkedInsightId(insightContext.id);
    }
  }, [insightContext, linkedInsightId]);

  // Build current session object
  const buildSession = (): SchemaSession => ({
    sessionId,
    userId: userId || null,
    createdAt: existingSession?.createdAt || new Date().toISOString(),
    lastUpdatedAt: new Date().toISOString(),
    completedTests,
    testResults,
    unifiedProfile,
    linkedInsightId
  });

  // Handle starting a test
  const handleStartTest = (testId: SchemaTestId) => {
    setActiveTest(testId);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setCurrentAnswer('');
    setUserNarrative('');
    setError(null);
    setPhase('test-questions');
  };

  // Handle answering a question
  const handleAnswerQuestion = () => {
    if (!activeTest || !currentAnswer) return;

    let questionId: string;
    let response: string | number;
    let totalQuestions: number;

    // EMSA 90-item test
    if (activeTest === 'core-schema') {
      const currentItem = EMSA_90_ITEMS[currentQuestionIndex];
      questionId = currentItem.id;
      response = Number(currentAnswer); // Likert value 1-6
      totalQuestions = EMSA_90_ITEMS.length;
    } else {
      // Other tests use narrative
      const testDef = SCHEMA_TESTS[activeTest];
      questionId = `q${currentQuestionIndex + 1}`;
      response = currentAnswer.trim();
      totalQuestions = testDef.exampleQuestions.length;
      
      if (!response) return; // Don't allow empty text responses
    }

    const newAnswer: SchemaTestResponse = {
      questionId,
      response,
      timestamp: Date.now()
    };

    const newAnswers = [...answers, newAnswer];
    setAnswers(newAnswers);
    setCurrentAnswer('');

    // Check if there are more questions
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // All questions answered, analyze
      handleAnalyzeTest(newAnswers);
    }
  };

  // Analyze test responses
  const handleAnalyzeTest = async (testAnswers: SchemaTestResponse[]) => {
    if (!activeTest) return;

    setPhase('analyzing');
    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzeSchemaTestResponses({
        testId: activeTest,
        answers: testAnswers,
        narrative: userNarrative || undefined,
        priorFindings: unifiedProfile || null,
        userId
      });

      // Add linked insight ID
      result.linkedInsightId = linkedInsightId;

      // Update state
      const newTestResults = { ...testResults, [activeTest]: result };
      const isRetake = completedTests.includes(activeTest);
      const newCompletedTests = isRetake ? completedTests : [...completedTests, activeTest];

      setTestResults(newTestResults);
      setCompletedTests(newCompletedTests);

      // If we have 2+ tests, synthesize unified profile (regenerate on recompute)
      if (newCompletedTests.length >= 2) {
        try {
          const profile = await synthesizeSchemaProfile({
            userId,
            completedTests: newCompletedTests,
            testResults: newTestResults
          });
          profile.linkedInsightId = linkedInsightId;
          setUnifiedProfile(profile);
          
          // Auto-navigate to synthesis if all 4 tests complete
          if (newCompletedTests.length === 4) {
            console.log('[SchemaDetectiveWizard] All 4 tests complete, synthesis available');
          }
        } catch (synthError) {
          console.error('[SchemaDetectiveWizard] Profile synthesis failed:', synthError);
          // Non-fatal, continue showing test results
        }
      }

      setPhase('test-results');
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Analysis failed. Please try again.';
      setError(errMsg);
      setPhase('test-selection');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle saving and closing
  const handleSaveDraft = () => {
    const session = buildSession();
    setDraft?.(session);
    onClose();
  };

  // Handle completing the wizard
  const handleComplete = () => {
    const session = buildSession();
    onSave(session);

    // Mark insight as addressed if linked
    if (linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(linkedInsightId, 'Schema Detective', sessionId);
    }

    setPhase('complete');
  };

  // Export session as text
  const handleExport = () => {
    const session = buildSession();
    let exportText = `Schema Detective Session\n`;
    exportText += `${'='.repeat(50)}\n\n`;
    exportText += `Date: ${new Date(session.createdAt).toLocaleDateString()}\n`;
    exportText += `Tests Completed: ${session.completedTests.length}\n\n`;

    for (const testId of session.completedTests) {
      const result = session.testResults[testId];
      const testDef = SCHEMA_TESTS[testId];
      exportText += `\n## ${testDef.label}\n`;
      exportText += `${'─'.repeat(40)}\n`;
      exportText += `${result.narrative}\n\n`;
      exportText += `Key Insights:\n`;
      result.keyInsights.forEach((insight, i) => {
        exportText += `  ${i + 1}. ${insight}\n`;
      });
      exportText += '\n';
    }

    if (session.unifiedProfile && !session.unifiedProfile.insufficientTests) {
      exportText += `\n## Unified Profile\n`;
      exportText += `${'─'.repeat(40)}\n`;
      exportText += `${session.unifiedProfile.synthesisNarrative}\n\n`;
      exportText += `Developmental Focus: ${session.unifiedProfile.developmentalFocus}\n\n`;
      
      // Add enriched synthesis data if all 4 tests complete
      if (session.completedTests.length === 4) {
        exportText += `\n## Comprehensive Synthesis\n`;
        exportText += `${'─'.repeat(40)}\n`;
        
        if (session.unifiedProfile.integratedSentence) {
          exportText += `\nCore Pattern:\n${session.unifiedProfile.integratedSentence}\n\n`;
        }
        
        if (session.unifiedProfile.copingFlexibilityScore !== undefined) {
          exportText += `Coping Flexibility Score: ${session.unifiedProfile.copingFlexibilityScore}/100\n`;
          exportText += `${session.unifiedProfile.copingFlexibilityRationale}\n\n`;
        }
        
        if (session.unifiedProfile.schemaToModeTriggerFlows && session.unifiedProfile.schemaToModeTriggerFlows.length > 0) {
          exportText += `Pattern Flows:\n`;
          session.unifiedProfile.schemaToModeTriggerFlows.forEach(flow => {
            exportText += `  • ${String(flow.schema).replace(/-/g, ' ')} → ${flow.triggeredModes.map(m => String(m).replace(/-/g, ' ')).join(', ')}\n`;
            exportText += `    Triggers: ${flow.commonTriggers.join(', ')}\n`;
            exportText += `    Outcome: ${flow.typicalOutcome}\n`;
          });
          exportText += '\n';
        }
        
        if (session.unifiedProfile.somaticMap && session.unifiedProfile.somaticMap.length > 0) {
          exportText += `Body Signature:\n`;
          session.unifiedProfile.somaticMap.forEach(soma => {
            exportText += `  • ${soma.bodyRegion}: ${soma.sensation}\n`;
            exportText += `    Linked schemas: ${soma.linkedSchemas.map(s => String(s).replace(/-/g, ' ')).join(', ')}\n`;
          });
          exportText += '\n';
        }
        
        if (session.unifiedProfile.historicalOrigins && session.unifiedProfile.historicalOrigins.length > 0) {
          exportText += `Developmental Origins:\n`;
          session.unifiedProfile.historicalOrigins.forEach(origin => {
            exportText += `  • ${String(origin.schema).replace(/-/g, ' ')}\n`;
            exportText += `    Origin: ${origin.likelyOrigin}\n`;
            exportText += `    Evidence: ${origin.evidence}\n`;
          });
          exportText += '\n';
        }
      }
    }

    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schema-detective-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Render welcome phase
  const renderWelcome = () => (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 mx-auto bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
          <Brain className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-slate-100">Schema Detective</h2>
        <p className="text-slate-400 max-w-md mx-auto">
          Discover the deep emotional patterns—called schemas—that shape your reactions, 
          relationships, and life choices. Based on Jeffrey Young's Schema Therapy.
        </p>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">What You'll Explore</h3>
        <ul className="text-sm text-slate-400 space-y-2">
          <li className="flex items-start gap-2">
            <Brain className="w-4 h-4 mt-0.5 text-blue-400" />
            <span><strong>Core Schemas</strong> — Early patterns from childhood that still influence you</span>
          </li>
          <li className="flex items-start gap-2">
            <Shield className="w-4 h-4 mt-0.5 text-purple-400" />
            <span><strong>Schema Modes</strong> — Emotional states you shift between</span>
          </li>
          <li className="flex items-start gap-2">
            <Zap className="w-4 h-4 mt-0.5 text-amber-400" />
            <span><strong>Coping Styles</strong> — How you protect yourself when triggered</span>
          </li>
          <li className="flex items-start gap-2">
            <Target className="w-4 h-4 mt-0.5 text-rose-400" />
            <span><strong>Trigger Patterns</strong> — Situations that activate your schemas</span>
          </li>
        </ul>
      </div>

      {insightContext && (
        <div className="bg-indigo-900/20 border border-indigo-700/40 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-indigo-300">Linked from Intelligence Hub</p>
              <p className="text-sm text-slate-400 mt-1">{insightContext.detectedPattern}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-center">
        <button
          onClick={() => setPhase('test-selection')}
          className="btn-luminous px-8 py-3 rounded-lg font-semibold flex items-center gap-2"
        >
          Begin Exploration
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  // Render test selection phase
  const renderTestSelection = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-xl font-bold text-slate-100">Choose an Assessment</h2>
        <p className="text-sm text-slate-400">
          Complete assessments in order for the most comprehensive profile, or pick what resonates most.
        </p>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-700/50 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      <div className="grid gap-4">
        {allTests.map((test) => {
          const isCompleted = completedTests.includes(test.id);
          const prerequisitesMet = !test.prerequisites || test.prerequisites.every(p => completedTests.includes(p));

          return (
            <div
              key={test.id}
              className={`bg-gradient-to-br ${TEST_COLORS[test.id]} border-2 rounded-lg p-4 transition-all ${
                isCompleted ? 'opacity-60' : prerequisitesMet ? 'hover:scale-[1.01] cursor-pointer' : 'opacity-50'
              }`}
              onClick={() => !isCompleted && prerequisitesMet && handleStartTest(test.id)}
            >
              <div className="flex items-start gap-4">
                <div className="p-2 bg-slate-900/50 rounded-lg">
                  {TEST_ICONS[test.id]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-100">{test.label}</h3>
                    {isCompleted && (
                      <span className="px-2 py-0.5 bg-green-600/30 border border-green-500/50 rounded text-xs text-green-300 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Done
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-300 mt-1">{test.shortDescription}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                    <span>~{test.estimatedDuration}</span>
                    {test.prerequisites && test.prerequisites.length > 0 && (
                      <span className={prerequisitesMet ? 'text-green-400' : 'text-amber-400'}>
                        {prerequisitesMet ? '✓ Prerequisites met' : `Requires: ${test.prerequisites.map(p => SCHEMA_TESTS[p].label).join(', ')}`}
                      </span>
                    )}
                  </div>
                </div>
                {!isCompleted && prerequisitesMet && (
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {completedTests.length === 4 && (
        <div className="bg-gradient-to-br from-violet-900/30 to-purple-800/30 border-2 border-violet-500/40 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-violet-400 animate-pulse" />
              <div>
                <h3 className="font-semibold text-slate-100">🎉 Full Battery Complete!</h3>
                <p className="text-sm text-slate-400">All 4 tests done. View your comprehensive synthesis with integrated insights.</p>
              </div>
            </div>
            <button
              onClick={() => setPhase('synthesis')}
              className="px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-lg font-medium transition"
            >
              View Synthesis
            </button>
          </div>
        </div>
      )}

      {completedTests.length >= 2 && completedTests.length < 4 && (
        <div className="bg-gradient-to-br from-emerald-900/30 to-emerald-800/30 border-2 border-emerald-500/40 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-emerald-400" />
              <div>
                <h3 className="font-semibold text-slate-100">Unified Profile Available</h3>
                <p className="text-sm text-slate-400">You've completed {completedTests.length} tests. View your synthesized profile.</p>
              </div>
            </div>
            <button
              onClick={() => setPhase('unified-profile')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition"
            >
              View Profile
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-4 border-t border-slate-700">
        <button
          onClick={handleSaveDraft}
          className="px-4 py-2 text-slate-400 hover:text-slate-200 transition"
        >
          Save & Exit
        </button>
        {completedTests.length > 0 && (
          <button
            onClick={handleComplete}
            className="btn-luminous px-6 py-2 rounded-lg font-medium flex items-center gap-2"
          >
            Complete Session
            <Check className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  // Render test questions phase
  const renderTestQuestions = () => {
    if (!activeTest) return null;

    const testDef = SCHEMA_TESTS[activeTest];
    
    // EMSA 90-item test uses Likert scale
    if (activeTest === 'core-schema') {
      const currentItem = EMSA_90_ITEMS[currentQuestionIndex];
      const progress = ((currentQuestionIndex + 1) / EMSA_90_ITEMS.length) * 100;
      const currentLikertValue = currentAnswer ? Number(currentAnswer) : 0;

      const likertOptions = [
        { value: 1, label: 'Completely untrue of me' },
        { value: 2, label: 'Mostly untrue of me' },
        { value: 3, label: 'Slightly more true than untrue' },
        { value: 4, label: 'Moderately true of me' },
        { value: 5, label: 'Mostly true of me' },
        { value: 6, label: 'Describes me perfectly' }
      ];

      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 bg-gradient-to-br ${TEST_COLORS[activeTest].split(' ')[0]} rounded-lg`}>
                {TEST_ICONS[activeTest]}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-100">{testDef.label}</h2>
                <p className="text-xs text-slate-400">Item {currentQuestionIndex + 1} of {EMSA_90_ITEMS.length}</p>
              </div>
            </div>
            <button
              onClick={() => {
                setActiveTest(null);
                setPhase('test-selection');
              }}
              className="text-slate-400 hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 space-y-6">
            <div>
              <p className="text-sm text-slate-400 mb-2">Rate this statement:</p>
              <p className="text-lg text-slate-100 leading-relaxed font-medium">{currentItem.text}</p>
            </div>

            <div className="space-y-3">
              {likertOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setCurrentAnswer(String(option.value))}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-all text-left flex items-center gap-3 ${
                    currentLikertValue === option.value
                      ? 'border-indigo-500 bg-indigo-600/20 text-slate-100'
                      : 'border-slate-600 bg-slate-900/30 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    currentLikertValue === option.value
                      ? 'border-indigo-400 bg-indigo-500'
                      : 'border-slate-500'
                  }`}>
                    {currentLikertValue === option.value && (
                      <div className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <span className="font-medium">{option.value}</span>
                    <span className="text-sm ml-2">{option.label}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4">
              <button
                onClick={() => {
                  if (currentQuestionIndex > 0) {
                    setCurrentQuestionIndex(currentQuestionIndex - 1);
                    const prevAnswer = answers[currentQuestionIndex - 1];
                    setCurrentAnswer(prevAnswer ? String(prevAnswer.response) : '');
                    setAnswers(answers.slice(0, -1));
                  }
                }}
                disabled={currentQuestionIndex === 0}
                className="px-4 py-2 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <button
                onClick={handleAnswerQuestion}
                disabled={!currentAnswer}
                className="btn-luminous px-6 py-2 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {currentQuestionIndex < EMSA_90_ITEMS.length - 1 ? 'Next' : 'Analyze'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Optional narrative on last question */}
          {currentQuestionIndex === EMSA_90_ITEMS.length - 1 && currentAnswer && (
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Additional notes (optional)
              </label>
              <textarea
                value={userNarrative}
                onChange={(e) => setUserNarrative(e.target.value)}
                placeholder="Share any additional thoughts about your responses..."
                className="w-full h-20 px-3 py-2 bg-slate-900/50 border border-slate-600 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>
          )}
        </div>
      );
    }

    // Other tests use narrative questions
    const currentQuestion = testDef.exampleQuestions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / testDef.exampleQuestions.length) * 100;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 bg-gradient-to-br ${TEST_COLORS[activeTest].split(' ')[0]} rounded-lg`}>
              {TEST_ICONS[activeTest]}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-100">{testDef.label}</h2>
              <p className="text-xs text-slate-400">Question {currentQuestionIndex + 1} of {testDef.exampleQuestions.length}</p>
            </div>
          </div>
          <button
            onClick={() => {
              setActiveTest(null);
              setPhase('test-selection');
            }}
            className="text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 space-y-4">
          <p className="text-lg text-slate-100 leading-relaxed">{currentQuestion}</p>

          <textarea
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            placeholder="Take your time to reflect and answer honestly..."
            className="w-full h-32 px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            autoFocus
          />

          <div className="flex justify-between items-center">
            <button
              onClick={() => {
                if (currentQuestionIndex > 0) {
                  setCurrentQuestionIndex(currentQuestionIndex - 1);
                  // Restore previous answer if available
                  const prevAnswer = answers[currentQuestionIndex - 1];
                  setCurrentAnswer(prevAnswer ? String(prevAnswer.response) : '');
                  setAnswers(answers.slice(0, -1));
                }
              }}
              disabled={currentQuestionIndex === 0}
              className="px-4 py-2 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <button
              onClick={handleAnswerQuestion}
              disabled={!currentAnswer.trim()}
              className="btn-luminous px-6 py-2 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {currentQuestionIndex < testDef.exampleQuestions.length - 1 ? 'Next' : 'Analyze'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Optional narrative */}
        {currentQuestionIndex === testDef.exampleQuestions.length - 1 && (
          <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Additional context (optional)
            </label>
            <textarea
              value={userNarrative}
              onChange={(e) => setUserNarrative(e.target.value)}
              placeholder="Share any additional patterns or experiences you've noticed..."
              className="w-full h-20 px-3 py-2 bg-slate-900/50 border border-slate-600 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>
        )}
      </div>
    );
  };

  // Render analyzing phase
  const renderAnalyzing = () => (
    <div className="flex flex-col items-center justify-center py-16 space-y-6">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        <Brain className="w-8 h-8 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div className="text-center space-y-2">
        <h2 className="text-xl font-semibold text-slate-100">Analyzing Your Responses</h2>
        <p className="text-sm text-slate-400">Using Schema Therapy framework to identify patterns...</p>
      </div>
    </div>
  );

  // Render test results phase
  const renderTestResults = () => {
    if (!activeTest) return null;

    const result = testResults[activeTest];
    const testDef = SCHEMA_TESTS[activeTest];

    if (!result) return null;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className={`p-2 bg-gradient-to-br ${TEST_COLORS[activeTest].split(' ')[0]} rounded-lg`}>
            {TEST_ICONS[activeTest]}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-100">{testDef.label} Results</h2>
            <p className="text-sm text-slate-400">Analysis confidence: {Math.round(result.confidence * 100)}%</p>
          </div>
        </div>

        {/* Narrative summary */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Summary</h3>
          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{result.narrative}</p>
        </div>

        {/* Key insights */}
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Key Insights
          </h3>
          <ul className="space-y-2">
            {result.keyInsights.map((insight, i) => (
              <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
                <span className="text-indigo-400">•</span>
                {insight}
              </li>
            ))}
          </ul>
        </div>

        {/* EMSA Schema Scores */}
        {result.schemaScores && result.schemaScores.length > 0 && (
          <div className="bg-blue-900/20 border border-blue-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-blue-300 mb-3">Schema Scores (EMSA 90-Item)</h3>
            <p className="text-xs text-slate-400 mb-4">Schemas scoring ≥15 (out of 30) are considered present. Each schema is rated across 5 items on a 6-point scale.</p>
            <div className="space-y-2">
              {result.schemaScores.map((schema, i) => {
                const severityColors = {
                  'not-present': 'text-slate-500',
                  'mild': 'text-yellow-400',
                  'moderate': 'text-orange-400',
                  'strong': 'text-red-400',
                  'very-strong': 'text-red-500'
                };
                const severityBg = {
                  'not-present': 'bg-slate-700/30',
                  'mild': 'bg-yellow-600/20',
                  'moderate': 'bg-orange-600/20',
                  'strong': 'bg-red-600/20',
                  'very-strong': 'bg-red-700/30'
                };

                return (
                  <div key={i} className={`${severityBg[schema.severity]} rounded-lg p-3 border ${schema.meetsThreshold ? 'border-indigo-500/50' : 'border-slate-700/50'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-200 capitalize">{schema.name.replace(/-/g, ' ')}</span>
                          {schema.meetsThreshold && (
                            <span className="px-2 py-0.5 bg-indigo-600/30 border border-indigo-500/50 rounded text-xs text-indigo-300">
                              ✓ Present
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1 capitalize">{schema.domain.replace(/-/g, ' ')}</p>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${severityColors[schema.severity]}`}>
                          {schema.score}/30
                        </div>
                        <div className={`text-xs ${severityColors[schema.severity]} capitalize`}>
                          {schema.severity.replace(/-/g, ' ')}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Domain Analyses */}
        {result.domainAnalyses && result.domainAnalyses.length > 0 && (
          <div className="bg-purple-900/20 border border-purple-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-purple-300 mb-3">Domain Analysis</h3>
            <p className="text-xs text-slate-400 mb-4">Schema domains show thematic patterns in your early maladaptive schemas.</p>
            <div className="space-y-3">
              {result.domainAnalyses.map((domain, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-200">{domain.domainLabel}</span>
                    <span className="text-sm text-purple-400">Total: {domain.totalScore}</span>
                  </div>
                  <p className="text-sm text-slate-400 mb-2">{domain.interpretation}</p>
                  {domain.dominantSchemas.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {domain.dominantSchemas.map((schemaName, j) => (
                        <span key={j} className="px-2 py-0.5 bg-purple-600/20 border border-purple-500/40 rounded text-xs text-purple-300 capitalize">
                          {schemaName.replace(/-/g, ' ')}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Identified patterns based on test type (legacy format for old sessions) */}
        {result.identifiedSchemas && result.identifiedSchemas.length > 0 && (
          <div className="bg-blue-900/20 border border-blue-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-blue-300 mb-3">Identified Schemas</h3>
            <div className="space-y-3">
              {result.identifiedSchemas.map((schema, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-slate-200 capitalize">{schema.name.replace(/-/g, ' ')}</span>
                    <span className="text-xs text-blue-400">{Math.round(schema.confidence * 100)}% confidence</span>
                  </div>
                  <p className="text-sm text-slate-400">{schema.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.identifiedModes && result.identifiedModes.length > 0 && (
          <div className="bg-purple-900/20 border border-purple-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-purple-300 mb-3">Active Modes</h3>
            <div className="space-y-3">
              {result.identifiedModes.map((mode, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-slate-200 capitalize">{mode.mode.replace(/-/g, ' ')}</span>
                    <span className="text-xs text-purple-400 capitalize">{mode.category} mode</span>
                  </div>
                  <p className="text-sm text-slate-400">{mode.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.copingPatterns && result.copingPatterns.length > 0 && (
          <div className="bg-amber-900/20 border border-amber-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-amber-300 mb-3">Coping Patterns</h3>
            <div className="space-y-3">
              {result.copingPatterns.map((pattern, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-slate-200 capitalize">{pattern.copingStyle}</span>
                    <span className="text-xs text-amber-400">{Math.round(pattern.confidence * 100)}% prevalence</span>
                  </div>
                  <p className="text-sm text-slate-400">{pattern.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.triggerPatterns && result.triggerPatterns.length > 0 && (
          <div className="bg-rose-900/20 border border-rose-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-rose-300 mb-3">Trigger Patterns</h3>
            <div className="space-y-3">
              {result.triggerPatterns.map((trigger, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-slate-200">{trigger.trigger}</span>
                    <span className="text-xs text-rose-400 capitalize">{trigger.intensity} intensity</span>
                  </div>
                  <p className="text-sm text-slate-400">{trigger.typicalResponse}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {(result.recommendedPractices.length > 0 || result.recommendedMindTools.length > 0) && (
          <div className="bg-emerald-900/20 border border-emerald-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-emerald-300 mb-3">Recommendations</h3>
            {result.recommendedPractices.length > 0 && (
              <div className="mb-3">
                <h4 className="text-xs text-slate-400 uppercase mb-2">Practices</h4>
                <ul className="space-y-1">
                  {result.recommendedPractices.map((p, i) => (
                    <li key={i} className="text-sm text-slate-300">
                      <span className="font-medium">{p.practiceName}</span>: {p.rationale}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.recommendedMindTools.length > 0 && (
              <div>
                <h4 className="text-xs text-slate-400 uppercase mb-2">Mind Tools</h4>
                <ul className="space-y-1">
                  {result.recommendedMindTools.map((t, i) => (
                    <li key={i} className="text-sm text-slate-300">
                      <span className="font-medium">{t.toolName}</span>: {t.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between pt-4 border-t border-slate-700">
          <button
            onClick={() => {
              setActiveTest(null);
              setPhase('test-selection');
            }}
            className="px-4 py-2 text-slate-400 hover:text-slate-200 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tests
          </button>
          <button
            onClick={() => {
              setActiveTest(null);
              setPhase('test-selection');
            }}
            className="btn-luminous px-6 py-2 rounded-lg font-medium"
          >
            Continue
          </button>
        </div>
      </div>
    );
  };

  // Render unified profile phase
  const renderUnifiedProfile = () => {
    if (!unifiedProfile || unifiedProfile.insufficientTests) {
      return (
        <div className="text-center py-12">
          <p className="text-slate-400">Complete at least 2 tests to see your unified profile.</p>
          <button
            onClick={() => setPhase('test-selection')}
            className="mt-4 px-4 py-2 text-indigo-400 hover:text-indigo-300"
          >
            Back to Tests
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-slate-100">Your Schema Profile</h2>
          <p className="text-sm text-slate-400">
            Synthesized from {unifiedProfile.testsIncluded.length} completed assessments
          </p>
        </div>

        {/* Synthesis narrative */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-5">
          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{unifiedProfile.synthesisNarrative}</p>
        </div>

        {/* Developmental focus */}
        <div className="bg-indigo-900/20 border border-indigo-700/40 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-indigo-300 mb-2">Developmental Focus</h3>
          <p className="text-sm text-slate-300">{unifiedProfile.developmentalFocus}</p>
        </div>

        {/* Dominant schemas */}
        {unifiedProfile.dominantSchemas.length > 0 && (
          <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-3">Dominant Schemas</h3>
            <div className="space-y-3">
              {unifiedProfile.dominantSchemas.map((schema, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-600/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-blue-400">{i + 1}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-200 capitalize">{String(schema.schema).replace(/-/g, ' ')}</span>
                    <p className="text-sm text-slate-400 mt-0.5">{schema.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Core vulnerabilities & strengths */}
        <div className="grid grid-cols-2 gap-4">
          {unifiedProfile.coreVulnerabilities.length > 0 && (
            <div className="bg-rose-900/20 border border-rose-700/40 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-rose-300 mb-2">Vulnerabilities</h3>
              <ul className="text-sm text-slate-400 space-y-1">
                {unifiedProfile.coreVulnerabilities.map((v, i) => (
                  <li key={i}>• {v}</li>
                ))}
              </ul>
            </div>
          )}
          {unifiedProfile.strengths.length > 0 && (
            <div className="bg-emerald-900/20 border border-emerald-700/40 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-emerald-300 mb-2">Strengths</h3>
              <ul className="text-sm text-slate-400 space-y-1">
                {unifiedProfile.strengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Priority interventions */}
        {unifiedProfile.priorityInterventions.length > 0 && (
          <div className="bg-amber-900/20 border border-amber-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-amber-300 mb-3">Priority Interventions</h3>
            <div className="space-y-3">
              {unifiedProfile.priorityInterventions.map((intervention, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-amber-600/30 rounded text-xs text-amber-300 capitalize">{intervention.type}</span>
                    <span className="font-medium text-slate-200">{intervention.name}</span>
                  </div>
                  <p className="text-sm text-slate-400">{intervention.rationale}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between pt-4 border-t border-slate-700">
          <button
            onClick={() => setPhase('test-selection')}
            className="px-4 py-2 text-slate-400 hover:text-slate-200 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tests
          </button>
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              className="px-4 py-2 border border-slate-600 text-slate-300 hover:bg-slate-700 rounded-lg flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <button
              onClick={handleComplete}
              className="btn-luminous px-6 py-2 rounded-lg font-medium flex items-center gap-2"
            >
              Complete
              <Check className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Render synthesis phase (all 4 tests complete)
  const renderSynthesis = () => {
    if (!unifiedProfile || unifiedProfile.insufficientTests || completedTests.length < 4) {
      return (
        <div className="text-center py-12">
          <p className="text-slate-400">Complete all 4 tests to unlock the comprehensive synthesis.</p>
          <button
            onClick={() => setPhase('test-selection')}
            className="mt-4 px-4 py-2 text-indigo-400 hover:text-indigo-300"
          >
            Back to Tests
          </button>
        </div>
      );
    }

    const topSchema = unifiedProfile.dominantSchemas[0];
    const topMode = unifiedProfile.dominantModes[0];
    const flexScore = unifiedProfile.copingFlexibilityScore || 0;
    
    // Determine flex badge color
    const getFlexBadgeColor = (score: number) => {
      if (score >= 75) return 'from-emerald-600 to-green-600';
      if (score >= 50) return 'from-amber-600 to-yellow-600';
      return 'from-rose-600 to-red-600';
    };

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-slate-100">Comprehensive Schema Synthesis</h2>
          <p className="text-sm text-slate-400">
            Complete analysis from all 4 assessments
          </p>
        </div>

        {/* Integrated Sentence */}
        {unifiedProfile.integratedSentence && (
          <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border-2 border-indigo-500/40 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <Brain className="w-6 h-6 text-indigo-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-sm font-semibold text-indigo-300 mb-2">Core Pattern</h3>
                <p className="text-slate-100 text-lg leading-relaxed">{unifiedProfile.integratedSentence}</p>
              </div>
            </div>
          </div>
        )}

        {/* Schema → Mode → Trigger Flow Cards */}
        {unifiedProfile.schemaToModeTriggerFlows && unifiedProfile.schemaToModeTriggerFlows.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              Pattern Flows
            </h3>
            <div className="grid gap-3">
              {unifiedProfile.schemaToModeTriggerFlows.map((flow, i) => (
                <div key={i} className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="px-3 py-1 bg-blue-600/30 border border-blue-500/50 rounded-full text-sm font-medium text-blue-300">
                      {String(flow.schema).replace(/-/g, ' ')}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                    <div className="flex flex-wrap gap-1">
                      {flow.triggeredModes.map((mode, mi) => (
                        <span key={mi} className="px-2 py-0.5 bg-purple-600/30 border border-purple-500/50 rounded text-xs text-purple-300">
                          {String(mode).replace(/-/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-slate-400">Triggers:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {flow.commonTriggers.map((trigger, ti) => (
                          <span key={ti} className="px-2 py-0.5 bg-rose-900/30 border border-rose-700/40 rounded text-xs text-rose-300">
                            {trigger}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400">Outcome:</span>
                      <p className="text-slate-300 mt-1">{flow.typicalOutcome}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Coping Flexibility Badge */}
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="text-sm font-semibold text-slate-300">Coping Flexibility</h3>
                <p className="text-xs text-slate-400 mt-0.5">{unifiedProfile.copingFlexibilityRationale}</p>
              </div>
            </div>
            <div className={`px-4 py-2 bg-gradient-to-r ${getFlexBadgeColor(flexScore)} rounded-lg text-white font-bold text-2xl`}>
              {flexScore}
            </div>
          </div>
          <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getFlexBadgeColor(flexScore)} transition-all duration-500`}
              style={{ width: `${flexScore}%` }}
            />
          </div>
        </div>

        {/* Somatic/Body Map Visualization */}
        {unifiedProfile.somaticMap && unifiedProfile.somaticMap.length > 0 && (
          <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-400" />
              Body Signature
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {unifiedProfile.somaticMap.map((soma, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-rose-400" />
                    <span className="text-sm font-medium text-slate-200 capitalize">{soma.bodyRegion}</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-2 italic">{soma.sensation}</p>
                  <div className="flex flex-wrap gap-1">
                    {soma.linkedSchemas.map((schema, si) => (
                      <span key={si} className="px-1.5 py-0.5 bg-blue-900/30 border border-blue-700/40 rounded text-xs text-blue-300">
                        {String(schema).replace(/-/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Historical Origins Highlights */}
        {unifiedProfile.historicalOrigins && unifiedProfile.historicalOrigins.length > 0 && (
          <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              Developmental Origins
            </h3>
            <div className="space-y-3">
              {unifiedProfile.historicalOrigins.map((origin, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-4 border-l-4 border-amber-500/50">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-blue-600/30 border border-blue-500/50 rounded text-xs font-medium text-blue-300">
                      {String(origin.schema).replace(/-/g, ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 mb-2">{origin.likelyOrigin}</p>
                  <p className="text-xs text-slate-500 italic">Evidence: {origin.evidence}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Synthesis Narrative */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Integration</h3>
          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{unifiedProfile.synthesisNarrative}</p>
        </div>

        {/* Prioritized Intervention Guidance */}
        {unifiedProfile.priorityInterventions.length > 0 && (
          <div className="bg-emerald-900/20 border border-emerald-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-emerald-300 mb-3">Prioritized Action Steps</h3>
            <div className="space-y-3">
              {unifiedProfile.priorityInterventions.slice(0, 3).map((intervention, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 bg-emerald-600/30 rounded-full flex items-center justify-center text-xs font-bold text-emerald-300">
                      {i + 1}
                    </span>
                    <span className="px-2 py-0.5 bg-emerald-600/30 rounded text-xs text-emerald-300 capitalize">{intervention.type}</span>
                    <span className="font-medium text-slate-200">{intervention.name}</span>
                  </div>
                  <p className="text-sm text-slate-400 mb-2">{intervention.rationale}</p>
                  <p className="text-xs text-emerald-300/80">Expected: {intervention.expectedImpact}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Developmental Focus */}
        <div className="bg-indigo-900/20 border border-indigo-700/40 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-indigo-300 mb-2">Growth Direction</h3>
          <p className="text-sm text-slate-300">{unifiedProfile.developmentalFocus}</p>
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t border-slate-700">
          <button
            onClick={() => setPhase('test-selection')}
            className="px-4 py-2 text-slate-400 hover:text-slate-200 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tests
          </button>
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              className="px-4 py-2 border border-slate-600 text-slate-300 hover:bg-slate-700 rounded-lg flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <button
              onClick={handleComplete}
              className="btn-luminous px-6 py-2 rounded-lg font-medium flex items-center gap-2"
            >
              Complete
              <Check className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Render complete phase
  const renderComplete = () => (
    <div className="text-center py-12 space-y-6">
      <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center">
        <Check className="w-8 h-8 text-white" />
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-slate-100">Session Complete</h2>
        <p className="text-slate-400">
          Your schema insights have been saved{completedTests.length === 4 ? ' with comprehensive synthesis' : ''} and will inform your Intelligence Hub recommendations.
        </p>
        {completedTests.length === 4 && linkedInsightId && (
          <p className="text-emerald-400 text-sm">
            ✓ Full battery linked to Intelligence Hub for integrated guidance
          </p>
        )}
      </div>
      <div className="flex justify-center gap-4">
        <button
          onClick={handleExport}
          className="px-4 py-2 border border-slate-600 text-slate-300 hover:bg-slate-700 rounded-lg flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export Results
        </button>
        <button
          onClick={onClose}
          className="btn-luminous px-6 py-2 rounded-lg font-medium"
        >
          Close
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <ClipboardList className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-semibold text-slate-100">Schema Detective</h1>
            {completedTests.length > 0 && (
              <span className="px-2 py-0.5 bg-indigo-600/30 border border-indigo-500/50 rounded text-xs text-indigo-300">
                {completedTests.length}/4 tests
              </span>
            )}
          </div>
          <button
            onClick={handleSaveDraft}
            className="text-slate-400 hover:text-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {phase === 'welcome' && renderWelcome()}
          {phase === 'test-selection' && renderTestSelection()}
          {phase === 'test-questions' && renderTestQuestions()}
          {phase === 'analyzing' && renderAnalyzing()}
          {phase === 'test-results' && renderTestResults()}
          {phase === 'unified-profile' && renderUnifiedProfile()}
          {phase === 'synthesis' && renderSynthesis()}
          {phase === 'complete' && renderComplete()}
        </div>
      </div>
    </div>
  );
}
