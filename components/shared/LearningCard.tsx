import React, { useState } from 'react';
import { JourneyCard } from '../../types.ts';
import { CheckCircle2, Lightbulb, BookOpen, Target, Zap, HelpCircle, ArrowRight, XCircle } from 'lucide-react';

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
    <div className="w-full max-w-3xl mx-auto group">
      {/* Main Card Container */}
      <div
        className={`relative overflow-hidden rounded-2xl transition-all duration-700 ease-out ${
          justCompleted
            ? 'bg-emerald-950/30 border-emerald-500/50 shadow-[0_0_60px_-15px_rgba(16,185,129,0.3)]'
            : 'bg-slate-900/40 border-white/10 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.5)]'
        } backdrop-blur-md border`}
      >
        {/* Progress Line (Top) */}
        {isCompleted && (
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500/0 via-emerald-400 to-emerald-500/0 shadow-[0_0_15px_rgba(16,185,129,0.8)] z-20" />
        )}

        {/* Ambient Background Glows */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        <div className="relative z-10 p-6 md:p-10 space-y-10">
          
          {/* HEADER SECTION */}
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-6">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-400 tracking-tight leading-tight drop-shadow-sm">
                {card.title}
              </h2>
              {isCompleted && (
                <div className="flex-shrink-0 animate-in fade-in zoom-in duration-500">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-2 rounded-full shadow-[0_0_15px_-3px_rgba(16,185,129,0.3)]">
                    <CheckCircle2 size={24} strokeWidth={2.5} />
                  </div>
                </div>
              )}
            </div>

            {/* Key Idea - Featured */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-purple-500/10 to-blue-500/5 border border-purple-500/20 p-6">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-purple-400 to-blue-400 opacity-70" />
              <div className="flex gap-4">
                <Lightbulb className="text-purple-300 flex-shrink-0 mt-1" size={24} strokeWidth={2} />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-purple-300 uppercase tracking-widest opacity-80">Core Insight</p>
                  <p className="text-lg md:text-xl font-medium text-slate-100 leading-relaxed">
                    {card.keyIdea}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* EXPLANATION SECTION */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-2 border-b border-white/5">
              <BookOpen size={18} className="text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Understanding The Pattern</h3>
            </div>
            
            <ul className="grid gap-4">
              {card.explain.map((point, idx) => (
                <li key={idx} className="flex gap-4 group">
                  <div className="mt-2.5 w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-slate-400 group-hover:scale-125 transition-all duration-300 flex-shrink-0" />
                  <p className="text-base md:text-lg text-slate-300 leading-relaxed group-hover:text-slate-200 transition-colors">
                    {point}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* EXAMPLE SECTION */}
          <div className="relative rounded-xl bg-slate-800/30 p-6 border border-white/5 overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Target size={100} />
            </div>
            <div className="relative z-10 space-y-3">
              <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
                <Target size={14} /> Grounded Example
              </h3>
              <p className="text-base md:text-lg text-slate-300 italic font-serif leading-relaxed pl-4 border-l-2 border-blue-500/30">
                "{card.example}"
              </p>
            </div>
          </div>

          {/* ACTION SECTION */}
          <div className="rounded-xl bg-gradient-to-br from-amber-900/20 to-orange-900/10 border border-amber-500/20 p-6">
            <div className="flex flex-col md:flex-row gap-6 md:items-center">
              <div className="flex-1 space-y-3">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                  <Zap size={14} /> Micro-Practice
                </h3>
                <p className="text-lg font-medium text-amber-100/90 leading-relaxed">
                  {card.tryIt}
                </p>
              </div>
              <div className="hidden md:block w-px h-12 bg-amber-500/20" />
              <div className="flex-shrink-0 text-center md:text-right">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-mono">
                  &lt; 60 seconds
                </span>
              </div>
            </div>
          </div>

          {/* CHECK SECTION */}
          <div className="pt-8 border-t border-white/5">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-slate-800 rounded-lg">
                <HelpCircle size={20} className="text-slate-300" />
              </div>
              <h3 className="text-lg font-semibold text-slate-200">Knowledge Check</h3>
            </div>
            
            <p className="text-xl text-slate-300 mb-6 font-light leading-relaxed">
              {card.check.question}
            </p>

            <div className="grid gap-3">
              {card.check.answers.map((answer, idx) => {
                const isSelected = selectedAnswer === idx;
                const isCorrect = idx === card.check.correctIndex;
                const showResult = isSelected; 

                let containerClass = "bg-slate-800/40 border-white/5 hover:bg-slate-800/80 hover:border-white/10";
                let textClass = "text-slate-400 group-hover:text-slate-200";
                let icon = <div className="w-5 h-5 rounded-full border-2 border-slate-600 group-hover:border-slate-400 transition-colors" />;

                if (showResult) {
                  if (isCorrect) {
                    containerClass = "bg-emerald-500/10 border-emerald-500/50 ring-1 ring-emerald-500/20";
                    textClass = "text-emerald-200";
                    icon = <CheckCircle2 className="text-emerald-400 w-5 h-5 animate-in zoom-in" />;
                  } else {
                    containerClass = "bg-red-500/10 border-red-500/50";
                    textClass = "text-red-200";
                    icon = <XCircle className="text-red-400 w-5 h-5 animate-in zoom-in" />;
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleQuizAnswer(idx)}
                    disabled={isCompleted && isCorrect}
                    className={`group w-full text-left p-5 rounded-xl border transition-all duration-300 flex items-center justify-between ${containerClass}`}
                  >
                    <span className={`text-base font-medium transition-colors duration-300 ${textClass}`}>
                      {answer}
                    </span>
                    <div className="flex-shrink-0 ml-4">
                      {icon}
                    </div>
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
