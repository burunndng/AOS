import React, { useState } from 'react';
import { JourneyCard } from '../../types.ts';
import { Check, Music, CheckCircle, Play, BookOpen, MessageCircle } from 'lucide-react';

interface LearningCardProps {
  card: JourneyCard;
  isCompleted: boolean;
  onComplete: () => void;
}

export default function LearningCard({ card, isCompleted, onComplete }: LearningCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [pollAnswers, setPollAnswers] = useState<Record<string, number>>({});
  const [dragState, setDragState] = useState<Record<string, string>>({});
  const [reflectionText, setReflectionText] = useState('');
  const [justCompleted, setJustCompleted] = useState(false);

  const triggerCompletion = () => {
    setJustCompleted(true);
    setTimeout(() => setJustCompleted(false), 600);
    onComplete();
  };

  const handleQuizAnswer = (index: number) => {
    setSelectedAnswer(index);
    if (card.quizQuestion && index === card.quizQuestion.correct) {
      setTimeout(triggerCompletion, 500);
    }
  };

  const handlePoll = (option: string) => {
    setPollAnswers({ ...pollAnswers, [card.id]: 1 });
    triggerCompletion();
  };

  const handleReflectionSubmit = () => {
    if (reflectionText.trim()) {
      // Save reflection locally
      localStorage.setItem(`reflection-${card.id}`, reflectionText);
      triggerCompletion();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto animate-fade-in">
      <div
        className={`bg-gradient-to-br from-neutral-800/90 via-neutral-850/90 to-neutral-900/90 rounded-2xl border-2 p-6 md:p-8 shadow-2xl overflow-hidden relative transition-all duration-500 backdrop-blur-md ${
          justCompleted ? 'border-green-500/80 scale-[1.02]' : 'border-neutral-700/50 hover:border-accent/30'
        }`}
        style={{
          boxShadow: justCompleted
            ? '0 20px 60px rgba(34, 197, 94, 0.4), 0 0 40px rgba(34, 197, 94, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.1)'
            : '0 20px 60px rgba(0, 0, 0, 0.6), 0 8px 32px rgba(217, 170, 239, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.05)',
        }}
      >
        {/* Ambient glow background effect */}
        <div
          className="absolute inset-0 opacity-20 transition-opacity duration-500"
          style={{
            background: justCompleted
              ? 'radial-gradient(circle at 30% 20%, rgba(34, 197, 94, 0.2) 0%, transparent 50%)'
              : 'radial-gradient(circle at 30% 20%, rgba(217, 170, 239, 0.15) 0%, transparent 50%)',
          }}
        />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-black bg-gradient-to-r from-accent via-purple-400 to-accent bg-clip-text text-transparent mb-3 break-words leading-tight">
                {card.title}
              </h2>
              <p className="text-slate-300 text-base md:text-lg leading-relaxed break-words">
                {card.description}
              </p>
            </div>
            {isCompleted && (
              <div className="ml-2 flex-shrink-0 flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-500/20 to-emerald-500/15 border-2 border-green-400/60 rounded-xl animate-glow-pulse shadow-lg">
                <CheckCircle size={18} className="text-green-400" strokeWidth={2.5} />
                <span className="text-sm font-display font-bold text-green-300 whitespace-nowrap">Completed</span>
              </div>
            )}
          </div>

          {/* Image/Video */}
          {card.imageUrl && (
            <div className="mb-6 rounded-xl overflow-hidden bg-neutral-800/50 aspect-video flex items-center justify-center group cursor-pointer border-2 border-neutral-700/50 hover:border-accent/40 transition-all duration-300 shadow-lg">
              <img
                src={card.imageUrl}
                alt={card.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          )}

          {card.videoUrl && (
            <div className="mb-6 rounded-xl overflow-hidden bg-neutral-900/80 aspect-video border-2 border-neutral-700/50 shadow-xl">
              <video
                src={card.videoUrl}
                controls
                className="w-full h-full"
                style={{ backgroundColor: '#000' }}
              />
            </div>
          )}

          {/* Audio Player */}
          {card.audioUrl && (
            <div className="mb-6 p-5 md:p-6 bg-gradient-to-br from-accent/10 via-purple-500/5 to-accent/5 rounded-xl border-2 border-accent/30 backdrop-blur-sm shadow-lg hover:shadow-[0_0_24px_rgba(217,170,239,0.2)] transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-accent/30 to-purple-500/20 rounded-full flex items-center justify-center border-2 border-accent/40 shadow-lg">
                  <Music size={24} className="text-accent" strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Play size={14} className="text-slate-400" />
                    <p className="text-sm font-display font-semibold text-slate-200">Audio Guidance</p>
                  </div>
                  <audio
                    src={card.audioUrl}
                    controls
                    className="w-full"
                    style={{ height: '40px' }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Interaction Based on Type */}
          <div className="mb-6">
            {card.interactionType === 'text' && (
              <div className="p-5 bg-neutral-800/30 rounded-xl border border-neutral-700/50 backdrop-blur-sm">
                <div className="flex items-start gap-3 mb-3">
                  <BookOpen size={20} className="text-accent flex-shrink-0 mt-1" strokeWidth={2} />
                  <p className="text-slate-300 leading-relaxed text-base">{card.description}</p>
                </div>
              </div>
            )}

            {card.interactionType === 'poll' && card.interactionData?.options && (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MessageCircle size={20} className="text-accent flex-shrink-0 mt-1" strokeWidth={2} />
                  <p className="font-display font-semibold text-slate-100 text-lg mb-4 break-words leading-relaxed">
                    {card.interactionData.question}
                  </p>
                </div>
                <div className="space-y-3">
                  {card.interactionData.options.map((option: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => handlePoll(option)}
                      className="w-full text-left px-5 py-4 bg-neutral-800/60 hover:bg-accent/15 border-2 border-neutral-700/50 hover:border-accent/50 rounded-xl transition-all duration-300 break-words font-medium text-slate-200 hover:text-accent hover:shadow-[0_0_20px_rgba(217,170,239,0.2)] hover:scale-[1.01] transform backdrop-blur-sm"
                    >
                      <span className="text-accent/60 font-bold mr-3">{String.fromCharCode(65 + idx)}.</span>
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {card.interactionType === 'quiz' && card.quizQuestion && (
              <div>
                <div className="flex items-start gap-3 mb-4">
                  <CheckCircle size={20} className="text-accent flex-shrink-0 mt-1" strokeWidth={2} />
                  <p className="font-display font-semibold text-slate-100 text-lg break-words leading-relaxed">
                    {card.quizQuestion.question}
                  </p>
                </div>
                <div className="space-y-3">
                  {card.quizQuestion.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuizAnswer(idx)}
                      className={`w-full text-left px-5 py-4 rounded-xl transition-all duration-300 border-2 break-words font-medium backdrop-blur-sm shadow-lg ${
                        selectedAnswer === idx
                          ? idx === card.quizQuestion?.correct
                            ? 'bg-green-500/20 border-green-500/70 text-green-200 shadow-[0_0_24px_rgba(34,197,94,0.3)]'
                            : 'bg-red-500/20 border-red-500/70 text-red-200 shadow-[0_0_24px_rgba(239,68,68,0.3)]'
                          : 'bg-neutral-800/60 border-neutral-700/50 text-slate-200 hover:border-accent/50 hover:bg-accent/10 hover:text-accent hover:scale-[1.01] transform'
                      }`}
                    >
                      <span className={`font-bold mr-3 ${selectedAnswer === idx ? '' : 'text-accent/60'}`}>
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {option}
                    </button>
                  ))}
                </div>
                {selectedAnswer !== null && selectedAnswer === card.quizQuestion.correct && (
                  <div className="mt-5 p-4 bg-green-500/10 border-2 border-green-500/40 rounded-xl flex items-center gap-3 animate-fade-in backdrop-blur-sm">
                    <Check size={20} className="text-green-400 flex-shrink-0" strokeWidth={2.5} />
                    <p className="text-green-300 font-display font-semibold">Correct! Well done.</p>
                  </div>
                )}
              </div>
            )}

            {card.interactionType === 'reflection' && (
              <div>
                <div className="flex items-start gap-3 mb-4">
                  <BookOpen size={20} className="text-accent flex-shrink-0 mt-1" strokeWidth={2} />
                  <p className="font-display font-semibold text-slate-100 text-lg break-words leading-relaxed">
                    {card.interactionData?.prompt}
                  </p>
                </div>
                <textarea
                  value={reflectionText}
                  onChange={(e) => setReflectionText(e.target.value)}
                  placeholder="Write your reflection here..."
                  className="w-full px-5 py-4 bg-neutral-800/60 border-2 border-neutral-700/50 rounded-xl text-slate-200 placeholder-slate-500 focus:border-accent/50 focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none h-40 backdrop-blur-sm font-sans leading-relaxed shadow-inner transition-all duration-300"
                />
                <button
                  onClick={handleReflectionSubmit}
                  disabled={!reflectionText.trim()}
                  className="mt-4 px-6 py-3 bg-gradient-to-r from-accent/20 to-purple-500/15 border-2 border-accent/40 rounded-xl hover:bg-accent/25 hover:border-accent/60 hover:shadow-[0_0_24px_rgba(217,170,239,0.3)] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed text-accent font-display font-bold hover:scale-105 transform shadow-lg backdrop-blur-sm"
                >
                  Save Reflection
                </button>
              </div>
            )}

            {card.interactionType === 'drag-drop' && card.interactionData?.pairs && (
              <div>
                <div className="flex items-start gap-3 mb-5">
                  <CheckCircle size={20} className="text-accent flex-shrink-0 mt-1" strokeWidth={2} />
                  <p className="font-display font-semibold text-slate-100 text-lg break-words leading-relaxed">
                    {card.interactionData.question}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  {card.interactionData.pairs.map((pair: any, idx: number) => (
                    <div key={idx} className="text-center min-w-0 p-4 bg-neutral-800/30 rounded-xl border-2 border-neutral-700/50 backdrop-blur-sm hover:border-accent/30 transition-all duration-300">
                      <div className="px-4 py-3 bg-neutral-700/60 rounded-lg border border-neutral-600/50 text-sm text-slate-200 font-semibold mb-3 break-words shadow-inner">
                        {pair.item}
                      </div>
                      <div className="flex items-center justify-center gap-2 mb-3">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
                        <Check size={14} className="text-accent" strokeWidth={2} />
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
                      </div>
                      <div className="px-4 py-3 bg-gradient-to-br from-accent/15 to-purple-500/10 rounded-lg border-2 border-accent/40 text-sm text-accent font-display font-bold break-words shadow-lg">
                        {pair.practice}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={triggerCompletion}
                  className="w-full px-6 py-3 bg-gradient-to-r from-accent/20 to-purple-500/15 border-2 border-accent/40 rounded-xl hover:bg-accent/25 hover:border-accent/60 hover:shadow-[0_0_24px_rgba(217,170,239,0.3)] transition-all duration-300 text-accent font-display font-bold hover:scale-105 transform shadow-lg backdrop-blur-sm"
                >
                  Mark as Understood
                </button>
              </div>
            )}
          </div>

          {/* Complete Button */}
          {!isCompleted && card.interactionType === 'text' && (
            <button
              onClick={triggerCompletion}
              className="w-full px-6 py-4 bg-gradient-to-r from-accent/20 via-purple-500/15 to-accent/10 border-2 border-accent/40 rounded-xl hover:bg-accent/25 hover:border-accent/60 hover:shadow-[0_0_32px_rgba(217,170,239,0.4)] transition-all duration-300 font-display font-bold text-lg text-accent hover:text-accent-light hover:scale-[1.02] transform shadow-lg backdrop-blur-sm flex items-center justify-center gap-2"
            >
              <Check size={20} strokeWidth={2.5} />
              Continue Reading
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
