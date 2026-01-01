import React, { useState, useRef, useEffect } from 'react';
import { 
  X, ChevronRight, ChevronLeft, Clock, AlertTriangle, Check, 
  MessageCircle, Loader, Maximize2, Minimize2, ArrowLeft, 
  Play, RotateCcw, Save, Shield
} from 'lucide-react';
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
  
  // View States
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);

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
  }, [chatMessages, isMobileChatOpen]);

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
          setChatMessages((prev) => {
            if (prev.length === 0) {
              return [
                {
                  role: 'bot',
                  text: streamedText,
                  timestamp: Date.now()
                }
              ];
            }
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
        bioenergeneticsPractices
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to generate response');
      }

      // Ensure final state is consistent
      setChatMessages((prev) => {
        if (prev.length === 0) return prev;
        const lastMsg = prev[prev.length - 1];
        if (lastMsg?.role === 'bot') {
            // If the streamed text is incomplete or slightly different, use final result
            return [
              ...prev.slice(0, -1),
              { ...lastMsg, text: result.text }
            ];
        }
        return prev;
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
    setActiveTab('guided');
    setCurrentPracticeStep(0);
    setIsPracticingStarted(true);
    if (window.innerWidth < 640) {
      setIsFocusMode(true); // Auto focus on mobile
    }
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
    setIsFocusMode(false);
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
      linkedInsightId,
      ...(sessionData as BioenergeneticsSession)
    };

    if (linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(linkedInsightId, 'Bioenergetics & Breathing', session.id);
    }

    onSessionSave(session);
    onBack();
  };

  return (
    <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-sm animate-fade-in flex items-center justify-center z-50 p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-neutral-900 rounded-none sm:rounded-2xl w-full h-full sm:h-[90vh] sm:max-w-7xl overflow-hidden border-0 sm:border border-neutral-700/80 shadow-2xl flex flex-col relative">
        
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 border-b border-neutral-700/50 p-4 sm:p-6 flex-shrink-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-neutral-800 rounded-full -ml-2"
              aria-label="Back"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-100">{practice.name}</h2>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${
                   practice.difficulty === 'Beginner' ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300' :
                   practice.difficulty === 'Intermediate' ? 'bg-amber-500/20 border-amber-500/30 text-amber-300' :
                   'bg-rose-500/20 border-rose-500/30 text-rose-300'
                }`}>
                  {practice.difficulty}
                </span>
                <span className="text-xs text-slate-400 hidden sm:inline">{practice.intention}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {wizardStep === 'practice' && (
              <button 
                onClick={() => setIsFocusMode(!isFocusMode)}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-neutral-800 text-slate-300 rounded-lg hover:bg-neutral-700 transition-colors border border-neutral-700"
              >
                {isFocusMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                {isFocusMode ? 'Exit Focus' : 'Focus Mode'}
              </button>
            )}
            
            {/* Mobile Chat Toggle */}
            <button 
              onClick={() => setIsMobileChatOpen(!isMobileChatOpen)}
              className="sm:hidden p-2 text-slate-300 hover:text-white hover:bg-neutral-800 rounded-full relative"
            >
              <MessageCircle size={24} />
              {chatMessages.length > 1 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-accent rounded-full border-2 border-slate-900" />
              )}
            </button>

            <button
              onClick={onBack}
              className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-neutral-800 rounded-full"
              aria-label="Close"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Main Layout */}
        <div className="flex flex-1 overflow-hidden relative">
          
          {/* Content Area */}
          <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${isFocusMode ? 'w-full' : 'w-full sm:w-[65%] lg:w-[70%]'}`}>
            
            {/* Navigation Tabs */}
            {wizardStep !== 'summary' && (
              <div className="flex border-b border-neutral-700/50 bg-neutral-900/50 flex-shrink-0 overflow-x-auto">
                {['explanation', 'before', 'guided'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as TabType)}
                    className={`flex-1 min-w-[100px] px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap relative ${
                      activeTab === tab
                        ? 'text-accent'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab === 'explanation' && 'Overview'}
                    {tab === 'guided' && 'Guided Practice'}
                    {tab === 'before' && 'Safety Check'}
                    {activeTab === tab && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 custom-scrollbar">
              
              {/* === EXPLANATION TAB === */}
              {activeTab === 'explanation' && wizardStep !== 'summary' && (
                <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
                  {/* Hero Section */}
                  <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                    <div className="flex-1 space-y-4">
                      <h3 className="text-2xl font-bold text-white">Understanding the Practice</h3>
                      <p className="text-slate-300 leading-relaxed text-lg">
                        {practice.explanation.overview}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {practice.explanation.benefits.slice(0, 3).map((benefit, idx) => (
                          <span key={idx} className="bg-neutral-800/60 border border-neutral-700/50 rounded-full px-3 py-1 text-xs text-slate-300 flex items-center gap-1.5">
                            <Check size={12} className="text-accent" /> {benefit}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 border border-neutral-700/50 rounded-2xl p-6 flex justify-center shadow-lg w-full md:w-auto">
                      {React.createElement(getSilhouetteComponent(practice.id), {
                        size: 140,
                        className: 'text-accent drop-shadow-glow'
                      })}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-neutral-800/30 border border-neutral-700/50 rounded-xl p-5">
                      <h4 className="font-semibold text-slate-200 mb-3 flex items-center gap-2">
                        <Clock size={18} className="text-sky-400" /> 
                        Mechanism
                      </h4>
                      <p className="text-slate-400 text-sm leading-relaxed">
                        {practice.explanation.mechanism}
                      </p>
                    </div>
                    <div className="bg-neutral-800/30 border border-neutral-700/50 rounded-xl p-5">
                      <h4 className="font-semibold text-slate-200 mb-3 flex items-center gap-2">
                        <Clock size={18} className="text-amber-400" /> 
                        When to Use
                      </h4>
                      <p className="text-slate-400 text-sm leading-relaxed">
                        {practice.explanation.whenToUse}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-center pt-4">
                    <button
                      onClick={() => setActiveTab('before')}
                      className="group flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white font-semibold py-3 px-8 rounded-xl transition-all border border-neutral-700"
                    >
                      Next: Safety Check <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              )}

              {/* === BEFORE YOU START TAB === */}
              {activeTab === 'before' && wizardStep !== 'summary' && (
                <div className="space-y-8 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <div className="bg-rose-950/20 border border-rose-500/20 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-rose-200 mb-4 flex items-center gap-2">
                      <AlertTriangle size={20} className="text-rose-400" />
                      Contraindications
                    </h3>
                    <ul className="space-y-2">
                      {practice.contraindications.map((item, idx) => (
                        <li key={idx} className="text-rose-100/80 text-sm flex items-start gap-2">
                          <span className="text-rose-400 font-bold">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-slate-100 mb-4 flex items-center gap-2">
                      <Shield size={20} className="text-emerald-400" /> Safety Checklist
                    </h3>
                    <div className="space-y-3 bg-neutral-800/30 p-6 rounded-xl border border-neutral-700/50">
                      {[
                        "You're not in acute crisis or severe dissociation",
                        "You're not pregnant (unless practice is explicitly safe)",
                        "No sharp injuries or recent surgery affecting this area",
                        'You have read the contraindications above'
                      ].map((item, idx) => (
                        <label key={idx} className="flex items-start gap-3 cursor-pointer group">
                          <div className="relative flex items-center mt-0.5">
                            <input type="checkbox" className="peer w-5 h-5 rounded border-neutral-600 bg-neutral-800 text-accent focus:ring-accent/50 transition-all" defaultChecked />
                          </div>
                          <span className="text-slate-300 group-hover:text-slate-200 transition-colors text-sm">{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-center pt-6">
                    <button
                      onClick={handleStartPractice}
                      className="w-full sm:w-auto bg-gradient-to-r from-accent to-accent/80 hover:from-accent hover:to-accent text-slate-900 font-bold py-4 px-10 rounded-xl transition-all duration-200 shadow-lg shadow-accent/20 hover:shadow-accent/40 flex items-center justify-center gap-2"
                    >
                      <Play size={20} fill="currentColor" /> Ready to Start
                    </button>
                  </div>
                </div>
              )}

              {/* === GUIDED PRACTICE TAB === */}
              {activeTab === 'guided' && wizardStep !== 'summary' && (
                <div className="h-full flex flex-col max-w-4xl mx-auto animate-in fade-in duration-300">
                  {!isPracticingStarted ? (
                     <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 p-8">
                       <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                         <Play size={40} className="text-accent ml-1" />
                       </div>
                       <div>
                         <h3 className="text-3xl font-bold text-white mb-2">Ready to Practice?</h3>
                         <p className="text-slate-400 max-w-md mx-auto">
                           This session will guide you through {practice.steps.length} steps over approx. {practice.duration.min}-{practice.duration.max} minutes.
                         </p>
                       </div>
                       <button
                          onClick={handleStartPractice}
                          className="bg-accent hover:bg-accent/90 text-slate-900 font-bold py-4 px-12 rounded-xl transition-all duration-200 shadow-lg shadow-accent/20 hover:shadow-accent/40 hover:scale-105 text-lg"
                        >
                          Begin Session
                        </button>
                     </div>
                  ) : (
                    <>
                      {/* Timer & Progress Bar */}
                      <div className="mb-6 bg-neutral-800/50 rounded-xl p-4 border border-neutral-700/50 sticky top-0 z-10 backdrop-blur-md">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-slate-300">
                            Step {currentPracticeStep + 1} of {practice.steps.length}
                          </span>
                          <div className="flex items-center gap-2 text-accent font-mono font-medium bg-accent/10 px-3 py-1 rounded-lg">
                            <Clock size={16} />
                            {formatTime(elapsedSeconds)}
                          </div>
                        </div>
                        <div className="h-2 bg-neutral-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-accent transition-all duration-500 ease-out"
                            style={{ width: `${((currentPracticeStep + 1) / practice.steps.length) * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Step Content */}
                      <div className="flex-1 overflow-y-auto min-h-0">
                        {practice.steps[currentPracticeStep] && (
                          <div className="space-y-6">
                            <div className="flex flex-col md:flex-row gap-8">
                              <div className="flex-1">
                                <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
                                  {practice.steps[currentPracticeStep].title}
                                </h2>
                                <p className="text-xl text-slate-300 leading-relaxed mb-6 font-light">
                                  {practice.steps[currentPracticeStep].instructions}
                                </p>
                                
                                <div className="bg-neutral-800/40 border border-neutral-700/50 rounded-xl p-5 mb-6">
                                  <h5 className="font-semibold text-teal-300 mb-3 flex items-center gap-2">
                                    <Activity size={18} /> Body Cues
                                  </h5>
                                  <ul className="space-y-2">
                                    {practice.steps[currentPracticeStep].cues.map((cue, idx) => (
                                      <li key={idx} className="text-slate-300 flex items-start gap-3">
                                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-2 flex-shrink-0" />
                                        {cue}
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                {(practice.steps[currentPracticeStep].safety || practice.steps[currentPracticeStep].ifModified) && (
                                  <div className="grid sm:grid-cols-2 gap-4">
                                    {practice.steps[currentPracticeStep].safety && (
                                      <div className="bg-amber-900/10 border border-amber-500/20 rounded-lg p-4 text-sm">
                                        <strong className="block text-amber-400 mb-1">Safety Note</strong>
                                        <span className="text-amber-100/80">{practice.steps[currentPracticeStep].safety}</span>
                                      </div>
                                    )}
                                    {practice.steps[currentPracticeStep].ifModified && (
                                      <div className="bg-blue-900/10 border border-blue-500/20 rounded-lg p-4 text-sm">
                                        <strong className="block text-blue-400 mb-1">Modification</strong>
                                        <span className="text-blue-100/80">{practice.steps[currentPracticeStep].ifModified}</span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                              
                              {/* Visual */}
                              <div className="flex-shrink-0 flex justify-center items-start">
                                <div className="bg-neutral-800/30 border border-neutral-700/50 rounded-2xl p-8 sticky top-4">
                                  {React.createElement(getSilhouetteComponent(practice.id), {
                                    size: 180,
                                    className: 'text-accent/80'
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Controls Footer */}
                      <div className="mt-6 pt-6 border-t border-neutral-800 flex items-center justify-between gap-4">
                        <button
                          onClick={handlePrevStep}
                          disabled={currentPracticeStep === 0}
                          className="px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 hover:bg-neutral-800 hover:text-white"
                        >
                          <ChevronLeft size={20} /> Previous
                        </button>
                        
                        {currentPracticeStep < practice.steps.length - 1 ? (
                          <button
                            onClick={handleNextStep}
                            className="bg-slate-100 hover:bg-white text-slate-900 font-bold py-3 px-8 rounded-xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center gap-2"
                          >
                            Next Step <ChevronRight size={20} />
                          </button>
                        ) : (
                          <button
                            onClick={handleCompletePractice}
                            className="bg-accent hover:bg-accent/90 text-slate-900 font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-accent/20 hover:shadow-accent/40 hover:-translate-y-0.5 flex items-center gap-2"
                          >
                            Complete Practice <Check size={20} />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* === SUMMARY SCREEN === */}
              {wizardStep === 'summary' && (
                <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500 py-4">
                  <div className="text-center space-y-2">
                    <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Check size={40} className="text-accent" />
                    </div>
                    <h3 className="text-3xl font-bold text-white">Session Complete</h3>
                    <p className="text-slate-400">
                      You practiced for <span className="text-white font-medium">{formatTime(elapsedSeconds)}</span>
                    </p>
                  </div>

                  <div className="bg-neutral-800/40 border border-neutral-700/50 rounded-2xl p-6 space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">
                        How did it feel? (Notes)
                      </label>
                      <textarea
                        value={sessionData.userNotes || ''}
                        onChange={(e) =>
                          setSessionData((prev) => ({ ...prev, userNotes: e.target.value }))
                        }
                        placeholder="I noticed warmth in my chest, trembling in my legs..."
                        className="w-full bg-neutral-900/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/50 transition-all h-24 resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                          Distress Before (0-10)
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
                          className="w-full bg-neutral-900/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-accent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                          Distress After (0-10)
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
                          className="w-full bg-neutral-900/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-accent transition-all"
                        />
                      </div>
                    </div>

                    <div className="bg-neutral-900/30 rounded-xl p-4 border border-neutral-700/30">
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
                          className="w-5 h-5 rounded border-neutral-600 bg-neutral-800 text-accent focus:ring-accent/50"
                        />
                        <span className="text-slate-300">I noticed spontaneous trembling or vibration</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={onBack}
                      className="flex-1 px-4 py-3 bg-neutral-800 hover:bg-neutral-700 text-slate-300 font-semibold rounded-xl transition border border-neutral-700 hover:border-neutral-600"
                    >
                      Discard
                    </button>
                    <button
                      onClick={handleSaveSession}
                      className="flex-1 bg-gradient-to-r from-accent to-accent/80 hover:from-accent hover:to-accent text-slate-900 font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-accent/20 hover:shadow-accent/40 flex items-center justify-center gap-2"
                    >
                      <Save size={18} /> Save Session
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Chatbot Sidebar - Desktop (Right Side) & Mobile (Overlay) */}
          <div className={`
            ${isFocusMode ? 'hidden' : 'hidden sm:flex'} 
            ${isMobileChatOpen ? 'fixed inset-0 z-50 flex' : ''}
            sm:relative sm:w-[35%] lg:w-[30%] sm:flex flex-col border-l border-neutral-800 bg-neutral-900/95 backdrop-blur-md transition-all duration-300
          `}>
            
            {/* Mobile Header for Chat */}
            {isMobileChatOpen && (
              <div className="sm:hidden flex items-center justify-between p-4 border-b border-neutral-700/50 bg-neutral-900">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <MessageCircle size={20} className="text-accent" /> AI Guide
                </h3>
                <button 
                  onClick={() => setIsMobileChatOpen(false)}
                  className="p-2 text-slate-400 hover:text-white rounded-full bg-neutral-800"
                >
                  <X size={20} />
                </button>
              </div>
            )}

            {/* Desktop Header */}
            <div className="hidden sm:flex border-b border-neutral-700/50 p-4 items-center gap-3 bg-neutral-900/50">
              <div className="p-2 bg-accent/10 rounded-lg">
                <MessageCircle size={20} className="text-accent" />
              </div>
              <div>
                <h4 className="font-bold text-slate-100 text-sm">AI Guide</h4>
                <p className="text-xs text-slate-400">Ask about technique or modifications</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-neutral-950/30">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'bot' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                      msg.role === 'bot'
                        ? 'bg-neutral-800 border border-neutral-700/50 text-slate-200 rounded-tl-none'
                        : 'bg-accent text-slate-900 font-medium rounded-tr-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Suggestions */}
            {chatMessages.length <= 2 && (
              <div className="p-4 bg-neutral-900/50 border-t border-neutral-800">
                <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Suggested Questions</p>
                <div className="space-y-2">
                  {universalChatbotQueries.slice(0, 3).map((query, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickReply(query.text)}
                      className="w-full text-left text-xs bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 hover:border-neutral-600 text-slate-300 rounded-lg px-3 py-2.5 transition-colors flex items-center gap-2"
                    >
                      {query.icon} {query.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Area */}
            <div className="p-4 border-t border-neutral-800 bg-neutral-900">
              <div className="flex gap-2 relative">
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
                  placeholder="Ask a question..."
                  disabled={isChatLoading}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl pl-4 pr-12 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/50 transition-all disabled:opacity-50"
                />
                <button
                  onClick={handleChatSubmit}
                  disabled={isChatLoading || !chatInput.trim()}
                  className="absolute right-1.5 top-1.5 bottom-1.5 aspect-square bg-neutral-800 hover:bg-accent hover:text-slate-900 disabled:bg-neutral-800 disabled:text-slate-600 text-slate-400 rounded-lg transition-all flex items-center justify-center"
                >
                  {isChatLoading ? (
                    <Loader size={16} className="animate-spin" />
                  ) : (
                    <ArrowLeft size={16} className="rotate-90 sm:rotate-0 sm:scale-x-[-1]" /> 
                    // Using rotated arrow or mirrored arrow to look like "Send"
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
