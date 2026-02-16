import React, { useState, useEffect, useRef } from 'react';
import { AttachmentAssessmentSession, IntegratedInsight } from '../../types.ts';
import { attachmentQuestions, calculateAttachmentScores, determineAttachmentStyle, getScoreLabel } from '../../data/attachmentAssessment.ts';
import { X, ChevronLeft, ChevronRight, Heart, MessageCircle, Loader, Send } from 'lucide-react';
import * as ragService from '../../services/ragService.ts';
import { getAttachmentExplorationResponse } from '../../services/aiService.ts';
import { StorageManager } from '../../.claude/lib/storageManager';

interface AttachmentAssessmentWizardProps {
  onClose: () => void;
  onComplete: (session: AttachmentAssessmentSession) => void;
  userId: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
}

type WizardStep = 'intro' | 'questions' | 'results' | 'explore';

interface ChatMessage {
  role: 'user' | 'bot';
  text: string;
}

export default function AttachmentAssessmentWizard({ onClose, onComplete, userId, insightContext, markInsightAsAddressed }: AttachmentAssessmentWizardProps) {
  const [step, setStep] = useState<WizardStep>('intro');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [ragSyncing, setRagSyncing] = useState(false);
  const [completedSession, setCompletedSession] = useState<AttachmentAssessmentSession | null>(null);

  // AI Exploration Chat state (Phase 3: AI Deepening)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load draft from localStorage on mount
  useEffect(() => {
    const savedDraft = StorageManager.getUntyped('aura-draft-attachment');
    if (savedDraft) {
      try {
        const { step: savedStep, currentQuestion: savedQuestion, answers: savedAnswers } = savedDraft as any;
        setStep(savedStep || 'intro');
        setCurrentQuestion(savedQuestion || 0);
        setAnswers(savedAnswers || {});
      } catch (e) {
        console.warn('[AttachmentAssessment] Failed to parse saved draft', e);
      }
    }
  }, []);

  // Save draft to localStorage on change
  useEffect(() => {
    if (step === 'questions') {
      StorageManager.setUntyped('aura-draft-attachment', {
        step,
        currentQuestion,
        answers,
        lastUpdated: new Date().toISOString()
      });
    }
  }, [step, currentQuestion, answers]);

  useEffect(() => {
    // Scroll to top when modal opens to ensure it's visible
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Prevent body scroll while modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [step]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const totalQuestions = attachmentQuestions.length;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  const handleAnswer = (score: number) => {
    const questionId = attachmentQuestions[currentQuestion].id;
    setAnswers(prev => ({ ...prev, [questionId]: score }));

    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      // Complete assessment
      completeAssessment();
    }
  };

  const completeAssessment = () => {
    const scores = calculateAttachmentScores(answers);
    const result = determineAttachmentStyle(scores);

    const session: AttachmentAssessmentSession = {
      id: `attachment-${Date.now()}`,
      date: new Date().toISOString(),
      answers,
      scores,
      style: result.style,
      assessedStyle: result.style, // For sessionSummarizer compatibility
      description: result.description,
      linkedInsightId: insightContext?.id, // Link to Intelligence Hub insight
    };

    // Clear draft on completion
    StorageManager.delete('aura-draft-attachment');

    setCompletedSession(session);
    // DON'T call onComplete yet - let user view results first
    handleCompleteWithRAG(session);

    // Mark insight as addressed in Intelligence Hub
    if (session.linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(session.linkedInsightId, 'Attachment Assessment', session.id);
    }

    setStep('results');
  };

  const handleClose = () => {
    // Call onComplete when user is actually closing (after viewing results)
    if (completedSession) {
      onComplete(completedSession);
    }
    onClose();
  };

  const handleCompleteWithRAG = async (session: AttachmentAssessmentSession) => {
    setRagSyncing(true);
    try {
      // Generate RAG insights
      const insights = await ragService.generateSessionInsights(userId, {
        attachmentStyle: session.style,
        scores: session.scores,
        answerCount: Object.keys(session.answers).length,
      }, 'attachment_assessment');

      // Sync the completed session to backend
      await ragService.syncUserSession(userId, {
        sessionId: session.id,
        userId: userId,
        type: 'attachment_assessment',
        content: {
          scores: session.scores,
          style: session.style,
        },
        insights: insights.metadata?.insights || [],
        createdAt: new Date().toISOString(),
      });

      console.log('[AttachmentAssessmentWizard] Session synced and indexed');
    } catch (err) {
      console.error('[AttachmentAssessmentWizard] RAG sync error:', err);
      // Don't block completion if RAG fails
    } finally {
      setRagSyncing(false);
    }
  };

  // AI Exploration Chat Handler
  const handleChatSubmit = async () => {
    if (!chatInput.trim() || isAiLoading || !completedSession) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsAiLoading(true);

    try {
      const response = await getAttachmentExplorationResponse(
        chatMessages,
        userMessage,
        completedSession.style,
        completedSession.scores
      );

      setChatMessages(prev => [...prev, { role: 'bot', text: response.message }]);
    } catch (error) {
      console.error('[AttachmentExplore] AI response error:', error);
      setChatMessages(prev => [...prev, {
        role: 'bot',
        text: "I'm having trouble connecting right now. Your attachment patterns are valid and worth exploring. Would you like to try asking again?"
      }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleStartExploration = () => {
    // Initialize with a welcoming AI message
    setChatMessages([{
      role: 'bot',
      text: `I'd love to help you explore your ${completedSession?.style} attachment pattern. This pattern developed for good reasons—it was your nervous system's adaptive response to your early environment. What aspect of your results are you most curious about? Or would you like me to share more about what this pattern typically means in relationships?`
    }]);
    setStep('explore');
  };

  if (step === 'intro') {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-0 sm:p-4 overflow-y-auto">
        <div className="bg-neutral-900 border-x sm:border border-neutral-700 rounded-none sm:rounded-lg max-w-2xl w-full h-full sm:h-auto max-h-full sm:max-h-[90vh] p-4 sm:p-8 space-y-4 sm:space-y-6 overflow-y-auto my-auto">
          <div className="flex justify-between items-start gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <Heart className="text-red-500 flex-shrink-0" size={24} />
              <h1 className="text-xl sm:text-3xl font-bold text-slate-100 truncate">Attachment Assessment</h1>
            </div>
            <button onClick={handleClose} className="text-slate-400 hover:text-slate-200 flex-shrink-0">
              <X size={20} className="sm:w-6 sm:h-6" />
            </button>
          </div>

          <div className="space-y-3 sm:space-y-4 text-slate-300">
            <p className="text-sm sm:text-base">
              This 30-question assessment helps you understand your attachment patterns in relationships.
              Attachment theory describes how we connect, seek support, and manage emotions with romantic partners.
            </p>

            <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 sm:p-4 space-y-2 sm:space-y-3">
              <h3 className="font-semibold text-slate-100 text-sm sm:text-base">What you'll discover:</h3>
              <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                <li>✓ Your primary attachment style (Secure, Anxious, Avoidant, or Fearful)</li>
                <li>✓ Your anxiety and avoidance scores</li>
                <li>✓ Personalized practices to support your attachment healing</li>
                <li>✓ AI-guided exploration of your patterns <span className="text-purple-400 text-xs font-semibold">NEW</span></li>
              </ul>
            </div>

            <p className="text-xs sm:text-sm text-slate-400">
              Takes about 5-7 minutes. Answer based on how you typically feel in romantic relationships.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              onClick={handleClose}
              className="flex-1 px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-slate-200 hover:border-neutral-600 transition text-sm sm:text-base"
            >
              Cancel
            </button>
            <button
              onClick={() => setStep('questions')}
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-500 transition shadow-lg text-sm sm:text-base"
            >
              Start Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'questions') {
    const question = attachmentQuestions[currentQuestion];

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-0 sm:p-4 overflow-y-auto">
        <div className="bg-neutral-900 border-x sm:border border-neutral-700 rounded-none sm:rounded-lg max-w-2xl w-full h-full sm:h-auto max-h-full sm:max-h-[90vh] p-4 sm:p-8 space-y-4 sm:space-y-6 overflow-y-auto my-auto">
          {/* Header */}
          <div className="flex justify-between items-start gap-2">
            <div className="text-xs sm:text-sm text-slate-400">
              Question {currentQuestion + 1} of {totalQuestions}
            </div>
            <button onClick={handleClose} className="text-slate-400 hover:text-slate-200 flex-shrink-0">
              <X size={20} className="sm:w-6 sm:h-6" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
            <div className="bg-accent h-full transition-all" style={{ width: `${progress}%` }} />
          </div>

          {/* Question */}
          <div className="space-y-4 sm:space-y-6">
            <h2 className="text-base sm:text-xl font-semibold text-slate-100 leading-relaxed">
              {question.question}
            </h2>

            {/* Response Scale */}
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-[10px] sm:text-xs text-slate-400 px-1">
                <span>Strongly Disagree</span>
                <span className="hidden sm:inline">Neutral</span>
                <span>Strongly Agree</span>
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map(score => (
                  <button
                    key={score}
                    onClick={() => handleAnswer(score)}
                    className={`py-2 sm:py-3 px-1 sm:px-2 rounded-lg font-semibold text-xs sm:text-sm transition-all ${answers[question.id] === score
                      ? 'bg-purple-600 text-white shadow-lg'
                      : 'bg-neutral-800 border border-neutral-700 text-slate-300 hover:border-purple-500/50'
                      }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
              className="px-3 sm:px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-slate-200 hover:border-neutral-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
            >
              <ChevronLeft size={16} className="sm:w-5 sm:h-5" /> <span className="hidden sm:inline">Back</span>
            </button>

            <div className="flex-1" />

            {answers[question.id] && (
              <button
                onClick={() => handleAnswer(answers[question.id])}
                className="px-4 sm:px-6 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-500 transition flex items-center gap-1 sm:gap-2 shadow-lg text-sm sm:text-base"
              >
                {currentQuestion === totalQuestions - 1 ? 'Complete' : 'Next'} <ChevronRight size={16} className="sm:w-5 sm:h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (step === 'results') {
    // Use completedSession if available, otherwise calculate from answers (fallback for async state)
    const scores = completedSession?.scores ?? calculateAttachmentScores(answers);
    const result = determineAttachmentStyle(scores);

    const styleColors = {
      secure: 'from-green-900 to-emerald-900',
      anxious: 'from-orange-900 to-yellow-900',
      avoidant: 'from-blue-900 to-cyan-900',
      fearful: 'from-red-900 to-pink-900',
    };

    const styleEmojis = {
      secure: '🌱',
      anxious: '🌊',
      avoidant: '🏔️',
      fearful: '⛈️',
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-0 sm:p-4 overflow-y-auto">
        <div className="bg-neutral-900 border-x sm:border border-neutral-700 rounded-none sm:rounded-lg max-w-2xl w-full h-full sm:h-auto max-h-full sm:max-h-[90vh] p-4 sm:p-8 space-y-4 sm:space-y-6 overflow-y-auto my-auto">
          {/* Close Button */}
          <div className="flex justify-end">
            <button onClick={handleClose} className="text-slate-400 hover:text-slate-200">
              <X size={20} className="sm:w-6 sm:h-6" />
            </button>
          </div>

          {/* Results Header */}
          <div className={`bg-gradient-to-br ${styleColors[result.style]} rounded-lg p-4 sm:p-6 text-center space-y-2 sm:space-y-3`}>
            <div className="text-4xl sm:text-5xl">{styleEmojis[result.style]}</div>
            <h2 className="text-xl sm:text-3xl font-bold text-slate-100">
              {result.style === 'secure' && 'Secure Attachment'}
              {result.style === 'anxious' && 'Anxious-Preoccupied'}
              {result.style === 'avoidant' && 'Dismissive-Avoidant'}
              {result.style === 'fearful' && 'Fearful-Avoidant'}
            </h2>
            <p className="text-slate-200 text-xs sm:text-sm font-semibold">
              Anxiety: {scores.anxiety.toFixed(1)} ({getScoreLabel(scores.anxiety)})
            </p>
            <p className="text-slate-200 text-xs sm:text-sm font-semibold">
              Avoidance: {scores.avoidance.toFixed(1)} ({getScoreLabel(scores.avoidance)})
            </p>
          </div>

          {/* Description */}
          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 sm:p-4">
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">{result.description}</p>
          </div>

          {/* Score Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 sm:p-4 space-y-1.5 sm:space-y-2">
              <p className="text-xs font-semibold text-orange-300 uppercase tracking-wide">Attachment Anxiety</p>
              <p className="text-xl sm:text-2xl font-bold text-slate-100">{scores.anxiety.toFixed(2)}</p>
              <p className="text-xs text-slate-400">
                {scores.anxiety < 3.5
                  ? 'You feel relatively secure in relationships'
                  : 'You tend to worry about relationships'}
              </p>
            </div>

            <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 sm:p-4 space-y-1.5 sm:space-y-2">
              <p className="text-xs font-semibold text-blue-300 uppercase tracking-wide">Attachment Avoidance</p>
              <p className="text-xl sm:text-2xl font-bold text-slate-100">{scores.avoidance.toFixed(2)}</p>
              <p className="text-xs text-slate-400">
                {scores.avoidance < 3.5
                  ? 'You\'re comfortable with closeness'
                  : 'You prefer distance and independence'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 sm:space-y-3">
            {/* AI Exploration Button */}
            <button
              onClick={handleStartExploration}
              className="w-full px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-purple-500 hover:to-indigo-500 transition shadow-lg flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <MessageCircle size={18} className="sm:w-5 sm:h-5" />
              Explore My Results with AI Coach
            </button>

            <button
              onClick={handleClose}
              className="w-full px-4 sm:px-6 py-2.5 sm:py-3 bg-neutral-800 border border-neutral-700 text-slate-200 rounded-lg font-semibold hover:border-neutral-600 transition text-sm sm:text-base"
            >
              View Recommended Practices
            </button>
          </div>
        </div>
      </div>
    );
  }

  // AI Exploration Chat Step (Phase 3: AI Deepening)
  if (step === 'explore' && completedSession) {
    const result = determineAttachmentStyle(completedSession.scores);

    const styleColors = {
      secure: 'border-green-500/30',
      anxious: 'border-orange-500/30',
      avoidant: 'border-blue-500/30',
      fearful: 'border-red-500/30',
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-0 sm:p-4 overflow-y-auto">
        <div className="bg-neutral-900 border-x sm:border border-neutral-700 rounded-none sm:rounded-lg max-w-2xl w-full h-full sm:h-[85vh] flex flex-col my-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-3 sm:p-4 border-b border-neutral-800 gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className={`p-1.5 sm:p-2 rounded-lg bg-neutral-800 border ${styleColors[result.style]} flex-shrink-0`}>
                <Heart className="text-red-400" size={18} />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-lg font-semibold text-slate-100 truncate">Explore Your Attachment Style</h2>
                <p className="text-xs text-slate-500 hidden sm:block">AI-guided conversation about your patterns</p>
              </div>
            </div>
            <button onClick={handleClose} className="text-slate-400 hover:text-slate-200 flex-shrink-0">
              <X size={20} className="sm:w-6 sm:h-6" />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 sm:px-4 py-2 sm:py-3 ${msg.role === 'user'
                    ? 'bg-purple-600 text-white'
                    : 'bg-neutral-800 border border-neutral-700 text-slate-200'
                    }`}
                >
                  <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}

            {isAiLoading && (
              <div className="flex justify-start">
                <div className="bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 flex items-center gap-2">
                  <Loader className="animate-spin text-purple-400" size={16} />
                  <span className="text-sm text-slate-400">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-3 sm:p-4 border-t border-neutral-800">
            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleChatSubmit()}
                placeholder="Ask about your attachment pattern..."
                className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
                disabled={isAiLoading}
              />
              <button
                onClick={handleChatSubmit}
                disabled={isAiLoading || !chatInput.trim()}
                className="px-3 sm:px-4 py-2 sm:py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition flex-shrink-0"
              >
                <Send size={18} className="sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Quick Suggestions */}
            {chatMessages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-2 sm:mt-3">
                {[
                  "What caused this pattern?",
                  "How does this affect relationships?",
                  "How can I become more secure?"
                ].map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setChatInput(suggestion);
                    }}
                    className="text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-1.5 bg-neutral-800 border border-neutral-700 rounded-full text-slate-400 hover:text-slate-200 hover:border-neutral-600 transition"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-3 sm:p-4 border-t border-neutral-800 flex gap-2">
            <button
              onClick={() => setStep('results')}
              className="flex-1 px-3 sm:px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-slate-300 hover:border-neutral-600 transition text-xs sm:text-sm"
            >
              Back to Results
            </button>
            <button
              onClick={handleClose}
              className="flex-1 px-3 sm:px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-500 transition text-xs sm:text-sm"
            >
              View Practices
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
