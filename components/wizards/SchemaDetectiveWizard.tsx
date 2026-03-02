/**
 * Schema Detective Wizard (Refactored)
 *
 * Multi-phase wizard for Schema Therapy assessments using structured Likert scale items.
 * Features:
 * - HOME/test menu with status chips (not-started/in-progress/completed)
 * - Deterministic scoring without LLM dependency
 * - Likert scale buttons for all assessments
 * - Progress bars and navigation
 * - Autosave to localStorage per test
 * - Resume support from any point
 * - 424 total items across 4 assessments with batched UI
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { WizardFrame } from '../shared/WizardFrame';
import { X, ArrowLeft, ArrowRight, Check, Download, Brain, Shield, Zap, Target, Sparkles, ChevronRight, AlertCircle, RefreshCw, ClipboardList, Activity, Heart, Clock, TrendingUp, MapPin, MessageCircle, Home, Play, Pause } from 'lucide-react';
import { StorageManager } from '../../.claude/lib/storageManager';
import type {
  SchemaTestId,
  SchemaTestResponse,
  SchemaTestResult,
  SchemaSession,
  SchemaTestProgress,
  SchemaUnifiedProfile,
  IntegratedInsight
} from '../../types';
import {
  SCHEMA_TESTS,
  EMSA_90_ITEMS,
  analyzeSchemaTestResponses,
  synthesizeSchemaProfile
} from '../../services/schemaTherapyService';
import { generateInsightFromSession } from '../../services/insightGenerator';
import { practices } from '../../constants';
import { detectCrisisLevel } from '../../utils/crisisDetection';
import { useInsightsContext } from '../../contexts/InsightsContext';
import {
  getSchemaTestItems,
  getTotalItemCount,
  SchemaTestItems
} from '../../data/schemaItems';
import {
  scoreSchemaTest,
  scoreCoreSchemaTest,
  calculateTestProgress,
  getTestStatus
} from '../../services/schemaScoring';
import { TestResultsChat } from '../shared/TestResultsChat';
import SafetyBanner from '../shared/SafetyBanner';

interface SchemaDetectiveWizardProps {
  onClose: () => void;
  onSave: (session: SchemaSession) => void;
  session?: SchemaSession | null;
  setDraft?: (session: SchemaSession | null) => void;
  userId?: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
}

type WizardPhase = 'welcome' | 'test-selection' | 'test-questions' | 'analyzing' | 'test-results' | 'unified-profile' | 'synthesis' | 'complete' | 'test-menu';

const TEST_ICONS: Record<SchemaTestId, React.ReactNode> = {
  'core-schema': <Brain className="w-6 h-6" />,
  'mode-identification': <Shield className="w-6 h-6" />,
  'coping-style': <Zap className="w-6 h-6" />,
  'trigger-pattern': <Target className="w-6 h-6" />,
  'ems': <Brain className="w-6 h-6" />,
  'schema-modes': <Shield className="w-6 h-6" />
};

const TEST_COLORS: Record<SchemaTestId, string> = {
  'core-schema': 'from-blue-600/30 to-blue-800/30 border-teal-500/40',
  'mode-identification': 'from-purple-600/30 to-purple-800/30 border-purple-500/40',
  'coping-style': 'from-amber-600/30 to-amber-800/30 border-amber-500/40',
  'trigger-pattern': 'from-rose-600/30 to-rose-800/30 border-rose-500/40',
  'ems': 'from-blue-600/30 to-blue-800/30 border-teal-500/40',
  'schema-modes': 'from-purple-600/30 to-purple-800/30 border-purple-500/40'
};

const LIKERT_OPTIONS = [
  { value: 1, label: 'Completely untrue', shortLabel: '1' },
  { value: 2, label: 'Mostly untrue', shortLabel: '2' },
  { value: 3, label: 'Slightly true', shortLabel: '3' },
  { value: 4, label: 'Moderately true', shortLabel: '4' },
  { value: 5, label: 'Mostly true', shortLabel: '5' },
  { value: 6, label: 'Perfectly describes me', shortLabel: '6' }
];

// LocalStorage key prefix
const STORAGE_PREFIX = 'aura-schema-responses-';

function SchemaDetectiveWizard({
  onClose,
  onSave,
  session: existingSession,
  setDraft,
  userId,
  insightContext,
  markInsightAsAddressed
}: SchemaDetectiveWizardProps) {
  // ============================================================================
  // State Management
  // ============================================================================

  // Session state
  const [sessionId] = useState(() => existingSession?.sessionId || `schema-${Date.now()}`);
  const [phase, setPhase] = useState<WizardPhase>('welcome');
  const [completedTests, setCompletedTests] = useState<SchemaTestId[]>(existingSession?.completedTests || []);
  const [testResults, setTestResults] = useState<Record<SchemaTestId, SchemaTestResult>>(existingSession?.testResults || {} as Record<SchemaTestId, SchemaTestResult>);
  const [unifiedProfile, setUnifiedProfile] = useState<SchemaUnifiedProfile | undefined>(existingSession?.unifiedProfile);
  const [linkedInsightId, setLinkedInsightId] = useState<string | undefined>(existingSession?.linkedInsightId || insightContext?.id);

  // Current test state
  const [activeTest, setActiveTest] = useState<SchemaTestId | null>(null);
  const [testResponses, setTestResponses] = useState<Record<SchemaTestId, SchemaTestResponse[]>>({
    'core-schema': [],
    'mode-identification': [],
    'coping-style': [],
    'trigger-pattern': [],
    'ems': [],
    'schema-modes': []
  });
  const [currentBatchIndex, setCurrentBatchIndex] = useState(0);
  const [currentTestItems, setCurrentTestItems] = useState<SchemaTestItems | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [answers, setAnswers] = useState<SchemaTestResponse[]>([]);
  const [userNarrative, setUserNarrative] = useState('');

  // UI state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [crisisLevel, setCrisisLevel] = useState<'none' | 'concern' | 'high'>('none');
  const [showInterimModal, setShowInterimModal] = useState(false);
  const [interimResult, setInterimResult] = useState<SchemaTestResult | null>(null);
  const [lastInterimIndex, setLastInterimIndex] = useState(0);
  const [testMode, setTestMode] = useState<'core' | 'full'>('full');

  // Refs for debouncing localStorage writes (fixes INP issue on button clicks)
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSavesRef = useRef<Partial<Record<SchemaTestId, SchemaTestResponse[]>>>({});

  // ============================================================================
  // Interim Insight Modal Component
  // ============================================================================

  const InterimInsightModal = ({ result, onClose }: { result: SchemaTestResult, onClose: () => void }) => {
    if (!result.identifiedSchemas || result.identifiedSchemas.length === 0) {
      return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-md w-full p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-teal-900/30 border border-teal-600/40 flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-teal-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-100 mb-2">Progress Check</h3>
            <p className="text-slate-400 mb-6">You've completed this section. No strong schemas detected yet, which is a healthy sign. Let's keep exploring.</p>
            <button
              onClick={onClose}
              className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-xl transition-all"
            >
              Continue Assessment
            </button>
          </div>
        </div>
      );
    }

    const topSchema = result.identifiedSchemas[0];

    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 animate-scale-in">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-amber-900/30 border border-amber-600/40 rounded-xl">
              <Sparkles className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-100">Interim Insight</h3>
              <p className="text-sm text-slate-400">Emerging patterns detected</p>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl mb-6">
            <h4 className="text-amber-300 font-semibold mb-2 flex items-center gap-2">
              <Target size={16} /> Possible Activation: {topSchema.name.replace(/-/g, ' ')}
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed italic">
              "{topSchema.description}"
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-400 mb-8 leading-relaxed">
            Note: These results are provisional based on your initial responses. Completing the full set will provide a more precise and validated profile.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-teal-900/20"
            >
              Continue Full Audit
            </button>
            {testMode === 'core' && (
              <button
                onClick={() => {
                  setShowInterimModal(false);
                  handleCompleteTest();
                }}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl border border-slate-700 transition-all"
              >
                Finish with Partial Profile
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // LocalStorage Persistence
  // ============================================================================

  // Load responses from localStorage on mount
  useEffect(() => {
    const allTests: SchemaTestId[] = ['core-schema', 'mode-identification', 'coping-style', 'trigger-pattern', 'ems', 'schema-modes'];
    const loadedResponses: Record<SchemaTestId, SchemaTestResponse[]> = {
      'core-schema': [],
      'mode-identification': [],
      'coping-style': [],
      'trigger-pattern': [],
      'ems': [],
      'schema-modes': []
    };

    allTests.forEach(testId => {
      const key = `${STORAGE_PREFIX}${testId}`;
      const stored = StorageManager.getUntyped(key);
      if (stored) {
        try {
          loadedResponses[testId] = Array.isArray(stored) ? stored : [];
        } catch (err) {
          console.error(`[SchemaDetective] Failed to load responses for ${testId}:`, err);
          loadedResponses[testId] = [];
        }
      } else {
        loadedResponses[testId] = [];
      }
    });

    setTestResponses(loadedResponses);
  }, []);

  // Autosave responses to localStorage with debouncing (fixes INP issue)
  const saveResponsesToStorage = useCallback((testId: SchemaTestId, responses: SchemaTestResponse[]) => {
    // Store pending save
    pendingSavesRef.current[testId] = responses;

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Debounce for 500ms to batch multiple rapid saves
    saveTimeoutRef.current = setTimeout(() => {
      // Save all pending data
      Object.entries(pendingSavesRef.current).forEach(([id, data]) => {
        const key = `${STORAGE_PREFIX}${id}`;
        StorageManager.setUntyped(key, data);
      });
      pendingSavesRef.current = {};
    }, 500);
  }, []);

  // Cleanup debounce timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Sync linkedInsightId with insightContext changes
  useEffect(() => {
    if (insightContext && linkedInsightId !== insightContext.id) {
      setLinkedInsightId(insightContext.id);
    }
  }, [insightContext, linkedInsightId]);

  // ============================================================================
  // Session Management
  // ============================================================================

  const buildSession = useCallback((): SchemaSession => ({
    sessionId,
    userId: userId || null,
    createdAt: existingSession?.createdAt || new Date().toISOString(),
    lastUpdatedAt: new Date().toISOString(),
    completedTests,
    testResults,
    testProgress: existingSession?.testProgress || {} as Record<SchemaTestId, SchemaTestProgress>,
    unifiedProfile,
    linkedInsightId
  }), [sessionId, userId, existingSession, completedTests, testResults, unifiedProfile, linkedInsightId]);

  // Auto-save draft periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (setDraft) {
        setDraft(buildSession());
      }
    }, 30000); // Save every 30 seconds

    return () => clearInterval(interval);
  }, [buildSession, setDraft]);

  // ============================================================================
  // Test Navigation
  // ============================================================================

  const handleStartTest = (testId: SchemaTestId) => {
    const items = getSchemaTestItems(testId);
    setActiveTest(testId);
    setCurrentTestItems(items);
    setError(null);

    // Resume from where user left off
    const existingResponses = testResponses[testId] || [];
    const batchSize = items.batchSize || 15;
    const startBatch = Math.floor(existingResponses.length / batchSize);
    setCurrentBatchIndex(startBatch);

    setPhase('test-questions');
  };

  const handleReturnToMenu = () => {
    setActiveTest(null);
    setCurrentTestItems(null);
    setCurrentBatchIndex(0);
    setCurrentQuestionIndex(0);
    setCurrentAnswer('');
    setAnswers([]);
    setUserNarrative('');
    setError(null);
    setPhase('test-menu');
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

    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);

    // Update test responses
    setTestResponses(prev => ({
      ...prev,
      [activeTest]: updatedAnswers
    }));

    // Autosave to localStorage
    saveResponsesToStorage(activeTest, updatedAnswers);

    // Check if there are more questions
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setCurrentAnswer('');
    } else {
      // All questions answered, trigger completion
      handleCompleteTest();
    }
  };

  const handleLikertResponse = (questionId: string, value: number) => {
    if (!activeTest) return;

    const existingResponses = testResponses[activeTest] || [];

    // Add new response
    const newResponses = [
      ...existingResponses,
      {
        questionId,
        response: value,
        timestamp: Date.now()
      }
    ];

    // Update state
    setTestResponses(prev => ({
      ...prev,
      [activeTest]: newResponses
    }));

    // Autosave to localStorage
    saveResponsesToStorage(activeTest, newResponses);
  };

  const getResponseValue = (questionId: string): number | undefined => {
    if (!activeTest) return undefined;
    const responses = testResponses[activeTest] || [];
    const response = responses.find(r => r.questionId === questionId);
    return response ? (typeof response.response === 'number' ? response.response : undefined) : undefined;
  };

  // ============================================================================
  // Test Completion & Scoring
  // ============================================================================

  const handleCompleteTest = async () => {
    if (!activeTest) return;

    const responses = testResponses[activeTest] || [];
    const items = currentTestItems;

    if (!items) return;

    // Check if all questions answered
    if (responses.length < items.items.length) {
      setError(`Please answer all ${items.items.length} questions before completing the test.`);
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      // Score the test deterministically
      const result = scoreSchemaTest(activeTest, responses);
      result.linkedInsightId = linkedInsightId;
      result.userId = userId;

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
      const errMsg = err instanceof Error ? err.message : 'Scoring failed. Please try again.';
      setError(errMsg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ============================================================================
  // Batch Navigation
  // ============================================================================

  const getCurrentBatchItems = () => {
    if (!currentTestItems) return [];
    const batchSize = currentTestItems.batchSize || 15;
    const start = currentBatchIndex * batchSize;
    const end = start + batchSize;
    const items = activeTest === 'core-schema' && testMode === 'core' 
      ? currentTestItems.items.slice(0, 30) 
      : currentTestItems.items;
    return items.slice(start, end);
  };

  const getTotalBatches = () => {
    if (!currentTestItems) return 0;
    const batchSize = currentTestItems.batchSize || 15;
    const totalItems = activeTest === 'core-schema' && testMode === 'core' 
      ? 30 
      : currentTestItems.items.length;
    return Math.ceil(totalItems / batchSize);
  };

  const canGoToNextBatch = () => {
    if (!activeTest || !currentTestItems) return false;
    const batchItems = getCurrentBatchItems();
    const responses = testResponses[activeTest] || [];

    // Check if all items in current batch are answered
    return batchItems.every(item =>
      responses.some(r => r.questionId === item.id)
    );
  };

  const handleNextBatch = () => {
    const totalBatches = getTotalBatches();
    const responses = activeTest ? testResponses[activeTest] : [];

    // Trigger interim insight if we've completed a significant chunk of core-schema
    if (activeTest === 'core-schema' && responses.length >= lastInterimIndex + 15 && currentBatchIndex < totalBatches - 1) {
      try {
        const result = scoreCoreSchemaTest(responses);
        setInterimResult(result);
        setShowInterimModal(true);
        setLastInterimIndex(responses.length);
      } catch (e) {
        console.error('Interim scoring failed', e);
      }
    }

    if (currentBatchIndex < totalBatches - 1 && canGoToNextBatch()) {
      setCurrentBatchIndex(currentBatchIndex + 1);
      setError(null);
      // Scroll to top of question area
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (!canGoToNextBatch()) {
      setError('Please answer all questions in this section before continuing.');
    }
  };

  const handlePreviousBatch = () => {
    if (currentBatchIndex > 0) {
      setCurrentBatchIndex(currentBatchIndex - 1);
      setError(null);
    }
  };

  const isLastBatch = () => {
    return currentBatchIndex === getTotalBatches() - 1;
  };

  // ============================================================================
  // Wizard Completion
  // ============================================================================

  const { setIntegratedInsights } = useInsightsContext();

  const handleComplete = async () => {
    const session = buildSession();
    onSave(session);

    // Generate insight async (non-blocking)
    try {
      const schemas = Object.values(testResults)
        .flatMap(r => r.schemaScores?.map(s => s.name).join(', ') || [])
        .join(', ');
      const report = `Completed tests: ${completedTests.join(', ')}\nActivated schemas: ${schemas || 'none identified'}`;
      const insight = await generateInsightFromSession({
        wizardType: 'Schema Detective',
        sessionId: session.sessionId,
        sessionName: `Schema Assessment: ${new Date().toLocaleDateString()}`,
        sessionReport: report,
        sessionSummary: `Schema therapy assessment with ${completedTests.length} test(s) completed`,
        userId: userId || 'anonymous',
        availablePractices: Object.values(practices).flatMap(category =>
          Array.isArray(category) ? category.map(p => ({ id: p.id, name: p.name })) : []
        ),
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.warn('[SchemaDetectiveWizard] Insight generation failed:', err);
    }

    // Mark insight as addressed if linked
    if (linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(linkedInsightId, 'Schema Detective', sessionId);
    }

    onClose();
  };

  const handleExport = () => {
    const session = buildSession();

    // Create JSON export with all session data
    const jsonExport = {
      exportDate: new Date().toISOString(),
      sessionCreatedAt: session.createdAt,
      completedTests: session.completedTests,
      testResults: Object.fromEntries(
        session.completedTests.map(testId => [testId, session.testResults[testId]])
      ),
      unifiedProfile: session.unifiedProfile || null,
      metadata: {
        version: '1.0',
        format: 'Schema Detective Session Export'
      }
    };

    const jsonString = JSON.stringify(jsonExport, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const filename = `schema-detective-${new Date().toISOString().split('T')[0]}.json`;

    // Mobile-friendly download
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ============================================================================
  // Render Functions
  // ============================================================================

  const renderWelcome = () => (
    <div className="space-y-4 sm:space-y-6">
      <div className="text-center space-y-3 sm:space-y-4">
        <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center">
          <Brain className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-100">Schema Detective</h2>
        <p className="text-sm sm:text-base text-slate-400 max-w-md mx-auto px-2">
          Discover the deep emotional patterns—called schemas—that shape your reactions,
          relationships, and life choices. Based on Jeffrey Young's Schema Therapy.
        </p>
      </div>

      <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 sm:p-4 space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">Your Journey Starts Here</h3>
        <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 border-2 border-teal-500/40 rounded-lg p-3 sm:p-4">
          <div className="flex items-start gap-2 sm:gap-3">
            <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-teal-400 flex-shrink-0 mt-0.5" />
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-sm sm:text-base font-semibold text-slate-100">Core Schema Assessment</span>
                <span className="px-2 py-0.5 bg-emerald-600/30 border border-emerald-500/50 rounded text-xs text-emerald-300 font-medium">
                  Recommended Start
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-2">
                Begin with the essentials — 90 items exploring the 18 foundational schemas that influence your emotions and relationships
              </p>
              <p className="text-xs text-slate-400">~15 minutes • Progress saved automatically</p>
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 italic">
          Three additional assessments are available to deepen your insights once you complete the core assessment.
        </p>
      </div>

      {insightContext && (
        <div className="bg-teal-900/20 border border-teal-700/40 rounded-lg p-3 sm:p-4">
          <div className="flex items-start gap-2 sm:gap-3">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-medium text-amber-300">Linked from Intelligence Hub</p>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{insightContext.detectedPattern}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
        <button
          onClick={() => handleStartTest('core-schema')}
          className="btn-luminous px-6 sm:px-8 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          Begin Core Assessment
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <button
          onClick={() => setPhase('test-menu')}
          className="px-6 sm:px-8 py-3 rounded-lg font-medium text-slate-300 hover:text-slate-100 border border-neutral-600 hover:border-neutral-500 transition text-sm sm:text-base"
        >
          See All Assessments
        </button>
      </div>
    </div>
  );

  const renderTestMenu = () => {
    const allTests = (Object.values(SCHEMA_TESTS) as any[]).sort((a, b) => a.recommendedOrder - b.recommendedOrder);
    const completedCount = completedTests.length;

    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-100 flex items-center gap-2">
              <Home className="w-4 h-4 sm:w-5 sm:h-5" />
              Assessment Menu
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Complete assessments in any order. Progress is saved automatically.
            </p>
          </div>
        </div>

        {completedCount > 0 && completedCount < 4 && (
          <div className="bg-emerald-900/20 border border-emerald-700/40 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-2 sm:gap-3">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs sm:text-sm font-medium text-emerald-300">
                  {completedCount} of 4 complete — great progress!
                </p>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Continue your journey to unlock deeper insights.
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-900/30 border border-red-700/50 rounded-lg p-3 sm:p-4 flex items-start gap-2 sm:gap-3">
            <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs sm:text-sm text-red-300">{error}</p>
          </div>
        )}

        <div className="grid gap-3 sm:gap-4">
          {allTests.map((test: any) => {
            const status = getTestStatus(test.id, testResponses[test.id] || []);
            const progress = calculateTestProgress(test.id, testResponses[test.id] || []);
            const isCompleted = completedTests.includes(test.id);
            const isRecommended = test.id === 'core-schema';

            let statusColor = 'bg-neutral-600/30 border-neutral-500/50 text-slate-400';
            let statusIcon = <Play className="w-3 h-3" />;
            let statusText = 'Not Started';

            if (status === 'in-progress') {
              statusColor = 'bg-amber-600/30 border-amber-500/50 text-amber-300';
              statusIcon = <Pause className="w-3 h-3" />;
              statusText = `${progress.answeredItems}/${progress.totalItems} answered`;
            } else if (status === 'completed') {
              statusColor = 'bg-green-600/30 border-green-500/50 text-green-300';
              statusIcon = <Check className="w-3 h-3" />;
              statusText = 'Completed';
            }

            return (
              <div
                key={test.id}
                className={`bg-gradient-to-br ${TEST_COLORS[test.id]} border-2 rounded-lg p-3 sm:p-4 transition-all hover:scale-[1.01] cursor-pointer`}
                onClick={() => handleStartTest(test.id)}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="p-1.5 sm:p-2 bg-neutral-900/50 rounded-lg flex-shrink-0">
                    {TEST_ICONS[test.id]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base sm:text-lg font-semibold text-slate-100">{test.label}</h3>
                      {isRecommended && status === 'not-started' && (
                        <span className="px-2 py-0.5 bg-emerald-600/30 border border-emerald-500/50 rounded text-xs text-emerald-300 font-medium">
                          Recommended Start
                        </span>
                      )}
                      <span className={`px-2 py-0.5 border rounded text-xs flex items-center gap-1 ${statusColor}`}>
                        {statusIcon} <span className="hidden sm:inline">{statusText}</span>
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">{test.shortDescription}</p>
                    <div className="flex items-center gap-3 sm:gap-4 mt-2 text-xs text-slate-400">
                      <span>{getSchemaTestItems(test.id).items.length} items</span>
                      <span>~{test.estimatedDuration}</span>
                    </div>

                    <div className="mt-4">
                      {test.id === 'core-schema' && status === 'not-started' ? (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setTestMode('core');
                              handleStartTest(test.id);
                            }}
                            className="flex-1 bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-2"
                          >
                            <Sparkles size={14} /> Core Pulse (~30 items)
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setTestMode('full');
                              handleStartTest(test.id);
                            }}
                            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2 px-3 rounded-lg border border-slate-700 transition-all flex items-center justify-center gap-2"
                          >
                            <Brain size={14} /> Full Audit (90 items)
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartTest(test.id);
                          }}
                          className="w-full sm:w-auto bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
                        >
                          {status === 'not-started' ? 'Start Assessment' : 'Continue Assessment'}
                        </button>
                      )}
                    </div>

                    {status === 'in-progress' && (
                      <div className="mt-2">
                        <div className="h-1 bg-neutral-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-amber-500 transition-all"
                            style={{ width: `${progress.percentComplete}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 flex-shrink-0" />
                </div>
              </div>
            );
          })}
        </div>

      {completedTests.length === 4 && (
        <div className="bg-gradient-to-br from-violet-900/30 to-purple-800/30 border-2 border-violet-500/40 rounded-lg p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2 sm:gap-3">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-violet-400 animate-pulse flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-slate-100">🎉 Full Battery Complete!</h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">All 4 tests done. View your comprehensive synthesis with integrated insights.</p>
              </div>
            </div>
            <button
              onClick={() => setPhase('synthesis')}
              className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-violet-600 to-amber-600 hover:from-violet-500 hover:to-amber-500 text-white rounded-lg font-medium transition text-sm sm:text-base"
            >
              View Synthesis
            </button>
          </div>
        </div>
      )}

      {completedTests.length >= 2 && completedTests.length < 4 && (
        <div className="bg-gradient-to-br from-emerald-900/30 to-emerald-800/30 border-2 border-emerald-500/40 rounded-lg p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2 sm:gap-3">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-slate-100">Unified Profile Available</h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">You've completed {completedTests.length} tests. View your synthesized profile.</p>
              </div>
            </div>
            <button
              onClick={() => setPhase('unified-profile')}
              className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition text-sm sm:text-base"
            >
              View Profile
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4 border-t border-neutral-700">
        <button
          onClick={onClose}
          className="px-4 py-2 text-slate-400 hover:text-slate-200 transition text-sm sm:text-base"
        >
          Save & Exit
        </button>
        {completedTests.length > 0 && (
          <button
            onClick={handleComplete}
            className="btn-luminous px-6 py-2 rounded-lg font-medium flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            Complete Session
            <Check className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

  const renderTestQuestions = () => {
    if (!activeTest || !currentTestItems) return null;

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
          <div className="h-1 bg-neutral-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6 space-y-6">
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
                      ? 'border-amber-500 bg-amber-600/20 text-slate-100'
                      : 'border-neutral-600 bg-neutral-900/30 text-slate-300 hover:border-neutral-500'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    currentLikertValue === option.value
                      ? 'border-teal-400 bg-teal-500'
                      : 'border-neutral-500'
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
            <div className="bg-neutral-800/30 border border-neutral-700/50 rounded-lg p-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Additional notes (optional)
              </label>
              <textarea
                value={userNarrative}
                onChange={(e) => {
                  setUserNarrative(e.target.value);
                  setCrisisLevel(detectCrisisLevel(e.target.value));
                }}
                placeholder="Share any additional thoughts about your responses..."
                className="w-full h-20 px-3 py-2 bg-neutral-900/50 border border-neutral-600 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              />
            </div>
          )}
        </div>
      );
    }

    // Other tests use narrative questions
    const currentQuestion = testDef.exampleQuestions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / testDef.exampleQuestions.length) * 100;

    // Computed values for batched Likert tests
    const totalBatches = getTotalBatches();
    const totalItems = currentTestItems?.items.length || 0;
    const answeredCount = (testResponses[activeTest] || []).length;
    const overallProgress = totalItems > 0 ? (answeredCount / totalItems) * 100 : 0;
    const batchItems = getCurrentBatchItems();

    return (
      <div className="space-y-6">
        {/* Safety Banner */}
        {crisisLevel !== 'none' && (
          <SafetyBanner crisisLevel={crisisLevel} />
        )}

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <button
              onClick={handleReturnToMenu}
              className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-200 transition flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <div className={`p-1.5 sm:p-2 bg-gradient-to-br ${TEST_COLORS[activeTest].split(' ')[0]} rounded-lg flex-shrink-0`}>
              {TEST_ICONS[activeTest]}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm sm:text-lg font-semibold text-slate-100 truncate">{currentTestItems.label}</h2>
              <p className="text-xs text-slate-400">
                Section {currentBatchIndex + 1}/{totalBatches} | {answeredCount}/{totalItems} answered
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 flex-shrink-0"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Overall Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Overall Progress</span>
            <span>{Math.round(overallProgress)}%</span>
          </div>
          <div className="h-2 bg-neutral-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-500 transition-all duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 sm:p-4">
          <p className="text-xs sm:text-sm text-slate-300">{currentTestItems.instructions}</p>
        </div>

        {/* Likert Legend */}
        <div className="bg-neutral-800/30 border border-neutral-700/50 rounded-lg p-2 sm:p-3">
          <h4 className="text-xs font-semibold text-slate-400 mb-2">Rating Scale:</h4>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 text-xs text-slate-500">
            {LIKERT_OPTIONS.map(opt => (
              <div key={opt.value} className="text-center">
                <div className="font-semibold text-slate-400">{opt.value}</div>
                <div className="text-[10px] leading-tight">{opt.label.split(' ')[0]}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-3 sm:space-y-4">
          {batchItems.map((item, index) => {
            const currentValue = getResponseValue(item.id);
            const isAnswered = currentValue !== undefined;

            return (
              <div
                key={item.id}
                className={`bg-neutral-800/50 border rounded-lg p-3 sm:p-4 transition-all ${
                  isAnswered ? 'border-amber-500/40' : 'border-neutral-700'
                }`}
              >
                <div className="flex items-start gap-2 sm:gap-3 mb-3">
                  <div className="flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-neutral-700 flex items-center justify-center text-xs font-semibold text-slate-300">
                    {currentBatchIndex * (currentTestItems.batchSize || 15) + index + 1}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 flex-1 leading-relaxed">{item.text}</p>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
                  {LIKERT_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleLikertResponse(item.id, opt.value)}
                      className={`p-1.5 sm:p-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                        currentValue === opt.value
                          ? 'bg-amber-600 text-white border-2 border-teal-400'
                          : 'bg-neutral-700/50 text-slate-300 border border-neutral-600 hover:bg-neutral-700 hover:border-neutral-500'
                      }`}
                    >
                      <div className="font-bold">{opt.value}</div>
                      <div className="text-[10px] mt-0.5 opacity-80 hidden sm:block">{opt.shortLabel}</div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-900/30 border border-red-700/50 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
            <p className="text-sm text-red-300">{error}</p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between items-center pt-4 border-t border-neutral-700 gap-2">
          <button
            onClick={handlePreviousBatch}
            disabled={currentBatchIndex === 0}
            className="px-3 sm:px-4 py-2 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Previous</span>
            <span className="sm:hidden">Prev</span>
          </button>

          {!isLastBatch() ? (
            <button
              onClick={handleNextBatch}
              disabled={!canGoToNextBatch()}
              className="btn-luminous px-4 sm:px-6 py-2 rounded-lg font-medium flex items-center gap-1 sm:gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
            >
              <span className="hidden sm:inline">Next Section</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleCompleteTest}
              disabled={isAnalyzing || answeredCount < totalItems}
              className="btn-luminous px-4 sm:px-6 py-2 rounded-lg font-medium flex items-center gap-1 sm:gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
            >
              {isAnalyzing ? 'Analyzing...' : 'Complete Test'}
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderTestResults = () => {
    if (!activeTest) return null;

    const result = testResults[activeTest];
    if (!result) return null;

    const testDef = SCHEMA_TESTS[activeTest];

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className={`p-1.5 sm:p-2 bg-gradient-to-br ${TEST_COLORS[activeTest].split(' ')[0]} rounded-lg flex-shrink-0`}>
              {TEST_ICONS[activeTest]}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-slate-100">{testDef.label} Results</h2>
              <p className="text-xs text-slate-400">Completed {new Date(result.completedAt).toLocaleString()}</p>
            </div>
          </div>
          <button
            onClick={handleReturnToMenu}
            className="w-full sm:w-auto px-4 py-2 bg-neutral-700 hover:bg-neutral-600 text-white rounded-lg font-medium transition text-sm sm:text-base"
          >
            Back to Menu
          </button>
        </div>

        {/* Narrative */}
        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4 sm:p-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Summary</h3>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{result.narrative}</p>
        </div>

        {/* Key Insights */}
        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4 sm:p-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Key Insights</h3>
          <ul className="space-y-2">
            {result.keyInsights.map((insight, i) => (
              <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-300">
                <Check className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* EMSA Schema Scores */}
        {result.schemaScores && result.schemaScores.length > 0 && (
          <div className="bg-teal-900/20 border border-teal-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-teal-300 mb-3">Schema Scores (EMSA 90-Item)</h3>
            <p className="text-xs text-slate-400 mb-4">Schemas scoring ≥15 (out of 30) are considered present. Each schema is rated across 5 items on a 6-point scale.</p>
            <div className="space-y-2">
              {result.schemaScores.map((schema, i) => {
                const severityColors = {
                  'None': 'text-slate-500',
                  'Low': 'text-yellow-400',
                  'Medium': 'text-orange-400',
                  'High': 'text-red-400',
                  'Very High': 'text-red-500'
                };
                const severityBg = {
                  'None': 'bg-neutral-700/30',
                  'Low': 'bg-yellow-600/20',
                  'Medium': 'bg-orange-600/20',
                  'High': 'bg-red-600/20',
                  'Very High': 'bg-red-700/30'
                };

                return (
                  <div key={i} className={`${severityBg[schema.severity]} rounded-lg p-3 border ${schema.meetsThreshold ? 'border-amber-500/50' : 'border-neutral-700/50'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-200 capitalize">{schema.name.replace(/-/g, ' ')}</span>
                          {schema.meetsThreshold && (
                            <span className="px-2 py-0.5 bg-amber-600/30 border border-amber-500/50 rounded text-xs text-amber-300">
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
                <div key={i} className="bg-neutral-900/50 rounded-lg p-3">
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
          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Identified Schemas ({result.identifiedSchemas.length})</h3>
            <div className="space-y-3">
              {result.identifiedSchemas.map((schema, i) => (
                <div key={i} className="bg-neutral-900/50 border border-neutral-700/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-semibold text-slate-200 capitalize">
                      {schema.name.replace(/-/g, ' ')}
                    </h4>
                    <span className="text-xs text-slate-400">{Math.round(schema.confidence * 100)}% confidence</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-1">Domain: {schema.domain.replace(/-/g, ' ')}</p>
                  <p className="text-xs text-slate-300">{schema.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.identifiedModes && result.identifiedModes.length > 0 && (
          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Identified Modes ({result.identifiedModes.length})</h3>
            <div className="space-y-3">
              {result.identifiedModes.map((mode, i) => (
                <div key={i} className="bg-neutral-900/50 border border-neutral-700/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-semibold text-slate-200 capitalize">
                      {mode.mode.replace(/-/g, ' ')}
                    </h4>
                    <span className="text-xs text-slate-400">{Math.round(mode.confidence * 100)}% confidence</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-1">Category: {mode.category}</p>
                  <p className="text-xs text-slate-300">{mode.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.copingPatterns && result.copingPatterns.length > 0 && (
          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Coping Patterns ({result.copingPatterns.length})</h3>
            <div className="space-y-3">
              {result.copingPatterns.map((pattern, i) => (
                <div key={i} className="bg-neutral-900/50 border border-neutral-700/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-semibold text-slate-200 capitalize">
                      {pattern.copingStyle}
                    </h4>
                    <span className="text-xs text-slate-400">{Math.round(pattern.confidence * 100)}% confidence</span>
                  </div>
                  <p className="text-xs text-slate-300">{pattern.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.triggerPatterns && result.triggerPatterns.length > 0 && (
          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Top Triggers ({result.triggerPatterns.slice(0, 10).length})</h3>
            <div className="space-y-2">
              {result.triggerPatterns.slice(0, 10).map((trigger, i) => (
                <div key={i} className="bg-neutral-900/50 border border-neutral-700/50 rounded-lg p-3 flex items-start gap-3">
                  <div className={`px-2 py-1 rounded text-xs font-semibold ${
                    trigger.intensity === 'extreme' ? 'bg-red-600/30 text-red-300' :
                    trigger.intensity === 'high' ? 'bg-orange-600/30 text-orange-300' :
                    trigger.intensity === 'medium' ? 'bg-amber-600/30 text-amber-300' :
                    'bg-neutral-600/30 text-slate-400'
                  }`}>
                    {trigger.intensity}
                  </div>
                  <p className="text-xs text-slate-300 flex-1">{trigger.trigger}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4 border-t border-neutral-700">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
            <button
              onClick={handleExport}
              className="px-4 py-2 text-slate-400 hover:text-slate-200 flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <Download className="w-4 h-4" />
              Export Results
            </button>
            <button
              onClick={() => setShowChat(!showChat)}
              className="px-4 py-2 bg-amber-600 hover:bg-teal-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition text-sm sm:text-base"
            >
              <MessageCircle className="w-4 h-4" />
              {showChat ? 'Close Chat' : 'Discuss Results'}
            </button>
          </div>
          <button
            onClick={handleReturnToMenu}
            className="btn-luminous px-6 py-2 rounded-lg font-medium text-sm sm:text-base"
          >
            Continue to Menu
          </button>
        </div>
      </div>
    );
  };

  const renderUnifiedProfile = () => {
    if (!unifiedProfile || unifiedProfile.insufficientTests) {
      return (
        <div className="text-center py-12">
          <p className="text-slate-400">Complete at least 2 tests to generate a unified profile.</p>
          <button
            onClick={() => setPhase('test-menu')}
            className="mt-4 btn-luminous px-6 py-2 rounded-lg"
          >
            Back to Menu
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-400" />
            Unified Schema Profile
          </h2>
          <button
            onClick={() => setPhase('test-menu')}
            className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 text-white rounded-lg font-medium transition"
          >
            Back to Menu
          </button>
        </div>

        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Synthesis</h3>
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{unifiedProfile.synthesisNarrative}</p>
        </div>

        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Developmental Focus</h3>
          <p className="text-sm text-slate-200 leading-relaxed">{unifiedProfile.developmentalFocus}</p>
        </div>

        {unifiedProfile.dominantSchemas.length > 0 && (
          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Dominant Schemas</h3>
            <div className="space-y-3">
              {unifiedProfile.dominantSchemas.map((schema, i) => (
                <div key={i} className="bg-neutral-900/50 border border-neutral-700/50 rounded-lg p-3">
                  <h4 className="text-sm font-semibold text-slate-200 capitalize mb-1">
                    {schema.schema.replace(/-/g, ' ')}
                  </h4>
                  <p className="text-xs text-slate-300">{schema.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between pt-4 border-t border-neutral-700">
          <button
            onClick={handleExport}
            className="px-4 py-2 text-slate-400 hover:text-slate-200 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export Profile
          </button>
          <button
            onClick={handleComplete}
            className="btn-luminous px-6 py-2 rounded-lg font-medium flex items-center gap-2"
          >
            Complete Session
            <Check className="w-4 h-4" />
          </button>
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
            className="mt-4 px-4 py-2 text-amber-400 hover:text-amber-300"
          >
            Back to Tests
          </button>
        </div>
      );
    }

    const topSchema = unifiedProfile.dominantSchemas?.[0];
    const topMode = unifiedProfile.dominantModes?.[0];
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
          <div className="w-12 h-12 mx-auto bg-gradient-to-br from-violet-500 to-amber-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-slate-100">Comprehensive Schema Synthesis</h2>
          <p className="text-sm text-slate-400">
            Complete analysis from all 4 assessments
          </p>
        </div>

        {/* Integrated Sentence */}
        {unifiedProfile.integratedSentence && (
          <div className="bg-gradient-to-br from-teal-900/30 to-purple-900/30 border-2 border-amber-500/40 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <Brain className="w-6 h-6 text-amber-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-sm font-semibold text-amber-300 mb-2">Core Pattern</h3>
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
                <div key={i} className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="px-3 py-1 bg-teal-600/30 border border-teal-500/50 rounded-full text-sm font-medium text-teal-300">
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
        <div className="bg-neutral-800/30 border border-neutral-700/50 rounded-lg p-4">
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
          <div className="mt-3 h-2 bg-neutral-700 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getFlexBadgeColor(flexScore)} transition-all duration-500`}
              style={{ width: `${flexScore}%` }}
            />
          </div>
        </div>

        {/* Somatic/Body Map Visualization */}
        {unifiedProfile.somaticMap && unifiedProfile.somaticMap.length > 0 && (
          <div className="bg-neutral-800/30 border border-neutral-700/50 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-400" />
              Body Signature
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {unifiedProfile.somaticMap.map((soma, i) => (
                <div key={i} className="bg-neutral-900/50 rounded-lg p-3 border border-neutral-700/50">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-rose-400" />
                    <span className="text-sm font-medium text-slate-200 capitalize">{soma.bodyRegion}</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-2 italic">{soma.sensation}</p>
                  <div className="flex flex-wrap gap-1">
                    {soma.linkedSchemas.map((schema, si) => (
                      <span key={si} className="px-1.5 py-0.5 bg-teal-900/30 border border-teal-700/40 rounded text-xs text-teal-300">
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
          <div className="bg-neutral-800/30 border border-neutral-700/50 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              Developmental Origins
            </h3>
            <div className="space-y-3">
              {unifiedProfile.historicalOrigins.map((origin, i) => (
                <div key={i} className="bg-neutral-900/50 rounded-lg p-4 border-l-4 border-amber-500/50">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-teal-600/30 border border-teal-500/50 rounded text-xs font-medium text-teal-300">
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
        <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Integration</h3>
          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{unifiedProfile.synthesisNarrative}</p>
        </div>

        {/* Prioritized Intervention Guidance */}
        {unifiedProfile.priorityInterventions.length > 0 && (
          <div className="bg-emerald-900/20 border border-emerald-700/40 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-emerald-300 mb-3">Prioritized Action Steps</h3>
            <div className="space-y-3">
              {unifiedProfile.priorityInterventions.slice(0, 3).map((intervention, i) => (
                <div key={i} className="bg-neutral-900/50 rounded-lg p-4">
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
        <div className="bg-teal-900/20 border border-teal-700/40 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-amber-300 mb-2">Growth Direction</h3>
          <p className="text-sm text-slate-300">{unifiedProfile.developmentalFocus}</p>
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t border-neutral-700">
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
              className="px-4 py-2 border border-neutral-600 text-slate-300 hover:bg-neutral-700 rounded-lg flex items-center gap-2"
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
      <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-900/20">
        <Check className="w-8 h-8 text-white" />
      </div>
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-100">Session Complete</h2>
        <p className="text-slate-400 text-sm sm:text-base max-w-md mx-auto">
          Your schema insights have been saved and will inform your Intelligence Hub recommendations.
        </p>
        {completedTests.length === 4 && linkedInsightId && (
          <p className="text-emerald-400 text-xs sm:text-sm font-medium">
            ✓ Full battery linked for integrated guidance
          </p>
        )}
      </div>
      <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
        <button
          onClick={handleExport}
          className="px-6 py-2 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white rounded-lg flex items-center justify-center gap-2 transition-all"
        >
          <Download className="w-4 h-4" />
          Export Data
        </button>
        <button
          onClick={onClose}
          className="px-8 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold transition-all shadow-lg shadow-emerald-900/20"
        >
          Close Wizard
        </button>
      </div>
    </div>
  );

  const getWizardFrameProps = () => {
    switch (phase) {
      case 'welcome':
        return {
          title: 'Schema Detective',
          currentStep: 1,
          totalSteps: 4,
          onBack: onClose,
          onNext: () => setPhase('test-menu'),
          nextButtonText: 'Start Exploration',
          showBackButton: false
        };
      case 'test-menu':
        return {
          title: 'Assessment Menu',
          currentStep: 2,
          totalSteps: 4,
          onBack: () => setPhase('welcome'),
          onNext: handleComplete,
          nextButtonText: 'Complete Session',
          nextButtonDisabled: completedTests.length === 0,
          showBackButton: true,
          accentColor: 'amber' as const
        };
      case 'test-questions':
        const totalBatches = getTotalBatches();
        const canNext = canGoToNextBatch();
        return {
          title: currentTestItems?.label || 'Assessment',
          currentStep: currentBatchIndex + 1,
          totalSteps: totalBatches,
          onBack: currentBatchIndex === 0 ? handleReturnToMenu : handlePreviousBatch,
          onNext: isLastBatch() ? handleCompleteTest : handleNextBatch,
          nextButtonText: isLastBatch() ? 'Analyze results' : 'Next section',
          nextButtonDisabled: !canNext,
          showBackButton: true,
          isLoading: isAnalyzing,
          accentColor: 'teal' as const
        };
      case 'test-results':
        return {
          title: 'Test Results',
          currentStep: 3,
          totalSteps: 4,
          onBack: () => setPhase('test-menu'),
          onNext: () => setPhase('test-menu'),
          nextButtonText: 'Back to Menu',
          showBackButton: true,
          accentColor: 'purple' as const
        };
      case 'unified-profile':
      case 'synthesis':
        return {
          title: 'Schema Synthesis',
          currentStep: 4,
          totalSteps: 4,
          onBack: () => setPhase('test-menu'),
          onNext: handleComplete,
          nextButtonText: 'Finish Session',
          showBackButton: true,
          accentColor: 'emerald' as const
        };
      case 'complete':
        return {
          title: 'Session Saved',
          currentStep: 4,
          totalSteps: 4,
          onBack: () => setPhase('test-menu'),
          onNext: onClose,
          nextButtonText: 'Close',
          showBackButton: false,
          accentColor: 'emerald' as const
        };
      default:
        return {
          title: 'Schema Detective',
          currentStep: 1,
          totalSteps: 1,
          onBack: onClose,
          onNext: onClose,
          showBackButton: false
        };
    }
  };

  const frameProps = getWizardFrameProps();

  return (
    <WizardFrame
      {...frameProps}
      onClose={onClose}
    >
      <div className="max-w-4xl mx-auto">
        {phase === 'welcome' && renderWelcome()}
        {phase === 'test-menu' && renderTestMenu()}
        {phase === 'test-questions' && renderTestQuestions()}
        {phase === 'test-results' && (
          <>
            {renderTestResults()}
            {showChat && activeTest && testResults[activeTest] && (
              <div className="mt-8 pt-8 border-t border-slate-800">
                <TestResultsChat
                  testResult={testResults[activeTest]}
                  testLabel={SCHEMA_TESTS[activeTest].label}
                  onClose={() => setShowChat(false)}
                />
              </div>
            )}
          </>
        )}
        {phase === 'unified-profile' && renderUnifiedProfile()}
        {phase === 'synthesis' && renderSynthesis()}
        {phase === 'complete' && renderComplete()}

        {showInterimModal && interimResult && (
          <InterimInsightModal
            result={interimResult}
            onClose={() => setShowInterimModal(false)}
          />
        )}
      </div>
    </WizardFrame>
  );
}

export default React.memo(SchemaDetectiveWizard);
