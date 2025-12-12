import React, { useState } from 'react';
import { QuizQuestion, DifficultyLevel } from '../../../types';
import { ChevronRight } from 'lucide-react';

interface EnhancedQuestionCardProps {
  question: QuizQuestion;
  difficulty: DifficultyLevel;
  questionNumber: number;
  totalQuestions: number;
  moduleColor: string;
  onAnswerSelect: (answerId: string) => void;
}

const difficultyConfig = {
  beginner: {
    color: '#10B981',
    label: 'Foundation',
    gradient: 'from-green-500 to-emerald-600',
  },
  intermediate: {
    color: '#F59E0B',
    label: 'Practitioner',
    gradient: 'from-yellow-500 to-amber-600',
  },
  advanced: {
    color: '#EF4444',
    label: 'Expert',
    gradient: 'from-red-500 to-rose-600',
  },
  ultra: {
    color: '#8B5CF6',
    label: 'Master',
    gradient: 'from-purple-500 to-fuchsia-600',
  },
};

export const EnhancedQuestionCard: React.FC<EnhancedQuestionCardProps> = ({
  question,
  difficulty,
  questionNumber,
  totalQuestions,
  moduleColor,
  onAnswerSelect,
}) => {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [hoveredAnswer, setHoveredAnswer] = useState<string | null>(null);

  const config = difficultyConfig[difficulty];
  const progress = (questionNumber / totalQuestions) * 100;

  const handleAnswerClick = (answerId: string) => {
    setSelectedAnswer(answerId);
    // Brief delay before calling onAnswerSelect to show the selection animation
    setTimeout(() => {
      onAnswerSelect(answerId);
    }, 200);
  };

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="font-semibold text-white">
            Question {questionNumber} of {totalQuestions}
          </span>
          <span className="text-slate-400">{Math.round(progress)}% Complete</span>
        </div>
        <div className="relative h-2 bg-slate-800/60 rounded-full overflow-hidden backdrop-blur">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${progress}%`,
              background: `linear-gradient(to right, ${moduleColor}, ${moduleColor}dd)`,
              boxShadow: `0 0 12px ${moduleColor}80`,
            }}
          />
        </div>
      </div>

      {/* Difficulty Badge */}
      <div className="flex items-center gap-2">
        <div
          className="px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-xl border"
          style={{
            background: `${config.color}20`,
            borderColor: `${config.color}40`,
            color: config.color,
          }}
        >
          <span className="mr-2">🔥</span>
          {config.label}
        </div>
        {question.tags && question.tags.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {question.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-full text-xs font-medium bg-slate-800/60 text-slate-300 border border-slate-700/50"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Question Card */}
      <div
        className="relative rounded-2xl overflow-hidden backdrop-blur-xl border-2 transition-all duration-500"
        style={{
          background: 'rgba(15, 23, 42, 0.8)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
        }}
      >
        {/* Difficulty Heat Indicator */}
        <div
          className="absolute left-0 top-0 bottom-0 w-1"
          style={{
            background: `linear-gradient(to bottom, ${config.color}, transparent)`,
            boxShadow: `0 0 12px ${config.color}`,
            animation: 'pulse-glow 2s ease-in-out infinite',
          }}
        />

        {/* Question Content */}
        <div className="p-8 pl-10">
          <h2 className="text-2xl font-bold mb-4 leading-relaxed text-white">
            {question.question}
          </h2>

          {question.description && (
            <div
              className="mb-6 p-4 rounded-xl text-sm italic text-slate-300 border-l-4"
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                borderColor: moduleColor,
              }}
            >
              {question.description}
            </div>
          )}

          {/* Answer Options */}
          <div className="space-y-3">
            {question.answers.map((answer, idx) => {
              const isHovered = hoveredAnswer === answer.id;
              const isSelected = selectedAnswer === answer.id;

              return (
                <button
                  key={answer.id}
                  onClick={() => handleAnswerClick(answer.id)}
                  onMouseEnter={() => setHoveredAnswer(answer.id)}
                  onMouseLeave={() => setHoveredAnswer(null)}
                  disabled={selectedAnswer !== null}
                  className={`
                    relative w-full text-left p-4 rounded-xl
                    transition-all duration-300
                    border-2
                    ${isSelected
                      ? 'scale-[1.02] shadow-2xl'
                      : selectedAnswer
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:scale-[1.01] cursor-pointer'
                    }
                  `}
                  style={{
                    background: isSelected
                      ? `linear-gradient(135deg, ${moduleColor}40, ${moduleColor}20)`
                      : isHovered
                        ? 'rgba(30, 41, 59, 0.8)'
                        : 'rgba(30, 41, 59, 0.6)',
                    borderColor: isSelected
                      ? moduleColor
                      : isHovered
                        ? 'rgba(255, 255, 255, 0.2)'
                        : 'rgba(71, 85, 105, 0.5)',
                    boxShadow: isSelected
                      ? `0 8px 32px ${moduleColor}60, 0 0 24px ${moduleColor}40`
                      : isHovered
                        ? '0 4px 16px rgba(0, 0, 0, 0.3)'
                        : 'none',
                  }}
                >
                  <div className="flex items-start gap-4">
                    {/* Answer Letter */}
                    <div
                      className={`
                        w-10 h-10 rounded-xl flex items-center justify-center
                        text-sm font-bold shrink-0
                        transition-all duration-300
                        ${isSelected ? 'scale-110' : isHovered ? 'scale-105' : ''}
                      `}
                      style={{
                        background: isSelected
                          ? `linear-gradient(135deg, ${moduleColor}, ${moduleColor}cc)`
                          : isHovered
                            ? 'linear-gradient(135deg, #475569, #334155)'
                            : 'linear-gradient(135deg, #334155, #1e293b)',
                        color: 'white',
                        boxShadow: isSelected ? `0 4px 12px ${moduleColor}60` : 'none',
                      }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </div>

                    {/* Answer Text */}
                    <span className="flex-1 pt-2 text-slate-100">
                      {answer.text}
                    </span>

                    {/* Selection Arrow */}
                    {isSelected && (
                      <ChevronRight
                        size={20}
                        className="shrink-0 mt-2 animate-pulse"
                        style={{ color: moduleColor }}
                      />
                    )}
                  </div>

                  {/* Ripple effect on click */}
                  {isSelected && (
                    <div
                      className="absolute inset-0 rounded-xl pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at center, ${moduleColor}40 0%, transparent 70%)`,
                        animation: 'ripple 0.6s ease-out',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Global animations */}
      <style>
        {`
          @keyframes pulse-glow {
            0%, 100% { opacity: 0.6; }
            50% { opacity: 1; }
          }

          @keyframes ripple {
            from {
              transform: scale(0);
              opacity: 1;
            }
            to {
              transform: scale(2);
              opacity: 0;
            }
          }
        `}
      </style>
    </div>
  );
};
