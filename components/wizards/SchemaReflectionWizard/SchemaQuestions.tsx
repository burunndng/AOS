/**
 * Schema Reflection Wizard - Questions Step
 * Progressive disclosure of 18 structured multiple-choice questions
 */

import React, { useState, useEffect } from 'react';
import { SchemaDefinition } from './schemaContent';
import { QuestionResponse } from '../../../services/schemaReflectionService';

interface SchemaQuestionsProps {
  schema: SchemaDefinition;
  questions: QuestionResponse[];
  currentIndex: number;
  onResponseChange: (questionId: string, text: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function SchemaQuestions({
  schema,
  questions,
  currentIndex,
  onResponseChange,
  onNext,
  onBack
}: SchemaQuestionsProps) {
  const [currentResponse, setCurrentResponse] = useState('');
  const [saveIndicator, setSaveIndicator] = useState(false);

  if (questions.length === 0 || currentIndex >= questions.length) {
    return <div className="text-slate-400">No questions available</div>;
  }

  const question = questions[currentIndex];
  const progress = Math.round(((currentIndex + 1) / questions.length) * 100);
  const isLastQuestion = currentIndex === questions.length - 1;

  // Load response on question change
  useEffect(() => {
    setCurrentResponse(question.response || '');
  }, [currentIndex, question]);

  // Auto-save with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentResponse !== question.response) {
        onResponseChange(question.questionId, currentResponse);
        setSaveIndicator(true);
        setTimeout(() => setSaveIndicator(false), 500);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [currentResponse, question.questionId, question.response, onResponseChange]);

  // Handle choice selection
  const handleChoiceClick = (choice: string) => {
    setCurrentResponse(choice);
  };

  // Auto-advance to next question after selection
  const handleSelectAndAdvance = (choice: string) => {
    setCurrentResponse(choice);
    // Give time for state to update before advancing
    setTimeout(() => {
      onResponseChange(question.questionId, choice);
      if (!isLastQuestion) {
        onNext();
      }
    }, 100);
  };

  // Category color mapping
  const getCategoryColor = (category?: string): string => {
    const colorMap: Record<string, string> = {
      'Origins & Development': 'bg-rose-900/40 text-rose-200 border-rose-800',
      'How It Shows Up': 'bg-amber-900/40 text-amber-200 border-amber-800',
      'Impact on Life': 'bg-red-900/40 text-red-200 border-red-800',
      'Coping Strategies': 'bg-emerald-900/40 text-emerald-200 border-emerald-800',
      'Self-Awareness': 'bg-teal-900/40 text-teal-200 border-teal-800',
      'Moving Forward': 'bg-violet-900/40 text-violet-200 border-violet-800'
    };
    return colorMap[category || ''] || 'bg-slate-800 text-slate-200 border-slate-700';
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header with Schema Name */}
      <div>
        <h3 className="text-2xl font-serif text-amber-50 mb-2">
          {schema.plain_name}
        </h3>
        <p className="text-slate-400 text-sm">
          Let's explore this pattern with some focused questions. Select the option that resonates most.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="text-xs text-amber-400 font-semibold">{progress}%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
          <div
            className="bg-gradient-to-r from-amber-500 to-amber-600 h-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Progress Dots */}
      <div className="flex gap-1 justify-start">
        {questions.map((_, i) => (
          <div
            key={i}
            className={`h-2 w-2 rounded-full transition-colors ${
              i < currentIndex ? 'bg-amber-500' : i === currentIndex ? 'bg-amber-400' : 'bg-slate-700'
            }`}
          />
        ))}
      </div>

      {/* Category Badge */}
      {question.category && (
        <div className={`inline-block px-3 py-1 rounded-full border text-xs font-medium ${getCategoryColor(question.category)}`}>
          {question.category}
        </div>
      )}

      {/* Question Text */}
      <div>
        <p className="text-lg leading-relaxed text-amber-50 font-serif">
          {question.question}
        </p>
      </div>

      {/* Multiple Choice Options */}
      <div className="space-y-3">
        {question.choices && question.choices.length > 0 ? (
          question.choices.map((choice, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectAndAdvance(choice)}
              className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all transform hover:scale-102 ${
                currentResponse === choice
                  ? 'bg-amber-600/30 border-amber-500 text-amber-50 shadow-lg'
                  : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-amber-400 hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 transition-all ${
                  currentResponse === choice
                    ? 'bg-amber-500 border-amber-500'
                    : 'border-slate-600'
                }`} />
                <span className="text-sm font-medium">{choice}</span>
              </div>
            </button>
          ))
        ) : (
          <div className="text-slate-400 text-sm">No options available</div>
        )}
      </div>

      {/* Save Indicator */}
      {currentResponse && (
        <div className="flex items-center justify-center">
          {saveIndicator ? (
            <div className="text-xs text-emerald-400 font-medium">
              ✓ Saved
            </div>
          ) : (
            <div className="text-xs text-slate-500">
              {isLastQuestion ? 'Selected. Click Next to analyze.' : 'Auto-advancing to next question...'}
            </div>
          )}
        </div>
      )}

      {/* Navigation Info */}
      <div className="text-xs text-slate-500 text-center">
        {currentIndex === 0 ? (
          <span>You can go back to adjust any previous response after completing all questions.</span>
        ) : (
          <span>Click Back to return to the previous question.</span>
        )}
      </div>
    </div>
  );
}
