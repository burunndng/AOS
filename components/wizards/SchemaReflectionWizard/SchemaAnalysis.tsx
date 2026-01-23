/**
 * Schema Reflection Wizard - Analysis Step
 * Display AI-generated insights about the schema responses
 */

import React, { useState } from 'react';
import { SchemaDefinition } from './schemaContent';
import { AIAnalysisResult } from '../../../services/schemaReflectionService';
import { ChevronDown } from 'lucide-react';

interface SchemaAnalysisProps {
  schema: SchemaDefinition;
  analysis: AIAnalysisResult;
  isLoading: boolean;
}

export default function SchemaAnalysis({
  schema,
  analysis,
  isLoading
}: SchemaAnalysisProps) {
  const [expandedNarrative, setExpandedNarrative] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-2xl animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-3/4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-slate-800 rounded w-full"></div>
          <div className="h-4 bg-slate-800 rounded w-5/6"></div>
          <div className="h-4 bg-slate-800 rounded w-4/6"></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-20 bg-slate-800 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  // Severity badge styling
  const getSeverityStyle = (assessment: string): string => {
    if (assessment.toLowerCase().includes('low')) {
      return 'bg-blue-900/40 text-blue-200 border-blue-800';
    } else if (assessment.toLowerCase().includes('moderate')) {
      return 'bg-amber-900/40 text-amber-200 border-amber-800';
    } else if (assessment.toLowerCase().includes('significant')) {
      return 'bg-orange-900/40 text-orange-200 border-orange-800';
    } else {
      return 'bg-red-900/40 text-red-200 border-red-800';
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-serif text-amber-50 mb-2">
          Analysis of Your Responses
        </h3>
        <p className="text-slate-400 text-sm">
          Here's what emerged from your reflections on {schema.plain_name}
        </p>
      </div>

      {/* Key Themes */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-amber-200 uppercase tracking-wider">
          Key Themes
        </h4>
        <div className="space-y-2">
          {analysis.key_themes.map((theme, i) => (
            <div
              key={i}
              className="flex gap-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700"
            >
              <span className="text-amber-400 font-bold flex-shrink-0">✦</span>
              <span className="text-slate-200 leading-relaxed">{theme}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Severity Assessment */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-amber-200 uppercase tracking-wider">
          Severity Assessment
        </h4>
        <div className={`border rounded-lg p-4 ${getSeverityStyle(analysis.severity_assessment)}`}>
          <p className="leading-relaxed">{analysis.severity_assessment}</p>
        </div>
      </div>

      {/* Protective Strategies */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-amber-200 uppercase tracking-wider">
          Protective Strategies You're Already Using
        </h4>
        <div className="space-y-2">
          {analysis.protective_strategies.map((strategy, i) => (
            <div
              key={i}
              className="flex gap-3 p-3 bg-emerald-900/20 rounded-lg border border-emerald-800/40"
            >
              <span className="text-emerald-400 flex-shrink-0 font-semibold">•</span>
              <span className="text-slate-200 leading-relaxed">{strategy}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison to Typical */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-amber-200 uppercase tracking-wider">
          How This Compares to Typical Patterns
        </h4>
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <p className="text-slate-200 leading-relaxed">
            {analysis.comparison_to_typical}
          </p>
        </div>
      </div>

      {/* Personalized Recommendations */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-amber-200 uppercase tracking-wider">
          Personalized Recommendations
        </h4>
        <div className="space-y-3">
          {analysis.personalized_recommendations.map((rec, i) => (
            <div
              key={i}
              className="flex gap-3 p-4 bg-violet-900/20 rounded-lg border border-violet-800/40"
            >
              <span className="text-violet-400 font-bold flex-shrink-0 min-w-fit">
                {i + 1}.
              </span>
              <span className="text-slate-200 leading-relaxed">{rec}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Full Narrative (Expandable) */}
      <div className="space-y-3">
        <button
          onClick={() => setExpandedNarrative(!expandedNarrative)}
          className="flex items-center gap-2 text-sm font-semibold text-amber-200 hover:text-amber-100 transition-colors uppercase tracking-wider"
        >
          Full Analysis Narrative
          <ChevronDown
            className={`w-4 h-4 transition-transform ${expandedNarrative ? 'rotate-180' : ''}`}
          />
        </button>
        {expandedNarrative && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
            <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
              {analysis.raw_analysis}
            </p>
          </div>
        )}
      </div>

      {/* Note */}
      <div className="bg-amber-950/30 border border-amber-900/50 rounded-lg p-3">
        <p className="text-xs text-amber-100 italic">
          This analysis is based on your responses and is meant for self-reflection. For professional guidance, consider working with a Schema Therapy-trained therapist.
        </p>
      </div>
    </div>
  );
}
