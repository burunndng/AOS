import React, { useEffect, useRef, useState } from 'react';
import { MAX_ANSWER_LENGTH, outcomes, steps, type ExperimentOutcome, type FirstSessionExperiment } from './model';

interface Props {
  experiment: FirstSessionExperiment;
  onSave: (experiment: FirstSessionExperiment) => Promise<boolean>;
  onBack: () => void;
}

const button = 'rounded-lg border border-stone-600 px-4 py-3 text-sm text-stone-200 hover:border-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-50';
const input = 'mt-2 w-full min-w-0 rounded-lg border border-stone-600 bg-stone-950 p-3 text-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300';

export default function ExperimentReview({ experiment, onSave, onBack }: Props) {
  const [whatHappened, setWhatHappened] = useState(experiment.review?.whatHappened ?? '');
  const [reflection, setReflection] = useState(experiment.review?.reflection ?? '');
  const [outcome, setOutcome] = useState<ExperimentOutcome | ''>(experiment.review?.outcome ?? '');
  const [baseline, setBaseline] = useState(JSON.stringify([whatHappened, reflection, outcome]));
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const saving = useRef(false);
  const mounted = useRef(true);
  const dirty = baseline !== JSON.stringify([whatHappened, reflection, outcome]);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving.current) return;
    saving.current = true;
    setStatus('saving');
    const now = new Date().toISOString();
    try {
      const ok = await onSave({
        ...experiment,
        updatedAt: now,
        review: { whatHappened, reflection, ...(outcome ? { outcome } : {}), recordedAt: now },
      });
      if (!mounted.current) return;
      setStatus(ok ? 'saved' : 'failed');
      if (ok) setBaseline(JSON.stringify([whatHappened, reflection, outcome]));
    } catch {
      if (mounted.current) setStatus('failed');
    } finally {
      saving.current = false;
    }
  };

  return (
    <div className="space-y-6 text-left">
      <p className="text-sm text-stone-400">Saved in this browser for this account. Not synced across devices.</p>
      <dl className="space-y-4 border-l border-amber-300/40 pl-4">
        {steps.map(({ key, label }) => (
          <div key={key}>
            <dt className="text-sm font-medium text-amber-200">{key === 'prediction' ? 'Your prediction' : key === 'smallTest' ? 'What you planned to notice or try' : label}</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-stone-200">{experiment.answers[key] || 'Not added'}</dd>
          </div>
        ))}
      </dl>
      <form onSubmit={save} className="space-y-5">
        <fieldset disabled={status === 'saving'} className="min-w-0 space-y-5">
          <legend className="font-serif text-xl text-amber-200">Looking back</legend>
          <p className="text-sm text-stone-400">Every question is optional. One observation does not prove a belief true or false.</p>
          <label className="block text-stone-200" htmlFor="experiment-happened">What happened?</label>
          <textarea id="experiment-happened" className={input} rows={3} maxLength={MAX_ANSWER_LENGTH} value={whatHappened} onChange={event => { setWhatHappened(event.target.value); setStatus('idle'); }} />
          <label className="block text-stone-200" htmlFor="experiment-reflection">What do you make of it now?</label>
          <textarea id="experiment-reflection" className={input} rows={3} maxLength={MAX_ANSWER_LENGTH} value={reflection} onChange={event => { setReflection(event.target.value); setStatus('idle'); }} />
          <fieldset className="space-y-2">
            <legend className="mb-3 text-sm text-stone-300">How would you describe the outcome? (optional)</legend>
            {[{ value: '', label: 'No conclusion selected' }, ...outcomes].map(option => (
              <label key={option.value} className="flex cursor-pointer items-start gap-3 rounded-lg border border-stone-700 p-3 text-sm text-stone-200">
                <input className="mt-1 accent-amber-300" type="radio" name="experiment-outcome" value={option.value} checked={outcome === option.value} onChange={() => { setOutcome(option.value as ExperimentOutcome | ''); setStatus('idle'); }} />
                {option.label}
              </label>
            ))}
          </fieldset>
        </fieldset>
        <div role="status" aria-live="polite" className="text-sm text-amber-200">
          {status === 'saving' && 'Saving your outcome…'}
          {status === 'saved' && 'Outcome saved in this browser. Not synced across devices.'}
          {status === 'failed' && "We couldn't save this outcome. Your answers are still on this screen; try again."}
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={button} disabled={status === 'saving'}>Save outcome in this browser</button>
          <button type="button" className={button} disabled={status === 'saving'} onClick={() => {
            if (!dirty || window.confirm('Leave without saving these outcome changes?')) onBack();
          }}>Back to saved experiments</button>
        </div>
      </form>
    </div>
  );
}
