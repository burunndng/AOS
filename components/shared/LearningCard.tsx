import React, { useState } from 'react';
import { JourneyCard } from '../../types.ts';
import { Check, CheckCircle2, BookOpen } from 'lucide-react';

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
    <div className="w-full max-w-4xl mx-auto animate-fade-in">
      <div
        className={`bg-neutral-900/50 backdrop-blur-sm border rounded-xl overflow-hidden relative transition-all duration-300 ${
          justCompleted ? 'border-green-500/60 scale-[1.01]' : 'border-neutral-800/50'
        }`}
        style={{
          boxShadow: justCompleted
            ? '0 24px 64px rgba(34, 197, 94, 0.25), inset 0 1px 2px rgba(255, 255, 255, 0.1)'
            : '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255, 255, 255, 0.05)',
        }}
      >
        {/* Glow background effect */}
        <div className="absolute inset-0 opacity-20" style={{
          background: 'radial-gradient(circle at 30% 15%, rgba(217, 170, 239, 0.08) 0%, transparent 55%)',
        }} />

        <div className="relative z-10 p-8 md:p-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-8 pb-6 border-b border-neutral-800/50">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-3">
              <BookOpen size={24} className="text-slate-400 flex-shrink-0" />
              <h2 className="text-2xl md:text-3xl font-display font-bold text-slate-100">{card.title}</h2>
            </div>
            {card.interactionType !== 'text' && (
              <p className="text-slate-400 text-base md:text-lg leading-relaxed">{card.description}</p>
            )}
          </div>
          {isCompleted && (
            <div className="md:ml-4 flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500/15 to-green-500/5 border border-green-500/40 rounded-lg whitespace-nowrap">
              <CheckCircle2 size={18} className="text-green-400 flex-shrink-0" />
              <span className="text-sm font-semibold text-green-300">Completed</span>
            </div>
          )}
        </div>

        {/* Image/Video */}
        {card.imageUrl && (
          <div className="mb-8 rounded-xl overflow-hidden bg-neutral-700 aspect-video flex items-center justify-center group cursor-pointer border border-accent/20 hover:border-accent/40 transition-all">
            <img
              src={card.imageUrl}
              alt={card.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        {card.videoUrl && (
          <div className="mb-6 rounded-lg overflow-hidden bg-neutral-700 aspect-video">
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
          <div className="mb-8 p-6 bg-gradient-to-br from-accent/10 to-accent/5 rounded-xl border border-accent/30 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center border border-accent/40">
                <span className="text-2xl">🎵</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-300 mb-2">Audio Guidance</p>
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
        <div className="mb-8 space-y-6">
          {card.interactionType === 'text' && (
            <p className="text-slate-300 text-lg leading-relaxed">{card.description}</p>
          )}

          {card.interactionType === 'poll' && card.interactionData?.options && (
            <div className="space-y-4">
              <p className="font-semibold text-slate-200 text-lg">
                {card.interactionData.question}
              </p>
              <div className="space-y-3">
                {card.interactionData.options.map((option: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => handlePoll(option)}
                    className="w-full text-left px-5 py-4 bg-neutral-800/50 hover:bg-neutral-800/80 border border-neutral-700/50 hover:border-neutral-600/70 rounded-lg transition-all duration-200 text-slate-200 hover:text-slate-100 font-medium"
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {card.interactionType === 'quiz' && card.quizQuestion && (
            <div className="space-y-4">
              <p className="font-semibold text-slate-200 text-lg">{card.quizQuestion.question}</p>
              <div className="space-y-3">
                {card.quizQuestion.options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuizAnswer(idx)}
                    className={`w-full text-left px-5 py-4 rounded-lg transition-all duration-200 border font-medium ${
                      selectedAnswer === idx
                        ? idx === card.quizQuestion?.correct
                          ? 'bg-green-500/20 border-green-500/60 text-green-300'
                          : 'bg-red-500/20 border-red-500/60 text-red-300'
                        : 'bg-neutral-800/50 border-neutral-700/50 text-slate-200 hover:bg-neutral-800/80 hover:border-neutral-600/70'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {selectedAnswer !== null && selectedAnswer === card.quizQuestion.correct && (
                <div className="mt-4 flex items-center gap-2 text-green-400 font-semibold bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                  <CheckCircle2 size={18} /> Correct!
                </div>
              )}
            </div>
          )}

          {card.interactionType === 'reflection' && (
            <div className="space-y-4">
              <p className="font-semibold text-slate-200 text-lg">
                {card.interactionData?.prompt}
              </p>
              <textarea
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                placeholder="Write your reflection here..."
                className="w-full px-5 py-4 bg-neutral-800/50 border border-neutral-700/50 rounded-lg text-slate-200 placeholder-slate-500 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/20 resize-none h-40 font-sans"
              />
              <button
                onClick={handleReflectionSubmit}
                disabled={!reflectionText.trim()}
                className="w-full px-5 py-3 bg-accent/20 border border-accent/40 rounded-lg hover:bg-accent/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-accent font-semibold"
              >
                Save Reflection
              </button>
            </div>
          )}

          {card.interactionType === 'drag-drop' && card.interactionData?.pairs && (
            <div className="space-y-6">
              <p className="font-semibold text-slate-200 text-lg">
                {card.interactionData.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {card.interactionData.pairs.map((pair: any, idx: number) => (
                  <div key={idx} className="text-center space-y-2">
                    <div className="px-4 py-3 bg-neutral-800/50 rounded-lg border border-neutral-700/50 text-sm font-medium text-slate-300">
                      {pair.item}
                    </div>
                    <div className="px-4 py-3 bg-accent/15 rounded-lg border border-accent/30 text-sm font-medium text-accent">
                      {pair.practice}
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={triggerCompletion}
                className="w-full px-5 py-3 bg-accent/20 border border-accent/40 rounded-lg hover:bg-accent/30 transition-all text-accent font-semibold"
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
            className="w-full px-5 py-4 bg-accent/20 border border-accent/40 rounded-lg hover:bg-accent/30 transition-all font-semibold text-accent text-base hover:shadow-lg hover:shadow-accent/10"
          >
            Continue Reading
          </button>
        )}
        </div>
      </div>
    </div>
  );
}
