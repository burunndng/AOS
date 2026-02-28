import React, { useState } from 'react';
import { X, ChevronRight, ChevronLeft, CheckCircle } from 'lucide-react';
import type { SexologyProtocol, ProtocolStep } from '../../../data/sexologyProtocols';

interface ProtocolPanelProps {
  protocol: SexologyProtocol;
  onComplete: (debriefContext: string) => void;
  onDismiss: () => void;
}

const STEP_TYPE_ICONS: Record<string, string> = {
  instruction: '○',
  breathe: '◎',
  notice: '◉',
  reflect: '◈',
  write: '◇',
  action: '▸',
};

export default function ProtocolPanel({ protocol, onComplete, onDismiss }: ProtocolPanelProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [userResponse, setUserResponse] = useState('');
  const [responses, setResponses] = useState<string[]>(
    new Array(protocol.steps.length).fill('')
  );

  const currentStep = protocol.steps[stepIndex];
  const isLastStep = stepIndex === protocol.steps.length - 1;
  const isFirstStep = stepIndex === 0;
  const progress = ((stepIndex + 1) / protocol.steps.length) * 100;

  const handleNext = () => {
    // Save response for this step
    const updated = [...responses];
    updated[stepIndex] = userResponse;
    setResponses(updated);

    if (isLastStep) {
      // Build debrief context from responses
      const context = protocol.steps
        .map((step, i) => {
          if (step.prompt && updated[i]) {
            return `${step.prompt}\n→ ${updated[i]}`;
          }
          return null;
        })
        .filter(Boolean)
        .join('\n\n');
      onComplete(context);
    } else {
      setStepIndex(stepIndex + 1);
      setUserResponse(responses[stepIndex + 1] || '');
    }
  };

  const handleBack = () => {
    const updated = [...responses];
    updated[stepIndex] = userResponse;
    setResponses(updated);
    setStepIndex(stepIndex - 1);
    setUserResponse(responses[stepIndex - 1] || '');
  };

  return (
    <div className="absolute inset-0 bg-stone-950/98 z-10 flex flex-col rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 sm:p-5 border-b border-rose-500/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-rose-400 font-mono uppercase tracking-widest">Protocol</span>
          </div>
          <h2 className="text-lg font-semibold text-slate-100 mt-0.5">{protocol.name}</h2>
        </div>
        <button
          onClick={onDismiss}
          className="p-2 hover:bg-rose-500/10 rounded-lg transition text-slate-400 hover:text-slate-200"
          title="Exit protocol"
        >
          <X size={20} />
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-0.5 bg-stone-800">
        <div
          className="h-full bg-rose-500/60 transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step counter */}
      <div className="px-4 sm:px-5 py-2 flex items-center gap-2">
        {protocol.steps.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i < stepIndex ? 'bg-rose-500' : i === stepIndex ? 'bg-rose-400' : 'bg-stone-700'
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span className="text-rose-400 text-lg mt-0.5 font-mono flex-shrink-0">
            {STEP_TYPE_ICONS[currentStep.type] || '○'}
          </span>
          <div className="flex-1">
            <StepContent step={currentStep} />
          </div>
        </div>

        {currentStep.prompt && (
          <div className="mt-2">
            <p className="text-xs text-rose-400/80 mb-2 font-mono">{currentStep.prompt}</p>
            <textarea
              value={userResponse}
              onChange={e => setUserResponse(e.target.value)}
              placeholder="Your response (optional — for yourself, not sent anywhere)"
              rows={3}
              className="w-full bg-stone-900/80 border border-rose-500/20 rounded-lg px-4 py-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-rose-500/40 resize-none text-sm leading-relaxed"
            />
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="p-4 sm:p-5 border-t border-rose-500/10 flex items-center justify-between gap-3">
        <button
          onClick={handleBack}
          disabled={isFirstStep}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-stone-800 transition disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} /> Back
        </button>

        <span className="text-xs text-slate-500 font-mono">
          {stepIndex + 1} / {protocol.steps.length}
        </span>

        <button
          onClick={handleNext}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm bg-rose-600 hover:bg-rose-500 text-white font-medium transition"
        >
          {isLastStep ? (
            <>Done <CheckCircle size={16} /></>
          ) : (
            <>Next <ChevronRight size={16} /></>
          )}
        </button>
      </div>
    </div>
  );
}

function StepContent({ step }: { step: ProtocolStep }) {
  return (
    <div className="space-y-2">
      <p className="text-slate-100 leading-relaxed text-sm sm:text-base">{step.instruction}</p>
      {step.duration && (
        <p className="text-xs text-slate-500 font-mono">~ {step.duration}</p>
      )}
    </div>
  );
}
