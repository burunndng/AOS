/**
 * Schema Reflection Wizard - Questions Step
 * Progressive disclosure of 18 structured questions
 */

import React, { useState, useEffect, useRef } from 'react';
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
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [saveIndicator, setSaveIndicator] = useState(false);

  if (questions.length === 0 || currentIndex >= questions.length) {
    return <div className="text-slate-400">No questions available</div>;
  }

  const question = questions[currentIndex];
  const progress = Math.round(((currentIndex + 1) / questions.length) * 100);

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
    }, 500);

    return () => clearTimeout(timer);
  }, [currentResponse, question.questionId, question.response, onResponseChange]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.max(150, Math.min(400, textareaRef.current.scrollHeight)) + 'px';
    }
  }, [currentResponse]);

  // Keyboard shortcut: Ctrl+Enter to advance
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onNext();
    }
  };

  // Category color mapping
  const getCategoryColor = (category?: string): string => {
    const colorMap: Record<string, string> = {
      'Origins & Development': 'bg-rose-900/40 text-rose-200 border-rose-800',
      'How It Shows Up': 'bg-amber-900/40 text-amber-200 border-amber-800',
      'Impact on Life': 'bg-red-900/40 text-red-200 border-red-800',
      'Coping Strategies': 'bg-emerald-900/40 text-emerald-200 border-emerald-800',
      'Self-Awareness': 'bg-blue-900/40 text-blue-200 border-blue-800',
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
          Let's explore this pattern with some focused questions. Take your time with each response.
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

      {/* Response Textarea */}
      <div className="space-y-3">
        <textarea
          ref={textareaRef}
          value={currentResponse}
          onChange={e => setCurrentResponse(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your response here... There's no 'right' answer—just share what's true for you."
          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors resize-none"
          style={{ lineHeight: '1.6', minHeight: '150px' }}
        />

        {/* Character Count and Save Indicator */}
        <div className="flex items-center justify-between">
          <div className="text-xs text-slate-500">
            {currentResponse.length} characters
          </div>
          {saveIndicator && (
            <div className="text-xs text-emerald-400 font-medium">
              ✓ Saved
            </div>
          )}
        </div>
      </div>

      {/* Hint */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
        <p className="text-xs text-slate-400 italic">
          {currentIndex < questions.length - 1
            ? 'Ctrl+Enter to move to the next question'
            : 'This is the last question. Click Next when ready to continue.'}
        </p>
      </div>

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
