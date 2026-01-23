/**
 * AXIS Anchor Editor
 * Create or edit identity anchor
 */

import React, { useState } from 'react';

interface AXISAnchorEditorProps {
  initialValue?: string;
  onSave: (content: string) => void;
  isCreating: boolean;
}

export default function AXISAnchorEditor({
  initialValue = '',
  onSave,
  isCreating,
}: AXISAnchorEditorProps) {
  const [content, setContent] = useState(initialValue);

  const canSave = content.trim().length > 20;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-amber-200 mb-3 uppercase tracking-wider">
          {isCreating ? 'Create Your Identity Anchor' : 'Edit Your Identity Anchor'}
        </label>
        <p className="text-xs text-slate-500 mb-3">
          A free-text description of who you are. Include values, life context, preferences for interaction, constraints.
        </p>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="I'm a 34-year-old engineer navigating career transition. I value directness and dislike platitudes. Working on being less conflict-avoidant."
          rows={4}
          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors resize-none"
        />
        {content.length > 0 && (
          <p className="text-xs text-slate-500 mt-2">
            {content.length} characters {content.length < 20 && '(minimum 20)'}
          </p>
        )}
      </div>
      <button
        onClick={() => onSave(content)}
        disabled={!canSave}
        className="w-full px-4 py-2 bg-amber-600 text-amber-50 rounded-lg hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
      >
        {isCreating ? 'Create Anchor' : 'Save Changes'}
      </button>
    </div>
  );
}
