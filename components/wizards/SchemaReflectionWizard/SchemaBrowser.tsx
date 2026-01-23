/**
 * Schema Reflection Wizard - Step 2: Browse
 * Browse and select schemas to explore
 */

import React from 'react';
import { SchemaDefinition } from './schemaContent';

interface SchemaBrowserProps {
  schemas: SchemaDefinition[];
  selectedSchemas: Map<string, number>;
  onToggle: (schema_id: string, selected: boolean) => void;
}

// Geometric icon generators
function TriangleIcon() {
  return (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 22 20 2 20" />
    </svg>
  );
}

function OctagonIcon() {
  return (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 2h10l5 5v10l-5 5H7l-5-5V7z" />
    </svg>
  );
}

function HexagonIcon() {
  return (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 12l3-5.196V6.804L3 12m9-8v15m0-15l3-5.196h6l3 5.196v9.608L15 21.804H9L6 16.608V6.804m0 0l3 5.196h6l3-5.196" />
    </svg>
  );
}

function HexagonIconSimple() {
  return (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M8 5l4-3 4 3 3 5-3 5-4 3-4-3-3-5z" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function CircleIcon() {
  return (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

function SquareIcon() {
  return (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" />
    </svg>
  );
}

function getIconComponent(iconType: string) {
  switch (iconType) {
    case 'triangle':
      return <TriangleIcon />;
    case 'octagon':
      return <OctagonIcon />;
    case 'hexagon':
      return <HexagonIconSimple />;
    case 'star':
      return <StarIcon />;
    case 'moon':
      return <MoonIcon />;
    case 'circle':
      return <CircleIcon />;
    case 'square':
      return <SquareIcon />;
    default:
      return <CircleIcon />;
  }
}

export default function SchemaBrowser({
  schemas,
  selectedSchemas,
  onToggle
}: SchemaBrowserProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-serif text-amber-50 mb-2">Explore Emotional Patterns</h3>
        <p className="text-slate-400 text-sm">
          Select one or more schemas that resonate with you. You'll dive deeper into each one.
        </p>
      </div>

      {/* Schema Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {schemas.map(schema => (
          <button
            key={schema.schema_id}
            onClick={() => onToggle(schema.schema_id, !selectedSchemas.has(schema.schema_id))}
            className={`p-4 rounded-lg border-2 transition-all transform hover:scale-105 text-left ${
              selectedSchemas.has(schema.schema_id)
                ? 'border-amber-500 bg-amber-950/30 shadow-lg shadow-amber-900/20'
                : 'border-slate-700 bg-slate-900/50 hover:border-slate-600'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`flex-shrink-0 mt-1 ${selectedSchemas.has(schema.schema_id) ? 'text-amber-400' : 'text-slate-500'}`}>
                {getIconComponent(schema.icon_type)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-slate-100 text-sm mb-1">
                  {schema.plain_name}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {schema.short_description}
                </p>
              </div>
            </div>

            {selectedSchemas.has(schema.schema_id) && (
              <div className="mt-3 flex items-center gap-2 text-xs text-amber-300">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400" />
                Sounds like me
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Selection Counter */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800/50 rounded-lg border border-slate-700">
        <span className="text-sm text-slate-300">
          {selectedSchemas.size === 0 ? (
            <span className="text-slate-500">Select at least one to continue</span>
          ) : (
            <span>
              You've selected <span className="font-semibold text-amber-400">{selectedSchemas.size}</span> schema{selectedSchemas.size !== 1 ? 's' : ''}
            </span>
          )}
        </span>
      </div>

      {selectedSchemas.size > 0 && (
        <p className="text-xs text-slate-500 px-4">
          Next, you'll rate how much each resonates with you on a scale of 1-5.
        </p>
      )}
    </div>
  );
}
