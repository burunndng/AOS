import React, { useState, useEffect } from 'react';
import {
  SchemaSession,
  SchemaTestId,
  SchemaTestResult,
  SchemaUnifiedProfile,
  IntegratedInsight,
  SchemaTestAnswer,
  SchemaTestQuestion,
  SchemaTestResponse
} from '../../types.ts';
import {
  X,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader,
  Download,
  Copy,
  Home,
  Lightbulb,
  AlertCircle,
  CheckCircle,
  Edit,
  Save,
  Play
} from 'lucide-react';
import {
  getAllSchemaTests,
  getSchemaTestMetadata,
  getSchemaTestQuestions,
  getTestStatus,
  analyzeSchemaTestResponses,
  synthesizeSchemaProfile,
  buildSchemaSessionExport
} from '../../services/schemaTherapyService.ts';

type ViewMode = 'HOME' | 'QUESTIONS' | 'ANALYSIS' | 'SYNTHESIS';

interface SchemaDetectiveWizardProps {
  onClose: () => void;
  onSave: (session: SchemaSession) => void;
  session: SchemaSession | null;
  setDraft?: (session: SchemaSession | null) => void;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
  onLaunchRelatedWizard?: (toolId: string) => void;
}

export default function SchemaDetectiveWizard({
  onClose,
  onSave,
  session: draft,
  setDraft,
  insightContext,
  markInsightAsAddressed,
  onLaunchRelatedWizard
}: SchemaDetectiveWizardProps) {
  // Initialize session with defaults
  const initializeSession = (d: SchemaSession | null): SchemaSession => {
    const base: SchemaSession = {
      id: d?.id || `schema-${Date.now()}`,
      date: d?.date || new Date().toISOString(),
      selectedTests: d?.selectedTests || [],
      testResults: d?.testResults || {},
      responses: d?.responses || {},
      unifiedProfile: d?.unifiedProfile,
      linkedInsightId: d?.linkedInsightId || insightContext?.id,
      isDraft: true,
      lastUpdated: new Date().toISOString(),
      currentTestId: d?.currentTestId,
      draftStates: d?.draftStates || {}
    };
    return base;
  };

  // Session state
  const [session, setSession] = useState<SchemaSession>(() => initializeSession(draft));
  
  // View state
  const [view, setView] = useState<ViewMode>('HOME');
  const [activeTestId, setActiveTestId] = useState<SchemaTestId | null>(draft?.currentTestId || null);
  const [activeQuestions, setActiveQuestions] = useState<SchemaTestQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [activeAnswers, setActiveAnswers] = useState<SchemaTestAnswer[]>([]);
  
  // Loading/error states
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [synthesisLoading, setSynthesisLoading] = useState(false);
  const [synthesisError, setSynthesisError] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const getAnswerForQuestion = (questionId: string) =>
    activeAnswers.find(answer => answer.questionId === questionId);

  const isQuestionAnswered = (question: SchemaTestQuestion, answerOverride?: SchemaTestAnswer) => {
    const answer = answerOverride ?? getAnswerForQuestion(question.id);
    if (!answer) return false;

    switch (question.responseType) {
      case 'likert-6':
      case 'likert-5':
        return typeof answer.numericScore === 'number';
      case 'boolean':
        return typeof answer.selectedOption === 'string' && answer.selectedOption.length > 0;
      case 'multi-select':
        return Array.isArray(answer.selectedOption) && answer.selectedOption.length > 0;
      case 'text':
        return typeof answer.freeformResponse === 'string' && answer.freeformResponse.trim().length > 0;
      default:
        return !!answer.numericScore || !!answer.selectedOption || !!answer.freeformResponse;
    }
  };

  const formatAnswerDisplay = (question: SchemaTestQuestion, answer: SchemaTestAnswer) => {
    if (!answer) return 'Not answered yet';

    switch (question.responseType) {
      case 'likert-6':
      case 'likert-5':
        return answer.numericScore ? `Score ${answer.numericScore}` : 'No score recorded';
      case 'boolean':
        return answer.selectedOption ? (answer.selectedOption === 'yes' ? 'Yes' : 'No') : 'No selection';
      case 'multi-select':
        return Array.isArray(answer.selectedOption) && answer.selectedOption.length > 0
          ? answer.selectedOption.join(', ')
          : 'No options selected';
      case 'text':
        return answer.freeformResponse ? answer.freeformResponse : 'No response yet';
      default:
        return answer.selectedOption || answer.freeformResponse || String(answer.numericScore ?? '');
    }
  };

  // Load draft state on mount
  useEffect(() => {
    if (draft) {
      const initialized = initializeSession(draft);
      setSession(initialized);
      
      // Resume test if in progress
      if (draft.currentTestId) {
        const response = draft.responses?.[draft.currentTestId];
        if (response && !response.completedAt) {
          setActiveTestId(draft.currentTestId);
          const questions = getSchemaTestQuestions(draft.currentTestId);
          setActiveQuestions(questions);
          setActiveAnswers(response.answers || []);
          setCurrentQuestionIndex(response.answers?.length || 0);
          setView('QUESTIONS');
        }
      }
    }
  }, []);

  // Sync linkedInsightId
  useEffect(() => {
    if (insightContext && session.linkedInsightId !== insightContext.id) {
      setSession(prev => ({ ...prev, linkedInsightId: insightContext.id }));
    }
  }, [insightContext]);

  // Persist draft helper
  const persistDraft = (updatedSession?: SchemaSession) => {
    const s = updatedSession || session;
    if (setDraft) {
      setDraft({
        ...s,
        isDraft: true,
        lastUpdated: new Date().toISOString()
      });
    }
  };

  // Close wizard (persist draft)
  const handleClose = () => {
    persistDraft();
    onClose();
  };

  // Start or resume test
  const handleSelectTest = (testId: SchemaTestId) => {
    const questions = getSchemaTestQuestions(testId);
    setActiveTestId(testId);
    setActiveQuestions(questions);
    
    // Load existing answers or start fresh
    const existingResponse = session.responses?.[testId];
    if (existingResponse) {
      setActiveAnswers(existingResponse.answers || []);
      setCurrentQuestionIndex(existingResponse.answers?.length || 0);
    } else {
      setActiveAnswers([]);
      setCurrentQuestionIndex(0);
    }
    
    // Update session
    setSession(prev => ({
      ...prev,
      currentTestId: testId,
      selectedTests: Array.from(new Set([...(prev.selectedTests || []), testId]))
    }));
    
    setView('QUESTIONS');
  };

  // Answer question
  const handleAnswerQuestion = (
    question: SchemaTestQuestion,
    payload: { numericScore?: number; selectedOption?: string | string[]; freeformResponse?: string }
  ) => {
    const existingIndex = activeAnswers.findIndex(a => a.questionId === question.id);
    const answerPayload: SchemaTestAnswer = {
      questionId: question.id,
      numericScore: payload.numericScore,
      selectedOption: payload.selectedOption,
      freeformResponse: payload.freeformResponse,
      answeredAt: new Date().toISOString()
    };

    let updatedAnswers: SchemaTestAnswer[];
    if (existingIndex >= 0) {
      updatedAnswers = [...activeAnswers];
      updatedAnswers[existingIndex] = { ...updatedAnswers[existingIndex], ...answerPayload };
    } else {
      updatedAnswers = [...activeAnswers, answerPayload];
    }

    setActiveAnswers(updatedAnswers);

    if (activeTestId) {
      const totalQuestions = activeQuestions.length || getSchemaTestQuestions(activeTestId).length;
      const answeredCount = activeQuestions.reduce((count, q) => {
        const override = q.id === question.id ? answerPayload : getAnswerForQuestion(q.id);
        return count + (isQuestionAnswered(q, override) ? 1 : 0);
      }, 0);

      const response: SchemaTestResponse = {
        testId: activeTestId,
        startedAt: session.responses?.[activeTestId]?.startedAt || new Date().toISOString(),
        answers: updatedAnswers,
        progress: totalQuestions ? answeredCount / totalQuestions : 0
      };

      setSession(prev => ({
        ...prev,
        responses: {
          ...prev.responses,
          [activeTestId]: response
        }
      }));
    }
  };

  const toggleMultiSelectOption = (question: SchemaTestQuestion, optionValue: string) => {
    const existingAnswer = getAnswerForQuestion(question.id);
    const currentValues = Array.isArray(existingAnswer?.selectedOption)
      ? existingAnswer?.selectedOption
      : [];
    const updatedValues = currentValues.includes(optionValue)
      ? currentValues.filter(val => val !== optionValue)
      : [...currentValues, optionValue];

    handleAnswerQuestion(question, { selectedOption: updatedValues });
  };

  // Navigate to question
  const handleGoToQuestion = (index: number) => {
    if (index >= 0 && index < activeQuestions.length) {
      setCurrentQuestionIndex(index);
    }
  };

  // Navigate next
  const handleNextQuestion = () => {
    if (currentQuestionIndex < activeQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  // Navigate previous
  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  // Complete test and analyze
  const handleCompleteTest = async () => {
    if (!activeTestId) return;
    
    setAnalysisLoading(true);
    setAnalysisError('');
    
    try {
      const result = await analyzeSchemaTestResponses(
        activeTestId,
        activeAnswers
      );
      
      // Mark test as completed
      const completedResponse: SchemaTestResponse = {
        testId: activeTestId,
        startedAt: session.responses?.[activeTestId]?.startedAt || new Date().toISOString(),
        completedAt: new Date().toISOString(),
        answers: activeAnswers,
        progress: 1
      };
      
      const updatedSession: SchemaSession = {
        ...session,
        responses: {
          ...session.responses,
          [activeTestId]: completedResponse
        },
        testResults: {
          ...session.testResults,
          [activeTestId]: result
        },
        lastUpdated: new Date().toISOString()
      };
      
      setSession(updatedSession);
      persistDraft(updatedSession);
      setView('ANALYSIS');
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Failed to analyze test');
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Return to home from questions
  const handleBackToHome = () => {
    persistDraft();
    setActiveTestId(null);
    setActiveQuestions([]);
    setActiveAnswers([]);
    setView('HOME');
  };

  // View existing analysis
  const handleViewAnalysis = (testId: SchemaTestId) => {
    setActiveTestId(testId);
    setView('ANALYSIS');
  };

  // Retry analysis
  const handleRetryAnalysis = async () => {
    if (!activeTestId) return;
    
    const response = session.responses?.[activeTestId];
    if (!response) return;
    
    setAnalysisLoading(true);
    setAnalysisError('');
    
    try {
      const result = await analyzeSchemaTestResponses(
        activeTestId,
        response.answers || []
      );
      
      const updatedSession: SchemaSession = {
        ...session,
        testResults: {
          ...session.testResults,
          [activeTestId]: result
        },
        lastUpdated: new Date().toISOString()
      };
      
      setSession(updatedSession);
      persistDraft(updatedSession);
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Failed to retry analysis');
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Edit test responses
  const handleEditResponses = () => {
    if (!activeTestId) return;
    
    const questions = getSchemaTestQuestions(activeTestId);
    const response = session.responses?.[activeTestId];
    
    setActiveQuestions(questions);
    setActiveAnswers(response?.answers || []);
    setCurrentQuestionIndex(0);
    setView('QUESTIONS');
  };

  // Generate unified synthesis
  const handleGenerateSynthesis = async () => {
    const completedTests = Object.keys(session.testResults || {}) as SchemaTestId[];
    
    if (completedTests.length < 2) {
      setSynthesisError('Complete at least 2 tests to generate a unified profile');
      return;
    }
    
    setSynthesisLoading(true);
    setSynthesisError('');
    
    try {
      const profile = await synthesizeSchemaProfile({
        completedTests,
        testResults: session.testResults || {}
      });
      
      const updatedSession: SchemaSession = {
        ...session,
        unifiedProfile: profile,
        lastUpdated: new Date().toISOString()
      };
      
      setSession(updatedSession);
      persistDraft(updatedSession);
      setView('SYNTHESIS');
    } catch (err) {
      setSynthesisError(err instanceof Error ? err.message : 'Failed to generate unified profile');
    } finally {
      setSynthesisLoading(false);
    }
  };

  // Export session
  const handleExport = () => {
    const exportData = buildSchemaSessionExport(session);
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schema-detective-${session.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Copy summary
  const handleCopySummary = async () => {
    const completedTests = Object.keys(session.testResults || {}) as SchemaTestId[];
    let summaryText = '# Schema Detective Session Summary\n\n';
    summaryText += `Date: ${new Date(session.date).toLocaleDateString()}\n\n`;
    
    completedTests.forEach(testId => {
      const result = session.testResults?.[testId];
      if (result) {
        summaryText += `## ${result.title}\n`;
        summaryText += `${result.summary}\n\n`;
        summaryText += `**Key Findings:**\n`;
        result.keyFindings.forEach(f => {
          summaryText += `- ${f}\n`;
        });
        summaryText += '\n';
      }
    });
    
    if (session.unifiedProfile) {
      const profile = session.unifiedProfile;
      summaryText += `## Unified Profile\n\n`;
      summaryText += `**Core Themes:**\n`;
      profile.coreThemes.forEach(t => {
        summaryText += `- ${t}\n`;
      });
      summaryText += '\n';
      
      if (profile.activeSchemas.length > 0) {
        summaryText += `**Active Schemas:**\n`;
        profile.activeSchemas.forEach(s => {
          summaryText += `- ${s.schema} (${s.level})\n`;
        });
        summaryText += '\n';
      }
    }
    
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Complete and save session
  const handleCompleteSession = () => {
    const finalSession: SchemaSession = {
      ...session,
      isDraft: false,
      lastUpdated: new Date().toISOString()
    };
    
    onSave(finalSession);
    
    if (finalSession.linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(finalSession.linkedInsightId, 'Schema Detective', finalSession.id);
    }
    
    if (setDraft) {
      setDraft(null);
    }
    
    onClose();
  };

  // Render HOME view
  const renderHome = () => {
    const allTests = getAllSchemaTests();
    const completedCount = Object.keys(session.testResults || {}).length;
    const canSynthesize = completedCount >= 2;
    
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-2xl font-bold font-mono text-purple-300 mb-2">Schema Detective</h3>
          <p className="text-slate-300">
            Explore your early maladaptive schemas, coping patterns, modes, and triggers through Young's Schema Therapy framework.
          </p>
        </div>
        
        {insightContext && (
          <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-2">
              <Lightbulb size={18} className="text-blue-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-blue-200">
                  <strong>Working with pattern:</strong> "{insightContext.detectedPattern}"
                </p>
                {session.linkedInsightId && (
                  <p className="text-[11px] text-blue-300 mt-1">Linked insight: {session.linkedInsightId}</p>
                )}
              </div>
            </div>
            {markInsightAsAddressed && (
              <div className="flex gap-2">
                {!session.linkedInsightId && (
                  <button
                    onClick={() => setSession(prev => ({ ...prev, linkedInsightId: insightContext.id }))}
                    className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded transition"
                  >
                    Link insight
                  </button>
                )}
                {session.linkedInsightId && (
                  <button
                    onClick={() => markInsightAsAddressed(session.linkedInsightId!, 'Schema Detective', session.id)}
                    className="text-xs bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded transition"
                  >
                    Mark addressed
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        
        <div>
          <h4 className="text-lg font-semibold text-slate-200 mb-3">Available Tests</h4>
          <div className="grid gap-3">
            {allTests.map(test => {
              const status = getTestStatus(test.testId, session);
              const metadata = getSchemaTestMetadata(test.testId);
              const hasResult = !!session.testResults?.[test.testId];
              
              return (
                <div
                  key={test.testId}
                  className="bg-slate-700/50 border border-slate-600 rounded-lg p-4 transition group hover:border-slate-500"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h5 className="font-semibold text-purple-300 group-hover:text-purple-200">
                        {metadata.label}
                      </h5>
                      <p className="text-xs text-slate-400 mt-1">
                        {metadata.estimatedMinutes} min • {metadata.questionCount} questions • Order #{metadata.recommendedOrder}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded flex-shrink-0 ${
                      status === 'completed' 
                        ? 'bg-green-900/30 text-green-400 border border-green-700'
                        : status === 'in-progress'
                        ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-700'
                        : 'bg-slate-600/30 text-slate-400 border border-slate-600'
                    }`}>
                      {status === 'completed' ? 'Completed' : status === 'in-progress' ? 'In Progress' : 'Not Started'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 mb-3">{metadata.description}</p>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSelectTest(test.testId)}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded text-sm font-medium transition flex items-center gap-1"
                    >
                      {status === 'completed' ? <Edit size={14} /> : <Play size={14} />}
                      {status === 'completed' ? 'Edit' : status === 'in-progress' ? 'Resume' : 'Start'}
                    </button>
                    {hasResult && (
                      <button
                        onClick={() => handleViewAnalysis(test.testId)}
                        className="bg-slate-600 hover:bg-slate-700 text-white px-3 py-1.5 rounded text-sm font-medium transition"
                      >
                        View Analysis
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {canSynthesize && (
          <div className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-purple-700/50 rounded-lg p-4">
            <h5 className="font-semibold text-purple-300 mb-2 flex items-center gap-2">
              <Lightbulb size={18} />
              {session.unifiedProfile ? 'Unified Profile Generated' : 'Ready for Synthesis'}
            </h5>
            <p className="text-sm text-slate-300 mb-3">
              {session.unifiedProfile 
                ? `Profile generated on ${new Date(session.unifiedProfile.lastSynthesizedAt || '').toLocaleDateString()}. You can regenerate or view it.`
                : `You've completed ${completedCount} tests. Generate a unified profile to see patterns across all your results.`
              }
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleGenerateSynthesis}
                disabled={synthesisLoading}
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-4 py-2 rounded-md font-medium text-sm transition flex items-center gap-2"
              >
                {synthesisLoading ? (
                  <>
                    <Loader size={16} className="animate-spin" /> Generating...
                  </>
                ) : (
                  session.unifiedProfile ? 'Regenerate Profile' : 'Generate Profile'
                )}
              </button>
              {session.unifiedProfile && (
                <button
                  onClick={() => setView('SYNTHESIS')}
                  className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-md font-medium text-sm transition"
                >
                  View Profile
                </button>
              )}
            </div>
            {synthesisError && (
              <p className="text-red-400 text-xs mt-2">{synthesisError}</p>
            )}
          </div>
        )}
        
        {completedCount > 0 && (
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-md font-medium text-sm transition flex items-center justify-center gap-2"
            >
              <Download size={16} /> Export JSON
            </button>
            <button
              onClick={handleCopySummary}
              className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-md font-medium text-sm transition flex items-center justify-center gap-2"
            >
              {copySuccess ? (
                <>
                  <CheckCircle size={16} /> Copied!
                </>
              ) : (
                <>
                  <Copy size={16} /> Copy Summary
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  };

  // Render QUESTIONS view
  const renderQuestions = () => {
    if (!activeTestId || activeQuestions.length === 0) return null;
    
    const metadata = getSchemaTestMetadata(activeTestId);
    const currentQuestion = activeQuestions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / activeQuestions.length) * 100;
    const currentAnswer = getAnswerForQuestion(currentQuestion.id);
    const answeredCount = activeQuestions.reduce((count, question) => count + (isQuestionAnswered(question) ? 1 : 0), 0);
    const allAnswered = answeredCount === activeQuestions.length;
    const canComplete = allAnswered && currentQuestionIndex === activeQuestions.length - 1;
    
    return (
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-semibold text-purple-300">{metadata.label}</h3>
            <button
              onClick={handleBackToHome}
              className="text-slate-400 hover:text-slate-200 transition text-sm flex items-center gap-1"
            >
              <Home size={16} /> Save & Return
            </button>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2 mb-2">
            <div
              className="bg-purple-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-slate-400">
            Question {currentQuestionIndex + 1} of {activeQuestions.length} • {answeredCount} answered
          </p>
        </div>
        
        {/* Answered questions transcript */}
        {currentQuestionIndex > 0 && (
          <div className="max-h-48 overflow-y-auto space-y-3 bg-slate-900/30 border border-slate-700 rounded-lg p-3">
            {activeQuestions.slice(0, currentQuestionIndex).map((question, idx) => {
              const answer = getAnswerForQuestion(question.id);
              if (!answer) return null;
              return (
                <div key={question.id} className="space-y-1">
                  <div className="flex items-start gap-2">
                    <div className="bg-slate-800/70 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 text-xs">
                      Q{idx + 1}: {question.prompt}
                    </div>
                  </div>
                  <div className="flex items-start gap-2 justify-end">
                    <div className="bg-purple-900/60 border border-purple-500 text-purple-100 rounded-lg px-3 py-2 text-xs text-right">
                      {formatAnswerDisplay(question, answer)}
                    </div>
                  </div>
                  <div className="text-right">
                    <button
                      onClick={() => handleGoToQuestion(idx)}
                      className="text-[11px] text-slate-400 hover:text-white transition"
                    >
                      Edit answer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {/* Current question */}
        <div className="bg-slate-700/30 border border-slate-600 rounded-lg p-6">
          <p className="text-lg text-slate-100 mb-6">{currentQuestion.prompt}</p>
          
          {currentQuestion.responseType === 'likert-6' && currentQuestion.scale && (
            <div className="space-y-2">
              {currentQuestion.scale.map(option => {
                const score = option.score || parseInt(option.value);
                return (
                  <button
                    key={option.value}
                    onClick={() => handleAnswerQuestion(currentQuestion, { numericScore: score })}
                    className={`w-full text-left p-3 rounded-md border transition ${
                      currentAnswer?.numericScore === score
                        ? 'bg-purple-900/40 border-purple-500 text-purple-200'
                        : 'bg-slate-800/50 border-slate-600 hover:border-slate-500 text-slate-300'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.responseType === 'boolean' && (
            <div className="flex gap-3">
              {['yes', 'no'].map(option => (
                <button
                  key={option}
                  onClick={() => handleAnswerQuestion(currentQuestion, { selectedOption: option, numericScore: option === 'yes' ? 1 : 0 })}
                  className={`flex-1 text-center p-3 rounded-md border transition ${
                    currentAnswer?.selectedOption === option
                      ? 'bg-purple-900/40 border-purple-500 text-purple-200'
                      : 'bg-slate-800/50 border-slate-600 hover:border-slate-500 text-slate-300'
                  }`}
                >
                  {option === 'yes' ? 'Yes' : 'No'}
                </button>
              ))}
            </div>
          )}

          {currentQuestion.responseType === 'multi-select' && currentQuestion.scale && (
            <div className="space-y-2">
              {currentQuestion.scale.map(option => {
                const selectedValues = Array.isArray(currentAnswer?.selectedOption) ? currentAnswer.selectedOption : [];
                const isSelected = selectedValues.includes(option.value);
                return (
                  <button
                    key={option.value}
                    onClick={() => toggleMultiSelectOption(currentQuestion, option.value)}
                    className={`w-full text-left p-3 rounded-md border transition ${
                      isSelected
                        ? 'bg-purple-900/40 border-purple-500 text-purple-200'
                        : 'bg-slate-800/50 border-slate-600 hover:border-slate-500 text-slate-300'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.responseType === 'text' && (
            <textarea
              value={currentAnswer?.freeformResponse || ''}
              onChange={e => handleAnswerQuestion(currentQuestion, { freeformResponse: e.target.value })}
              rows={4}
              className="w-full bg-slate-900/40 border border-slate-600 rounded-md p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Write your reflections here..."
            />
          )}
        </div>
        
        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
            className="bg-slate-600 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 transition"
          >
            <ArrowLeft size={16} /> Previous
          </button>
          
          <div className="flex gap-2">
            {canComplete ? (
              <button
                onClick={handleCompleteTest}
                disabled={analysisLoading}
                className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 transition"
              >
                {analysisLoading ? (
                  <>
                    <Loader size={16} className="animate-spin" /> Analyzing...
                  </>
                ) : (
                  <>
                    <CheckCircle size={16} /> Complete Test
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                disabled={currentQuestionIndex === activeQuestions.length - 1 || !currentAnswer}
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 transition"
              >
                Next <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
        
        {analysisError && (
          <div className="bg-red-900/30 border border-red-700 rounded-md p-3 flex items-start gap-2">
            <AlertCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
            <p className="text-red-400 text-sm">{analysisError}</p>
          </div>
        )}
      </div>
    );
  };

  // Render ANALYSIS view
  const renderAnalysis = () => {
    if (!activeTestId) return null;
    
    const result = session.testResults?.[activeTestId];
    if (!result) {
      return (
        <div className="text-center py-12">
          <p className="text-slate-400">No analysis available. Please complete the test first.</p>
          <button
            onClick={() => setView('HOME')}
            className="mt-4 text-purple-400 hover:text-purple-300 transition"
          >
            Back to Home
          </button>
        </div>
      );
    }
    
    return (
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-2xl font-bold text-purple-300">{result.title}</h3>
            <button
              onClick={() => setView('HOME')}
              className="text-slate-400 hover:text-slate-200 transition text-sm flex items-center gap-1"
            >
              <Home size={16} /> Back to Home
            </button>
          </div>
          <div className={`inline-block px-3 py-1 rounded text-sm font-semibold ${
            result.qualitativeLevel === 'critical' ? 'bg-red-900/30 text-red-400 border border-red-700' :
            result.qualitativeLevel === 'elevated' ? 'bg-orange-900/30 text-orange-400 border border-orange-700' :
            result.qualitativeLevel === 'emerging' ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-700' :
            'bg-green-900/30 text-green-400 border border-green-700'
          }`}>
            {result.qualitativeLevel.toUpperCase()}
          </div>
        </div>
        
        {analysisError && (
          <div className="bg-red-900/30 border border-red-700 rounded-md p-3 text-sm text-red-300">
            {analysisError}
          </div>
        )}
        
        <div className="bg-slate-700/30 border border-slate-600 rounded-lg p-4">
          <p className="text-slate-200">{result.summary}</p>
        </div>
        
        <div>
          <h4 className="text-lg font-semibold text-slate-200 mb-3">Key Findings</h4>
          <ul className="space-y-2">
            {result.keyFindings.map((finding, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-300">
                <Check size={16} className="text-purple-400 mt-1 flex-shrink-0" />
                <span>{finding}</span>
              </li>
            ))}
          </ul>
        </div>
        
        {result.primarySchemas && result.primarySchemas.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-slate-200 mb-3">Primary Schemas</h4>
            <div className="space-y-2">
              {result.primarySchemas.map((schema, i) => (
                <div key={i} className={`border rounded-lg p-3 ${
                  schema.level === 'high' ? 'bg-orange-900/20 border-orange-700' :
                  schema.level === 'moderate' ? 'bg-yellow-900/20 border-yellow-700' :
                  'bg-slate-700/30 border-slate-600'
                }`}>
                  <div className="flex items-start justify-between mb-1">
                    <h6 className="font-semibold text-slate-200">{schema.schema.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h6>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800/50 text-slate-300 uppercase">
                      {schema.level}
                    </span>
                  </div>
                  {schema.narrative && <p className="text-sm text-slate-300">{schema.narrative}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {result.insightCards && result.insightCards.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-slate-200 mb-3">Insights</h4>
            <div className="grid gap-3">
              {result.insightCards.map(card => (
                <div
                  key={card.id}
                  className={`border rounded-lg p-4 ${
                    card.severity === 'urgent' ? 'bg-red-900/20 border-red-700' :
                    card.severity === 'concern' ? 'bg-orange-900/20 border-orange-700' :
                    card.severity === 'watch' ? 'bg-yellow-900/20 border-yellow-700' :
                    'bg-blue-900/20 border-blue-700'
                  }`}
                >
                  <h5 className="font-semibold text-slate-200 mb-2">{card.title}</h5>
                  <p className="text-sm text-slate-300 mb-2">{card.summary}</p>
                  {card.recommendedAction && (
                    <p className="text-xs text-slate-400 italic">→ {card.recommendedAction}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {result.recommendations && result.recommendations.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-slate-200 mb-3">Recommendations</h4>
            <div className="space-y-2">
              {result.recommendations.map(rec => (
                <div key={rec.id} className="bg-slate-700/50 border border-slate-600 rounded-lg p-3 flex items-start justify-between">
                  <div className="flex-1">
                    <h6 className="font-semibold text-purple-300">{rec.label}</h6>
                    {rec.description && <p className="text-sm text-slate-300 mt-1">{rec.description}</p>}
                    {rec.rationale && <p className="text-xs text-slate-400 mt-1 italic">{rec.rationale}</p>}
                  </div>
                  {rec.targetType === 'wizard' && onLaunchRelatedWizard && rec.targetId && (
                    <button
                      onClick={() => onLaunchRelatedWizard(rec.targetId!)}
                      className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded transition flex-shrink-0 ml-3"
                    >
                      Launch
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex gap-2">
          <button
            onClick={handleEditResponses}
            className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-md font-medium text-sm transition flex items-center justify-center gap-2"
          >
            <Edit size={16} /> Edit Responses
          </button>
          <button
            onClick={handleRetryAnalysis}
            disabled={analysisLoading}
            className="flex-1 bg-slate-600 hover:bg-slate-700 disabled:opacity-50 text-white px-4 py-2 rounded-md font-medium text-sm transition flex items-center justify-center gap-2"
          >
            {analysisLoading ? (
              <>
                <Loader size={16} className="animate-spin" /> Retrying...
              </>
            ) : (
              'Retry Analysis'
            )}
          </button>
        </div>
      </div>
    );
  };

  // Render SYNTHESIS view
  const renderSynthesis = () => {
    const profile = session.unifiedProfile;
    if (!profile) {
      return (
        <div className="text-center py-12">
          <p className="text-slate-400">No unified profile available. Complete at least 2 tests and generate a profile.</p>
          <button
            onClick={() => setView('HOME')}
            className="mt-4 text-purple-400 hover:text-purple-300 transition"
          >
            Back to Home
          </button>
        </div>
      );
    }
    
    return (
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-2xl font-bold text-purple-300">Your Unified Schema Profile</h3>
            <button
              onClick={() => setView('HOME')}
              className="text-slate-400 hover:text-slate-200 transition text-sm flex items-center gap-1"
            >
              <Home size={16} /> Back to Home
            </button>
          </div>
          <p className="text-slate-300 text-sm">
            A synthesis of patterns across all your completed tests.
          </p>
        </div>
        
        <div className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-purple-700/50 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-purple-300 mb-3">Core Themes</h4>
          <ul className="space-y-2">
            {profile.coreThemes.map((theme, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-200">
                <Lightbulb size={16} className="text-purple-400 mt-1 flex-shrink-0" />
                <span>{theme}</span>
              </li>
            ))}
          </ul>
        </div>
        
        {profile.activeSchemas.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-slate-200 mb-3">Active Schemas</h4>
            <div className="space-y-3">
              {profile.activeSchemas.map((schema, i) => (
                <div key={i} className={`border rounded-lg p-4 ${
                  schema.level === 'critical' ? 'bg-red-900/20 border-red-700' :
                  schema.level === 'elevated' ? 'bg-orange-900/20 border-orange-700' :
                  schema.level === 'emerging' ? 'bg-yellow-900/20 border-yellow-700' :
                  'bg-slate-700/30 border-slate-600'
                }`}>
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-semibold text-slate-200">{schema.schema.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h5>
                    <span className="text-xs px-2 py-1 rounded bg-slate-800/50 text-slate-300 uppercase font-semibold">
                      {schema.level}
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {schema.evidence.map((ev, j) => (
                      <li key={j} className="text-sm text-slate-300">• {ev}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {profile.copingPatterns.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-slate-200 mb-3">Coping Patterns</h4>
            <div className="grid gap-3">
              {profile.copingPatterns.map((pattern, i) => (
                <div key={i} className="bg-slate-700/30 border border-slate-600 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-semibold text-purple-300">{pattern.style.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h5>
                    <span className={`text-xs px-2 py-1 rounded font-semibold ${
                      pattern.effectiveness === 'protective' ? 'bg-green-900/30 text-green-400 border border-green-700' :
                      pattern.effectiveness === 'costly' ? 'bg-red-900/30 text-red-400 border border-red-700' :
                      'bg-yellow-900/30 text-yellow-400 border border-yellow-700'
                    }`}>
                      {pattern.effectiveness}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300">{pattern.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {profile.triggerPatterns.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-slate-200 mb-3">Trigger Patterns</h4>
            <div className="space-y-2">
              {profile.triggerPatterns.map((trigger, i) => (
                <div key={i} className="bg-slate-700/30 border border-slate-600 rounded-lg p-3">
                  <div className="flex items-start justify-between mb-1">
                    <h6 className="font-semibold text-slate-200">{trigger.trigger.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h6>
                    <span className={`text-xs px-2 py-0.5 rounded uppercase ${
                      trigger.severity === 'high' ? 'bg-red-900/30 text-red-400' :
                      trigger.severity === 'moderate' ? 'bg-orange-900/30 text-orange-400' :
                      'bg-yellow-900/30 text-yellow-400'
                    }`}>
                      {trigger.severity}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300">{trigger.pattern}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {profile.recommendedPractices.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-slate-200 mb-3">Recommended Practices</h4>
            <div className="space-y-2">
              {profile.recommendedPractices.map((practice, i) => (
                <div key={i} className="bg-slate-700/50 border border-slate-600 rounded-lg p-3">
                  <h6 className="font-semibold text-purple-300">{practice.practiceName}</h6>
                  <p className="text-sm text-slate-300 mt-1">{practice.rationale}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {profile.recommendedMindTools.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-slate-200 mb-3">Suggested Mind Tools</h4>
            <div className="space-y-2">
              {profile.recommendedMindTools.map((tool, i) => (
                <div key={i} className="bg-slate-700/50 border border-slate-600 rounded-lg p-3 flex items-start justify-between">
                  <div className="flex-1">
                    <h6 className="font-semibold text-purple-300">{tool.toolName}</h6>
                    <p className="text-sm text-slate-300 mt-1">{tool.rationale}</p>
                  </div>
                  {onLaunchRelatedWizard && (
                    <button
                      onClick={() => onLaunchRelatedWizard(tool.toolId)}
                      className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded transition flex-shrink-0 ml-3"
                    >
                      Launch
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-md font-medium text-sm flex items-center justify-center gap-2 transition"
          >
            <Download size={16} /> Export JSON
          </button>
          <button
            onClick={handleCopySummary}
            className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-md font-medium text-sm flex items-center justify-center gap-2 transition"
          >
            {copySuccess ? (
              <>
                <CheckCircle size={16} /> Copied!
              </>
            ) : (
              <>
                <Copy size={16} /> Copy Summary
              </>
            )}
          </button>
        </div>
        
        <button
          onClick={handleCompleteSession}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-3 rounded-md font-semibold text-sm transition flex items-center justify-center gap-2"
        >
          <Save size={18} /> Complete & Save Session
        </button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh]">
        <header className="p-4 border-b border-slate-700 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold font-mono text-purple-300">Schema Detective</h2>
            <p className="text-xs text-slate-400 mt-1">
              Schema Therapy Assessment & Profile Builder
            </p>
          </div>
          <button onClick={handleClose} className="text-slate-500 hover:text-slate-300 transition">
            <X size={24} />
          </button>
        </header>

        <main className="p-6 flex-grow overflow-y-auto">
          {view === 'HOME' && renderHome()}
          {view === 'QUESTIONS' && renderQuestions()}
          {view === 'ANALYSIS' && renderAnalysis()}
          {view === 'SYNTHESIS' && renderSynthesis()}
        </main>

        <footer className="p-4 border-t border-slate-700 flex justify-between items-center">
          <button
            onClick={handleClose}
            className="text-sm text-slate-400 hover:text-white transition"
          >
            Save & Exit
          </button>
          <div className="text-xs text-slate-500">
            {Object.keys(session.testResults || {}).length} of 4 tests completed
            {session.unifiedProfile && ' • Profile generated'}
          </div>
        </footer>
      </div>
    </div>
  );
}
