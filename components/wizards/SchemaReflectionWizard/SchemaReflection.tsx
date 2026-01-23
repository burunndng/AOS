/**
 * Schema Reflection Wizard - Step 4: Reflection
 * Journaling and reflection on primary schema
 */

import React, { useState } from 'react';
import { SchemaDefinition } from './schemaContent';
import { Loader } from 'lucide-react';

interface SchemaReflectionProps {
  schema: SchemaDefinition;
  questions: string[];
  reflectionText: string;
  onReflectionChange: (text: string) => void;
}

export default function SchemaReflection({
  schema,
  questions,
  reflectionText,
  onReflectionChange
}: SchemaReflectionProps) {
  const [showQuestions, setShowQuestions] = useState(true);

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Primary Schema Intro */}
      <div>
        <h3 className="text-2xl font-serif text-amber-50 mb-2">
          Reflect on {schema.plain_name}
        </h3>
        <p className="text-slate-400 text-sm">
          This is the pattern that resonated most strongly with you. Take time to explore what comes up.
        </p>
      </div>

      {/* Reflection Questions */}
      {showQuestions && questions.length > 0 && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <div className="flex items-start justify-between mb-3">
            <h4 className="text-sm font-semibold text-amber-200">Reflection Questions</h4>
            <button
              onClick={() => setShowQuestions(false)}
              className="text-xs text-slate-500 hover:text-slate-400 transition-colors"
            >
              Hide
            </button>
          </div>
          <ul className="space-y-3">
            {questions.map((q, i) => (
              <li key={i} className="text-sm text-slate-300 leading-relaxed flex gap-3">
                <span className="text-amber-400 flex-shrink-0 font-semibold">{i + 1}.</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-500 mt-3 italic">
            You don't need to answer these directly—let them guide your reflection.
          </p>
        </div>
      )}

      {!showQuestions && (
        <button
          onClick={() => setShowQuestions(true)}
          className="text-xs text-amber-400 hover:text-amber-300 transition-colors"
        >
          Show questions
        </button>
      )}

      {/* Reflection Textarea */}
      <div>
        <label className="block text-sm font-semibold text-amber-200 mb-3">
          Your Reflection
        </label>
        <textarea
          value={reflectionText}
          onChange={e => onReflectionChange(e.target.value)}
          placeholder="What comes up for you as you explore this pattern?

You might consider:
• When you first noticed this pattern
• How it shows up in your relationships
• What it costs you
• What you'd like to be different
• Any insights or memories that arise

This is private reflection. There's no 'right' answer."
          className="w-full h-48 px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors resize-none"
          style={{ lineHeight: '1.6' }}
        />
        <div className="text-xs text-slate-500 mt-2">
          {reflectionText.length} characters
        </div>
      </div>

      {/* Optional Note */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
        <p className="text-xs text-slate-400 italic">
          Your reflection will be saved as a private insight in your account. You can return to it anytime to track how your relationship with this pattern evolves.
        </p>
      </div>

      {/* Encouragement */}
      <div className="text-center">
        <p className="text-xs text-slate-500">
          Take your time. There's no rush.
        </p>
      </div>
    </div>
  );
}
