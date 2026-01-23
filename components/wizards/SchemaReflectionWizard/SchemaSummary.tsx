/**
 * Schema Reflection Wizard - Step 5: Summary
 * Review and complete
 */

import React from 'react';
import { SchemaDefinition } from './schemaContent';
import { SchemaReflectionSession } from '../../../services/schemaReflectionService';
import { CheckCircle } from 'lucide-react';

interface SchemaSummaryProps {
  session: SchemaReflectionSession;
  schemas: SchemaDefinition[];
  onClose: () => void;
}

export default function SchemaSummary({
  session,
  schemas,
  onClose
}: SchemaSummaryProps) {
  const primarySchema = schemas.find(s => s.schema_id === session.primary_schema);

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Success Message */}
      <div className="flex items-start gap-4 p-6 bg-emerald-950/40 border border-emerald-900/50 rounded-lg">
        <CheckCircle className="w-6 h-6 text-emerald-400 flex-shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-serif text-emerald-50 mb-2">
            Schema Reflection Complete
          </h3>
          <p className="text-emerald-200 text-sm">
            Your reflection has been saved to your Insights. You can return to it anytime to track your progress.
          </p>
        </div>
      </div>

      {/* What You Explored */}
      <div>
        <h4 className="text-sm font-semibold text-amber-200 mb-3 uppercase tracking-wider">
          What You Explored
        </h4>
        <div className="space-y-2">
          {session.explored_schemas.map(exp => {
            const s = schemas.find(x => x.schema_id === exp.schema_id);
            return (
              <div key={exp.schema_id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                <span className="text-slate-300 font-medium">{s?.plain_name}</span>
                <div className="flex items-center gap-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${
                        i < exp.resonance_rating ? 'bg-amber-500' : 'bg-slate-600'
                      }`}
                    />
                  ))}
                  <span className="text-xs text-amber-400 font-semibold ml-1">
                    {exp.resonance_rating}/5
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Primary Schema */}
      {primarySchema && (
        <div>
          <h4 className="text-sm font-semibold text-amber-200 mb-3 uppercase tracking-wider">
            Your Primary Pattern
          </h4>
          <div className="bg-slate-800/50 border-2 border-amber-900/50 rounded-lg p-4">
            <p className="text-base font-serif text-amber-50 mb-2">
              {primarySchema.plain_name}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              {primarySchema.short_description}
            </p>
          </div>
        </div>
      )}

      {/* Your Reflection Preview */}
      {session.reflection_text && (
        <div>
          <h4 className="text-sm font-semibold text-amber-200 mb-3 uppercase tracking-wider">
            Your Reflection
          </h4>
          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
            <p className="text-sm text-slate-300 leading-relaxed line-clamp-4">
              {session.reflection_text}
            </p>
            {session.reflection_text.length > 200 && (
              <p className="text-xs text-slate-500 mt-2">
                (Saved in full to your Insights)
              </p>
            )}
          </div>
        </div>
      )}

      {/* AI Analysis Insights */}
      {session.ai_analysis && (
        <div className="space-y-4 bg-violet-950/20 border border-violet-900/30 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-violet-200 uppercase tracking-wider">
            Key Insights from Your Responses
          </h4>

          {/* Key Themes */}
          {session.ai_analysis.key_themes.length > 0 && (
            <div>
              <p className="text-xs text-violet-300 font-semibold mb-2">Themes That Emerged:</p>
              <div className="space-y-1">
                {session.ai_analysis.key_themes.slice(0, 3).map((theme, i) => (
                  <div key={i} className="text-sm text-slate-300 flex gap-2">
                    <span className="text-violet-400">◆</span>
                    <span>{theme}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Severity Assessment */}
          {session.ai_analysis.severity_assessment && (
            <div>
              <p className="text-xs text-violet-300 font-semibold mb-2">Severity:</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                {session.ai_analysis.severity_assessment}
              </p>
            </div>
          )}

          {/* Top Recommendations */}
          {session.ai_analysis.personalized_recommendations.length > 0 && (
            <div>
              <p className="text-xs text-violet-300 font-semibold mb-2">What Might Help:</p>
              <div className="space-y-1">
                {session.ai_analysis.personalized_recommendations.slice(0, 3).map((rec, i) => (
                  <div key={i} className="text-sm text-slate-300 flex gap-2">
                    <span className="text-violet-400">{i + 1}.</span>
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-slate-500 italic">
            Full analysis has been saved to your Insights for future reference.
          </p>
        </div>
      )}

      {/* Next Steps */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-amber-200 mb-3">Suggested Next Steps</h4>
        <ul className="space-y-2">
          <li className="text-sm text-slate-300 flex gap-3">
            <span className="text-amber-400 flex-shrink-0">→</span>
            <span>Notice when this pattern shows up this week. Awareness is transformative.</span>
          </li>
          <li className="text-sm text-slate-300 flex gap-3">
            <span className="text-amber-400 flex-shrink-0">→</span>
            <span>Explore your pattern history. Where did it begin? What protected you about it?</span>
          </li>
          <li className="text-sm text-slate-300 flex gap-3">
            <span className="text-amber-400 flex-shrink-0">→</span>
            <span>Consider working with a Schema Therapist if this pattern deeply affects your life.</span>
          </li>
          <li className="text-sm text-slate-300 flex gap-3">
            <span className="text-amber-400 flex-shrink-0">→</span>
            <span>Practice self-compassion. This schema developed to protect you.</span>
          </li>
        </ul>
      </div>

      {/* Resources */}
      <div className="text-center pt-4 border-t border-slate-700">
        <p className="text-xs text-slate-500 mb-3">
          Want to explore with a professional?
        </p>
        <a
          href="https://www.psychologytoday.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-xs text-slate-300 hover:text-slate-100 transition-colors"
        >
          Find a Therapist
          <span>↗</span>
        </a>
      </div>
    </div>
  );
}
