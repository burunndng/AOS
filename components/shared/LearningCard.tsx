import React, { useState } from 'react';
import { JourneyCard } from '../../types.ts';
import { CheckCircle2, Circle, ArrowRight, BookOpen } from 'lucide-react';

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
      }, 1000);
    }
  };

  return (
    <article className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      
      {/* 1. TITLE & CONCEPT */}
      <header className="mb-12">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-100 mb-6 leading-tight tracking-tight">
          {card.title}
        </h1>
        <div className="text-xl md:text-2xl text-purple-200 font-light leading-relaxed">
          {card.keyIdea}
        </div>
      </header>

      {/* 2. EXPLANATION (Editorial Style) */}
      <section className="mb-12 space-y-6">
        {card.explain.map((point, idx) => (
          <p key={idx} className="text-lg text-slate-300 leading-relaxed font-sans">
            {point}
          </p>
        ))}
      </section>

      {/* 3. EXAMPLE (Blockquote) */}
      <section className="mb-12 pl-6 border-l-2 border-blue-500/30">
        <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Example</h3>
        <p className="text-lg text-slate-400 italic">
          "{card.example}"
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        
        {/* 4. TRY IT (Action Card) */}
        <div className="bg-slate-900/50 rounded-lg p-6 border border-white/5 hover:border-white/10 transition-colors">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-3">Micro-Practice</h3>
          <p className="text-slate-200 font-medium">
            {card.tryIt}
          </p>
        </div>

        {/* 5. CHECK (Quiz) */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center justify-between">
            Knowledge Check
            {isCompleted && <span className="text-emerald-500 flex items-center gap-1"><CheckCircle2 size={12}/> Complete</span>}
          </h3>
          
          <p className="text-sm text-slate-300 font-medium">
            {card.check.question}
          </p>

          <div className="space-y-2">
            {card.check.answers.map((answer, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === card.check.correctIndex;
              const showResult = isSelected;

              let style = "border-white/5 text-slate-400 hover:bg-white/5 hover:text-slate-200";
              if (showResult) {
                if (isCorrect) style = "border-emerald-500/50 bg-emerald-500/10 text-emerald-200";
                else style = "border-red-500/50 bg-red-500/10 text-red-200";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleQuizAnswer(idx)}
                  disabled={isCompleted && isCorrect}
                  className={`w-full text-left py-3 px-4 rounded border text-sm transition-all duration-200 ${style}`}
                >
                  {answer}
                </button>
              );
            })}
          </div>
        </div>
      </div>

    </article>
  );
}