/**
 * Schema Reflection Wizard - Step 1: Intro
 * Introduces schemas and sets expectations
 */

import React from 'react';

export default function SchemaIntro() {
  return (
    <div className="space-y-6 max-w-prose">
      <div>
        <h3 className="text-xl font-serif text-amber-50 mb-3">Welcome to Schema Reflection</h3>
        <p className="text-slate-300 leading-relaxed">
          Schemas are emotional blueprints formed in childhood. They're patterns of beliefs, feelings, and behaviors that shape how you experience relationships, your own capabilities, and your worth.
        </p>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-amber-200 mb-2">What You'll Explore</h4>
        <ul className="space-y-2">
          <li className="text-slate-300 flex gap-3">
            <span className="text-amber-400 flex-shrink-0">•</span>
            <span>7 common emotional schemas across different life domains</span>
          </li>
          <li className="text-slate-300 flex gap-3">
            <span className="text-amber-400 flex-shrink-0">•</span>
            <span>How each pattern might show up in your own life</span>
          </li>
          <li className="text-slate-300 flex gap-3">
            <span className="text-amber-400 flex-shrink-0">•</span>
            <span>A personalized reflection on the pattern that resonates most</span>
          </li>
        </ul>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-amber-200 mb-2">Important Notes</h4>
        <ul className="space-y-2">
          <li className="text-slate-300 text-sm flex gap-3">
            <span className="text-amber-400 flex-shrink-0">✓</span>
            <span>This is reflection, not diagnosis. Schemas exist on a spectrum.</span>
          </li>
          <li className="text-slate-300 text-sm flex gap-3">
            <span className="text-amber-400 flex-shrink-0">✓</span>
            <span>No schema is "bad." Each developed as a way to protect you.</span>
          </li>
          <li className="text-slate-300 text-sm flex gap-3">
            <span className="text-amber-400 flex-shrink-0">✓</span>
            <span>Awareness is the first step toward change and healing.</span>
          </li>
        </ul>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
        <p className="text-xs text-slate-400 italic">
          Schema Therapy is a structured, evidence-based approach developed by Dr. Jeffrey Young. If you find these patterns deeply affecting your life, working with a trained therapist can be transformative.
        </p>
      </div>
    </div>
  );
}
