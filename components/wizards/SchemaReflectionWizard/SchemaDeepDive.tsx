/**
 * Schema Reflection Wizard - Step 3: Deep Dive
 * Rate resonance for each selected schema
 */

import React from 'react';
import { SchemaDefinition } from './schemaContent';
import { SchemaResonance } from '../../../services/schemaReflectionService';

interface SchemaDeepDiveProps {
  schemas: SchemaDefinition[];
  selectedSchemas: SchemaResonance[];
  currentIndex: number;
  onRating: (schema_id: string, rating: 1 | 2 | 3 | 4 | 5) => void;
}

export default function SchemaDeepDive({
  schemas,
  selectedSchemas,
  currentIndex,
  onRating
}: SchemaDeepDiveProps) {
  if (selectedSchemas.length === 0) {
    return <div className="text-slate-400">No schemas selected</div>;
  }

  const current = selectedSchemas[currentIndex];
  const schema = schemas.find(s => s.schema_id === current.schema_id);

  if (!schema) {
    return <div className="text-slate-400">Schema not found</div>;
  }

  const handleRatingClick = (rating: 1 | 2 | 3 | 4 | 5) => {
    onRating(schema.schema_id, rating);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Progress Indicator */}
      <div className="text-xs text-slate-500">
        Schema {currentIndex + 1} of {selectedSchemas.length}
      </div>

      {/* Schema Title */}
      <div>
        <h3 className="text-2xl font-serif text-amber-50 mb-2">
          {schema.plain_name}
        </h3>
        <p className="text-slate-300 leading-relaxed mb-4">
          {schema.full_description}
        </p>
      </div>

      {/* How It Shows Up */}
      <div>
        <h4 className="text-sm font-semibold text-amber-200 mb-3">How This Might Show Up</h4>
        <ul className="space-y-2">
          {schema.example_manifestations.map((manifestation, i) => (
            <li key={i} className="text-slate-300 flex gap-3">
              <span className="text-amber-400 flex-shrink-0">◆</span>
              <span className="leading-relaxed">{manifestation}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Common Origins */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
        <h4 className="text-xs font-semibold text-amber-200 uppercase tracking-wider mb-2">
          Common Origins
        </h4>
        <p className="text-sm text-slate-300 leading-relaxed">
          {schema.common_origins}
        </p>
      </div>

      {/* Resonance Rating */}
      <div>
        <h4 className="text-sm font-semibold text-amber-200 mb-4">
          How much does this resonate with you?
        </h4>
        <div className="flex items-center gap-3 justify-center">
          {[1, 2, 3, 4, 5].map(rating => (
            <button
              key={rating}
              onClick={() => handleRatingClick(rating as 1 | 2 | 3 | 4 | 5)}
              className={`w-12 h-12 rounded-full transition-all transform hover:scale-110 active:scale-95 ${
                current.resonance_rating >= rating
                  ? 'bg-amber-500 shadow-lg shadow-amber-500/30 text-slate-900 font-bold'
                  : 'bg-slate-700 hover:bg-slate-600 text-slate-400'
              }`}
              title={`Rate ${rating}/5`}
            >
              {rating}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500 text-center mt-3">
          {current.resonance_rating > 0 ? (
            <span>
              Your rating: <span className="text-amber-400 font-semibold">{current.resonance_rating}/5</span>
            </span>
          ) : (
            <span>Tap a circle to rate</span>
          )}
        </div>
      </div>

      {/* Navigation Info */}
      <div className="text-xs text-slate-500 text-center">
        {currentIndex === selectedSchemas.length - 1 ? (
          <span>This is the last schema. Click Next to continue to reflection.</span>
        ) : (
          <span>Click Next to rate the next schema.</span>
        )}
      </div>
    </div>
  );
}
