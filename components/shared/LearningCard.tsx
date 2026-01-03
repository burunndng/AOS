import React, { useState } from 'react';
import { JourneyCard } from '../../types.ts';
import { Check, CheckCircle2, Lightbulb, BookOpen, ArrowRight, Zap, Target, HelpCircle } from 'lucide-react';

interface LearningCardProps {
  card: JourneyCard;
  isCompleted: boolean;
  onComplete: () => void;
}

export default function LearningCard({ card, isCompleted, onComplete }: LearningCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [justCompleted, setJustCompleted] = useState(false);

  const handleQuizAnswer = (index: number) => {
    setSelectedAnswer(index);
    if (card.check && index === card.check.correctIndex) {
      setJustCompleted(true);
      setTimeout(() => {
        setJustCompleted(false);
        onComplete();
      }, 1500);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto animate-fade-in">
      <div
        className={`bg-neutral-900/80 backdrop-blur-md border rounded-xl overflow-hidden relative transition-all duration-500 ${
          justCompleted 
            ? 'border-green-500/50 shadow-[0_0_50px_-12px_rgba(34,197,94,0.3)] scale-[1.02]' 
            : 'border-neutral-800/50 shadow-2xl'
        }`}
      >
        {/* Progress Bar (Top) */}
        {isCompleted && (
          <div className="absolute top-0 left-0 w-full h-1 bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)] z-20" />
        )}

        <div className="relative z-10 p-6 md:p-8 space-y-8">
          
          {/* 1. Header & Key Idea */}
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-display font-bold text-slate-100 tracking-tight leading-tight">
                  {card.title}
                </h2>
              </div>
              {isCompleted && (
                <div className="flex-shrink-0 bg-green-500/10 border border-green-500/20 text-green-400 p-2 rounded-full">
                  <CheckCircle2 size={24} />
                </div>
              )}
            </div>

            <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-l-4 border-purple-500 p-4 rounded-r-lg">
              <div className="flex items-start gap-3">
                <Lightbulb className="text-purple-400 flex-shrink-0 mt-1" size={20} />
                <p className="text-lg font-medium text-purple-100 leading-relaxed">
                  {card.keyIdea}
                </p>
              </div>
            </div>
          </div>

          {/* 2. Explanation */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-2">
              <BookOpen size={16} /> The Concept
            </h3>
            <ul className="space-y-3">
              {card.explain.map((point, idx) => (
                <li key={idx} className="flex items-start gap-3 text-slate-300 leading-relaxed group">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-slate-400 transition-colors flex-shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Example */}
          <div className="bg-neutral-800/40 rounded-xl p-5 border border-neutral-700/50">
            <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wide flex items-center gap-2 mb-3">
              <Target size={16} /> Real World Example
            </h3>
            <p className="text-slate-300 italic leading-relaxed border-l-2 border-blue-500/30 pl-4">
              "{card.example}"
            </p>
          </div>

          {/* 4. Try It (Micro-Practice) */}
          <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 rounded-xl p-5 border border-amber-500/20">
            <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wide flex items-center gap-2 mb-3">
              <Zap size={16} /> Try It Now (60 Seconds)
            </h3>
            <p className="text-amber-100/90 font-medium leading-relaxed">
              {card.tryIt}
            </p>
          </div>

          {/* 5. Check (Quiz) */}
          <div className="pt-6 border-t border-neutral-800">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-2 mb-4">
              <HelpCircle size={16} /> Quick Check
            </h3>
            
            <p className="text-slate-200 font-medium text-lg mb-4">
              {card.check.question}
            </p>

            <div className="space-y-3">
              {card.check.answers.map((answer, idx) => {
                const isSelected = selectedAnswer === idx;
                const isCorrect = idx === card.check.correctIndex;
                const showResult = isSelected; 

                // Dynamic styles based on selection state
                let buttonStyle = "bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-slate-300";
                
                if (showResult) {
                  if (isCorrect) {
                    buttonStyle = "bg-green-500/20 border-green-500/50 text-green-200";
                  } else {
                    buttonStyle = "bg-red-500/20 border-red-500/50 text-red-200";
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleQuizAnswer(idx)}
                    disabled={isCompleted && isCorrect} // Disable only correct answer if already completed
                    className={`w-full text-left p-4 rounded-lg border transition-all duration-200 flex items-center justify-between group ${buttonStyle}`}
                  >
                    <span>{answer}</span>
                    {showResult && isCorrect && <CheckCircle2 className="text-green-400" size={20} />}
                    {showResult && !isCorrect && <span className="text-red-400 font-bold">✕</span>}
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}