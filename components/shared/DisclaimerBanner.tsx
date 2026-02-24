import React from 'react';

export function DisclaimerBanner() {
  return (
    <div className="bg-rose-950/40 border border-rose-800/50 rounded-lg p-3 mb-4">
      <p className="text-xs text-rose-300 leading-relaxed">
        <strong>Disclaimer:</strong> This tool is for self-exploration and personal development, not therapy or medical treatment.
        If you are in crisis, contact the{' '}
        <strong>988 Suicide & Crisis Lifeline</strong> (call or text 988) or your local emergency services immediately.
      </p>
    </div>
  );
}
