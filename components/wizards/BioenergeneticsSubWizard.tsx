import React, { useState, useRef, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, Clock, AlertTriangle, Check, MessageCircle, Loader } from 'lucide-react';
import { BioenergeneticsPractice, BioenergeneticsSession, ChatbotMessage } from '../../types.ts';
import { universalChatbotQueries, bioenergeneticsPractices } from '../../data/bioenergeneticsLibrary.ts';
import { generateBioenergeneticsChatbotResponse } from '../../services/bioenergeneticsChatbotService.ts';
import { getSilhouetteComponent } from '../shared/BioenergeneticsSilhouettes.tsx';

interface BioenergeneticsSubWizardProps {
  practice: BioenergeneticsPractice;
  userId: string;
  onBack: () => void;
  onSessionSave: (session: BioenergeneticsSession) => void;
  linkedInsightId?: string;
  markInsightAsAddressed?: (insightId: string, wizardName: string, sessionId: string) => void;
}

type TabType = 'explanation' | 'guided' | 'before';
type SubWizardStep = 'intro' | 'practice' | 'summary';

export default function BioenergeneticsSubWizard({
  practice,
  userId,
  onBack,
  onSessionSave,
  linkedInsightId,
  markInsightAsAddressed
}: BioenergeneticsSubWizardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('explanation');
  const [wizardStep, setWizardStep] = useState<SubWizardStep>('intro');
  const [currentPracticeStep, setCurrentPracticeStep] = useState(0);
  const [isPracticingStarted, setIsPracticingStarted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [chatMessages, setChatMessages] = useState<ChatbotMessage[]>([
    {
      role: 'bot',
      text: `Hi! I'm here to support your ${practice.name} practice. Feel free to ask questions or let me know if you need help.`,
      timestamp: Date.now()
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [sessionData, setSessionData] = useState<Partial<BioenergeneticsSession>>({
    sudsAtStart: 5,
    sudsAtEnd: 5,
    sudsMax: 5
  });
  const chatEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Timer effect
  useEffect(() => {
    if (isPracticingStarted && wizardStep === 'practice') {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [isPracticingStarted, wizardStep]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleChatSubmit = async () => {
    if (!chatInput.trim() || isChatLoading) return;

    const userMessage: ChatbotMessage = {
      role: 'user',
      text: chatInput,
      timestamp: Date.now()
    };
    setChatMessages((prev) => [...prev, userMessage]);
    const currentInput = chatInput;
    setChatInput('');
    setIsChatLoading(true);

    try {
      let streamedText = '';
      const result = await generateBioenergeneticsChatbotResponse(
        practice,
        currentInput,
        chatMessages,
        (chunk) => {  // onStreamChunk callback
          streamedText += chunk;
          // Update streaming response in real-time
          setChatMessages((prev) => {
            const lastMsg = prev[prev.length - 1];
            if (lastMsg?.role === 'bot') {
              return [
                ...prev.slice(0, -1),
                { ...lastMsg, text: streamedText }
              ];
            } else {
              return [
                ...prev,
                {
                  role: 'bot',
                  text: streamedText,
                  timestamp: Date.now()
                }
              ];
            }
          });
        },
        bioenergeneticsPractices  // Pass all practices for context
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to generate response');
      }

      // Set final response
      setChatMessages((prev) => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg?.role === 'bot') {
          return [
            ...prev.slice(0, -1),
            { ...lastMsg, text: result.text }
          ];
        } else {
          return [
            ...prev,
            {
              role: 'bot',
              text: result.text,
              timestamp: Date.now()
            }
          ];
        }
      });
    } catch (error) {
      console.error('Chatbot error:', error);
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: "I'm having trouble responding. Try asking again or continue with your practice.",
          timestamp: Date.now()
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleQuickReply = (query: string) => {
    setChatInput(query);
  };

  const handleNextStep = () => {
    if (currentPracticeStep < practice.steps.length - 1) {
      setCurrentPracticeStep((prev) => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentPracticeStep > 0) {
      setCurrentPracticeStep((prev) => prev - 1);
    }
  };

  const handleStartPractice = () => {
    setWizardStep('practice');
    setCurrentPracticeStep(0);
    setIsPracticingStarted(true);
  };

  const handleCompletePractice = () => {
    setIsPracticingStarted(false);
    if (timerRef.current) clearInterval(timerRef.current);

    const session: BioenergeneticsSession = {
      id: `sess-bio-${Date.now()}`,
      userId,
      date: new Date().toISOString(),
      practiceId: practice.id,
      practiceName: practice.name,
      completedAt: new Date().toISOString(),
      durationMinutes: Math.round(elapsedSeconds / 60),
      ...sessionData
    };

    setWizardStep('summary');
    setSessionData(session);
  };

  const handleSaveSession = async () => {
    const session: BioenergeneticsSession = {
      id: `sess-bio-${Date.now()}`,
      userId,
      date: new Date().toISOString(),
      practiceId: practice.id,
      practiceName: practice.name,
      completedAt: new Date().toISOString(),
      durationMinutes: Math.round(elapsedSeconds / 60),
      linkedInsightId, // Link to Intelligence Hub insight if provided
      ...(sessionData as BioenergeneticsSession)
    };

    // Mark insight as addressed if linked to Intelligence Hub
    if (linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(linkedInsightId, 'Bioenergetics & Breathing', session.id);
    }

    onSessionSave(session);
    onBack();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden border border-slate-700/80 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-700/80 p-6 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="text-slate-400 hover:text-slate-200 transition p-2 -ml-2"
              aria-label="Back"
            >
              <ChevronLeft size={24} />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-slate-100 font-mono">{practice.name}</h2>
              <p className="text-sm text-slate-400 mt-1">{practice.intention}</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="text-slate-400 hover:text-slate-200 transition p-2"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Content Area (70%) */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Tabs */}
            {wizardStep !== 'summary' && (
              <div className="flex border-b border-slate-700/80 bg-slate-800/30 flex-shrink-0">
                {['explanation', 'guided', 'before'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as TabType)}
                    className={`flex-1 px-4 py-3 font-semibold text-sm transition ${
                      activeTab === tab
                        ? 'text-accent border-b-2 border-accent'
                        : 'text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    {tab === 'explanation' && 'Explanation'}
                    {tab === 'guided' && 'Guided Practice'}
                    {tab === 'before' && 'Before You Start'}
                  </button>
                ))}
              </div>
            )}

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8">
              {/* EXPLANATION TAB */}
              {activeTab === 'explanation' && wizardStep === 'intro' && (
                <div className="space-y-6 max-w-2xl">
                  <div>
                    <h3 className="text-2xl font-bold text-slate-100 mb-4">Overview</h3>
                    <p className="text-slate-300 leading-relaxed mb-4">{practice.explanation.overview}</p>
                  </div>

                  {/* Practice Silhouette */}
                  <div className="bg-slate-800/30 border border-slate-700/60 rounded-lg p-6 flex justify-center">
                    {React.createElement(getSilhouetteComponent(practice.id), {
                      size: 160,
                      className: 'text-teal-400'
                    })}
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold text-slate-100 mb-4">How It Works</h3>
                    <p className="text-slate-300 leading-relaxed mb-4">{practice.explanation.mechanism}</p>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-100 mb-3">Benefits</h3>
                    <ul className="space-y-2">
                      {practice.explanation.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <Check size={20} className="text-accent flex-shrink-0 mt-0.5" />
                          <span className="text-slate-300">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-800/40 border border-slate-700/60 rounded-lg p-4 mt-6">
                    <p className="text-sm text-slate-400">
                      <strong className="text-slate-300">When to use: </strong>
                      {practice.explanation.whenToUse}
                    </p>
                  </div>

                  <button
                    onClick={handleStartPractice}
                    className="w-full bg-gradient-to-r from-accent to-accent/80 hover:from-accent hover:to-accent text-slate-900 font-bold py-3 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-accent/50 mt-8"
                  >
                    Ready to Start?
                  </button>
                </div>
              )}

              {/* GUIDED PRACTICE TAB */}
              {activeTab === 'guided' && (wizardStep === 'intro' || wizardStep === 'practice') && (
                <div className="space-y-6 max-w-2xl">
                  {wizardStep === 'intro' ? (
                    <div className="text-center space-y-6">
                      <p className="text-slate-300 text-lg">
                        This practice has {practice.steps.length} steps and takes {practice.duration.min}-
                        {practice.duration.max} minutes.
                      </p>
                      <button
                        onClick={handleStartPractice}
                        className="bg-gradient-to-r from-accent to-accent/80 hover:from-accent hover:to-accent text-slate-900 font-bold py-3 px-8 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-accent/50"
                      >
                        Begin Practice
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Step Counter & Timer */}
                      <div className="flex items-center justify-between bg-slate-800/40 rounded-lg p-4 border border-slate-700/60">
                        <div className="text-sm font-semibold text-slate-300">
                          Step {currentPracticeStep + 1} of {practice.steps.length}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <Clock size={16} />
                          <span>{formatTime(elapsedSeconds)}</span>
                        </div>
                      </div>

                      {/* Current Step */}
                      {practice.steps[currentPracticeStep] && (
                        <div className="space-y-4">
                          <div>
                            <h4 className="text-2xl font-bold text-slate-100 mb-2">
                              {practice.steps[currentPracticeStep].title}
                            </h4>
                            <p className="text-slate-300 leading-relaxed mb-4">
                              {practice.steps[currentPracticeStep].instructions}
                            </p>
                            {practice.steps[currentPracticeStep].duration && (
                              <p className="text-sm text-slate-400 mb-4">
                                Duration: {practice.steps[currentPracticeStep].duration}
                              </p>
                            )}
                          </div>

                          {/* Step Silhouette Visualization */}
                          <div className="bg-slate-800/30 border border-slate-700/60 rounded-lg p-6 flex justify-center">
                            {React.createElement(getSilhouetteComponent(practice.id), {
                              size: 140,
                              className: 'text-cyan-400'
                            })}
                          </div>

                          {/* Cues */}
                          <div className="bg-teal-900/20 border border-teal-700/40 rounded-lg p-4">
                            <h5 className="font-semibold text-teal-300 mb-3">Body Cues</h5>
                            <ul className="space-y-2">
                              {practice.steps[currentPracticeStep].cues.map((cue, idx) => (
                                <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                                  <span className="text-teal-400 font-bold">•</span>
                                  {cue}
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Safety Note */}
                          {practice.steps[currentPracticeStep].safety && (
                            <div className="bg-yellow-900/20 border border-yellow-700/40 rounded-lg p-4 flex items-start gap-3">
                              <AlertTriangle size={20} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-slate-300">
                                {practice.steps[currentPracticeStep].safety}
                              </p>
                            </div>
                          )}

                          {/* Modification */}
                          {practice.steps[currentPracticeStep].ifModified && (
                            <div className="bg-blue-900/20 border border-blue-700/40 rounded-lg p-4">
                              <h5 className="font-semibold text-blue-300 mb-2">If Needed</h5>
                              <p className="text-sm text-slate-300">
                                {practice.steps[currentPracticeStep].ifModified}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Controls */}
                      <div className="flex gap-3 pt-6 border-t border-slate-700/60">
                        <button
                          onClick={handlePrevStep}
                          disabled={currentPracticeStep === 0}
                          className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-slate-300 rounded-lg transition"
                        >
                          <ChevronLeft size={18} />
                          Previous
                        </button>
                        <button
                          onClick={handleNextStep}
                          disabled={currentPracticeStep === practice.steps.length - 1}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-slate-300 rounded-lg transition"
                        >
                          Next
                          <ChevronRight size={18} />
                        </button>
                        {currentPracticeStep === practice.steps.length - 1 && (
                          <button
                            onClick={handleCompletePractice}
                            className="flex-1 bg-gradient-to-r from-accent to-accent/80 hover:from-accent hover:to-accent text-slate-900 font-bold py-2 rounded-lg transition-all duration-200"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* BEFORE YOU START TAB */}
              {activeTab === 'before' && wizardStep === 'intro' && (
                <div className="space-y-6 max-w-2xl">
                  <div>
                    <h3 className="text-2xl font-bold text-slate-100 mb-4">Safety Checklist</h3>
                    <div className="space-y-3">
                      {[
                        "You're not in acute crisis or severe dissociation",
                        "You're not pregnant (unless practice is explicitly safe)",
                        "You don't have uncontrolled high blood pressure",
                        "No sharp injuries or recent surgery affecting this area",
                        'You have read the contraindications below'
                      ].map((item, idx) => (
                        <label key={idx} className="flex items-center gap-3 cursor-pointer">
                          <input type="checkbox" className="w-5 h-5 rounded" defaultChecked />
                          <span className="text-slate-300">{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-100 mb-3 flex items-center gap-2">
                      <AlertTriangle size={20} className="text-red-400" />
                      Contraindications
                    </h3>
                    <ul className="space-y-2">
                      {practice.contraindications.map((item, idx) => (
                        <li key={idx} className="text-slate-300 flex items-start gap-2">
                          <span className="text-red-400 font-bold">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-100 mb-3">Safety Notes</h3>
                    <ul className="space-y-2">
                      {practice.safetyNotes.map((item, idx) => (
                        <li key={idx} className="text-slate-300 flex items-start gap-2">
                          <span className="text-yellow-400 font-bold">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-800/40 border border-slate-700/60 rounded-lg p-4">
                    <p className="text-sm text-slate-400">
                      <strong className="text-slate-300">Evidence Level: </strong>
                      {practice.evidenceLevel}
                    </p>
                  </div>
                </div>
              )}

              {/* SUMMARY SCREEN */}
              {wizardStep === 'summary' && (
                <div className="space-y-6 max-w-2xl">
                  <div className="text-center">
                    <h3 className="text-3xl font-bold text-accent mb-4">Practice Complete!</h3>
                    <p className="text-slate-300 text-lg mb-8">
                      You completed {practice.name} in {formatTime(elapsedSeconds)}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">
                        What did you set as your intention?
                      </label>
                      <input
                        type="text"
                        value={sessionData.intentionSet || ''}
                        onChange={(e) =>
                          setSessionData((prev) => ({ ...prev, intentionSet: e.target.value }))
                        }
                        placeholder="e.g., Release chest armor"
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">
                        What sensations did you notice?
                      </label>
                      <textarea
                        value={sessionData.userNotes || ''}
                        onChange={(e) =>
                          setSessionData((prev) => ({ ...prev, userNotes: e.target.value }))
                        }
                        placeholder="e.g., Trembling in legs, warmth in chest..."
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-accent h-24"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                          Distress before (0-10)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={sessionData.sudsAtStart || 5}
                          onChange={(e) =>
                            setSessionData((prev) => ({
                              ...prev,
                              sudsAtStart: parseInt(e.target.value)
                            }))
                          }
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:border-accent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                          Distress after (0-10)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={sessionData.sudsAtEnd || 5}
                          onChange={(e) =>
                            setSessionData((prev) => ({
                              ...prev,
                              sudsAtEnd: parseInt(e.target.value)
                            }))
                          }
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:border-accent"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sessionData.vibrationObserved || false}
                        onChange={(e) =>
                          setSessionData((prev) => ({
                            ...prev,
                            vibrationObserved: e.target.checked
                          }))
                        }
                      />
                      <span className="text-slate-300">I noticed trembling or vibration</span>
                    </label>
                  </div>

                  <div className="flex gap-3 pt-6 border-t border-slate-700/60">
                    <button
                      onClick={onBack}
                      className="flex-1 px-4 py-3 bg-slate-800/50 hover:bg-slate-800 text-slate-300 font-semibold rounded-lg transition"
                    >
                      Back to Menu
                    </button>
                    <button
                      onClick={handleSaveSession}
                      className="flex-1 bg-gradient-to-r from-accent to-accent/80 hover:from-accent hover:to-accent text-slate-900 font-bold py-3 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-accent/50"
                    >
                      Save Session
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Chatbot Sidebar (30%) */}
          <div className="w-full sm:w-96 border-l border-slate-700/80 bg-slate-800/50 flex flex-col hidden sm:flex">
            {/* Chatbot Header */}
            <div className="border-b border-slate-700/80 p-4 flex items-center gap-2 flex-shrink-0">
              <MessageCircle size={20} className="text-teal-400" />
              <h4 className="font-bold text-slate-100">Practice Support</h4>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'bot' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-xs rounded-lg px-4 py-2 text-sm ${
                      msg.role === 'bot'
                        ? 'bg-slate-700 text-slate-100'
                        : 'bg-accent/30 text-slate-100 border border-accent/50'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Replies */}
            {chatMessages.length <= 1 && (
              <div className="border-t border-slate-700/80 p-3 space-y-2 flex-shrink-0">
                <p className="text-xs text-slate-400 font-semibold mb-2">Quick Questions</p>
                {universalChatbotQueries.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickReply(query.text)}
                    className="w-full text-left text-xs bg-slate-700/50 hover:bg-slate-700 text-slate-300 rounded px-3 py-2 transition"
                  >
                    {query.icon} {query.text}
                  </button>
                ))}
              </div>
            )}

            {/* Chat Input */}
            <div className="border-t border-slate-700/80 p-3 flex-shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !isChatLoading) {
                      e.preventDefault();
                      handleChatSubmit();
                    }
                  }}
                  placeholder="Ask..."
                  disabled={isChatLoading}
                  className="flex-1 bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-accent disabled:opacity-50"
                />
                <button
                  onClick={handleChatSubmit}
                  disabled={isChatLoading}
                  className="bg-accent hover:bg-accent/90 disabled:bg-slate-600 text-slate-900 font-semibold px-3 py-2 rounded transition flex items-center gap-1"
                >
                  {isChatLoading ? (
                    <Loader size={16} className="animate-spin" />
                  ) : (
                    'Send'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
