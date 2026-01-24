/**
 * AXIS Anchor Editor
 * Create or edit identity anchor
 */

import React, { useState } from 'react';

const MAX_ANCHOR_LENGTH = 500;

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
  const [content, setContent] = useState(initialValue.slice(0, MAX_ANCHOR_LENGTH));

  const canSave = content.trim().length > 20 && content.length <= MAX_ANCHOR_LENGTH;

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
          onChange={(e) => {
            const newValue = e.target.value.slice(0, MAX_ANCHOR_LENGTH);
            setContent(newValue);
          }}
          placeholder="I'm a 34-year-old engineer navigating career transition. I value directness and dislike platitudes. Working on being less conflict-avoidant."
          rows={4}
          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors resize-none"
        />
        <div className="flex justify-between items-end mt-2">
          <p className="text-xs text-slate-500">
            {content.length} / {MAX_ANCHOR_LENGTH} characters
          </p>
          {content.length < 20 && content.length > 0 && (
            <p className="text-xs text-amber-600">(minimum 20 characters)</p>
          )}
        </div>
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
