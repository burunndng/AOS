import React, { useEffect, useReducer, useRef, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { exampleAnswers, exampleNotes, privacyCopy, prompts, unsavedCopy } from './content';
import { listExperiments, saveExperiment } from './experimentService';
import { emptyAnswers, formatSummary, MAX_ANSWER_LENGTH, steps, type AnswerKey, type FirstSessionAnswers, type FirstSessionExperiment } from './model';
import ExperimentReview from './ExperimentReview';

type View = 'entry' | 'exercise' | 'summary' | 'savedList' | 'review';
type State = {
  view: View;
  mode: 'example' | 'personal';
  step: number;
  editing: boolean;
  id: string;
  createdAt: string;
  answers: FirstSessionAnswers;
  saved: FirstSessionExperiment | null;
};
type Action =
  | { type: 'start'; mode: State['mode']; id: string; createdAt: string }
  | { type: 'answer'; key: AnswerKey; value: string }
  | { type: 'step'; step: number; editing?: boolean }
  | { type: 'view'; view: View }
  | { type: 'saved'; experiment: FirstSessionExperiment }
  | { type: 'open'; experiment: FirstSessionExperiment };
const initial: State = { view: 'entry', mode: 'example', step: 0, editing: false, id: '', createdAt: '', answers: emptyAnswers, saved: null };
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'start': return { ...initial, view: 'exercise', mode: action.mode, id: action.id, createdAt: action.createdAt, answers: { ...emptyAnswers } };
    case 'answer': return { ...state, answers: { ...state.answers, [action.key]: action.value } };
    case 'step': return { ...state, view: 'exercise', step: action.step, editing: action.editing ?? false };
    case 'view': return { ...state, view: action.view };
    case 'saved': return { ...state, saved: action.experiment };
    case 'open': return { ...initial, view: 'review', mode: 'personal', saved: action.experiment, id: action.experiment.id, createdAt: action.experiment.createdAt, answers: action.experiment.answers };
  }
}

const button = 'rounded-lg border border-stone-600 px-4 py-3 text-sm font-medium text-stone-200 hover:border-amber-300 hover:text-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-wait disabled:opacity-50';
const primary = `${button} bg-amber-200 text-stone-950 hover:text-stone-950 hover:bg-amber-100`;

export default function FirstSessionJourney({ onBrowse }: { onBrowse: () => void }) {
  const { user } = useAuth();
  const ownerId = user?.id ?? null;
  return <AccountJourney key={ownerId ?? 'anonymous'} ownerId={ownerId} onBrowse={onBrowse} />;
}

function AccountJourney({ ownerId, onBrowse }: { ownerId: string | null; onBrowse: () => void }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [listState, setListState] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle');
  const [experiments, setExperiments] = useState<FirstSessionExperiment[]>([]);
  const [unreadableCount, setUnreadableCount] = useState(0);
  const saving = useRef(false);
  const mounted = useRef(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const hasNavigated = useRef(false);
  const dirty = state.mode === 'personal' && state.view !== 'entry' && state.view !== 'savedList' && state.view !== 'review'
    && JSON.stringify(state.answers) !== JSON.stringify(state.saved?.answers ?? emptyAnswers);
  const current = steps[state.step];
  const answers = state.mode === 'example' ? exampleAnswers : state.answers;

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (hasNavigated.current) heading.current?.focus();
    hasNavigated.current = true;
  }, [state.view, state.step]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const mayLeave = () => !dirty || window.confirm('Leave without saving these answers? Unsaved answers will be lost.');
  const start = (mode: State['mode']) => {
    if (!mayLeave()) return;
    setError(''); setMessage(''); setSaveStatus('idle');
    dispatch({ type: 'start', mode, id: mode === 'personal' ? crypto.randomUUID() : '', createdAt: new Date().toISOString() });
  };
  const leave = (action: () => void) => { if (mayLeave()) action(); };
  const next = () => {
    if (state.mode === 'personal' && state.step < 2 && !state.answers[current.key].trim()) {
      setError('Add a few words before continuing.');
      return;
    }
    setError('');
    if (state.step === steps.length - 1) dispatch({ type: 'view', view: 'summary' });
    else dispatch({ type: 'step', step: state.step + 1 });
  };
  const persist = async (experiment: FirstSessionExperiment): Promise<boolean> => {
    if (!ownerId || !mounted.current || saving.current) return false;
    saving.current = true;
    try {
      const result = await saveExperiment(ownerId, experiment);
      if (!mounted.current) return false;
      if (result.ok === true) {
        dispatch({ type: 'saved', experiment: result.experiment });
        return true;
      }
      setMessage(result.message);
      return false;
    } catch {
      if (mounted.current) setMessage("We couldn't save this experiment. Your answers are still on this screen; try again.");
      return false;
    } finally {
      saving.current = false;
    }
  };
  const save = async () => {
    if (!ownerId || saving.current) return;
    setSaveStatus('saving'); setMessage('');
    const ok = await persist({
      version: 1, id: state.id, ownerId, createdAt: state.createdAt,
      updatedAt: new Date().toISOString(), answers: state.answers,
      ...(state.saved?.review ? { review: state.saved.review } : {}),
    });
    if (mounted.current) setSaveStatus(ok ? 'saved' : 'failed');
  };
  const load = async () => {
    if (!ownerId || !mounted.current) return;
    dispatch({ type: 'view', view: 'savedList' });
    setListState('loading'); setExperiments([]); setUnreadableCount(0);
    try {
      const result = await listExperiments(ownerId);
      if (!mounted.current) return;
      setExperiments(result.experiments); setUnreadableCount(result.unreadableCount); setListState('ready');
    } catch {
      if (mounted.current) setListState('failed');
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(formatSummary(answers));
      if (mounted.current) setMessage('Summary copied.');
    } catch {
      if (mounted.current) setMessage('Copy was unavailable. You can select and copy the summary above.');
    }
  };
  const title = state.view === 'entry' ? 'Explore something that feels stuck'
    : state.view === 'savedList' ? 'Saved experiments in this browser'
    : state.view === 'review' ? 'Revisit your experiment'
    : state.view === 'summary' ? state.mode === 'example' ? 'What Alex can take away' : 'Your takeaway'
    : state.mode === 'example' ? `Alex’s ${current.label.toLowerCase()}` : current.label;

  return (
    <section aria-labelledby="first-session-title" className="my-8 min-w-0 rounded-2xl border border-amber-300/25 bg-stone-900/80 p-5 text-left sm:p-8">
      <p className="mb-3 font-mono text-xs uppercase tracking-widest text-amber-200/80">A small way to learn more</p>
      <h2 ref={heading} tabIndex={-1} id="first-session-title" className="mb-5 font-serif text-2xl font-light leading-tight text-amber-200 outline-none sm:text-3xl">{title}</h2>
      {state.view === 'entry' && <>
        <p className="max-w-2xl leading-relaxed text-stone-200">Sometimes we react to a situation based on what we expect will happen. This exercise helps you make that expectation visible, consider other possibilities and choose a small way to learn more.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button className={primary} onClick={() => start('example')}>Try a worked example</button>
          <button className={button} onClick={() => start('personal')}>Use my own situation</button>
          <button className={button} onClick={onBrowse}>Explore all practices</button>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-stone-400">{privacyCopy}</p>
        <p className="mt-2 text-sm leading-relaxed text-stone-400">{unsavedCopy}</p>
        {ownerId && <button className={`${button} mt-5`} onClick={() => void load()}>Saved experiments in this browser</button>}
      </>}
      {state.view === 'exercise' && <>
        <p aria-live="polite" className="mb-4 font-mono text-xs text-stone-400">{state.mode === 'example' ? 'Worked example' : 'Your situation'} · Step {state.step + 1} of {steps.length}</p>
        <div className="mb-6 flex gap-1" aria-hidden="true">{steps.map((step, index) => <span key={step.key} className={`h-1 flex-1 rounded-full ${index <= state.step ? 'bg-amber-200' : 'bg-stone-700'}`} />)}</div>
        {state.mode === 'example' ? <>
          <p className="mb-4 whitespace-pre-wrap break-words border-l border-amber-300/50 pl-4 text-lg leading-relaxed text-stone-100">{exampleAnswers[current.key]}</p>
          <p className="text-sm leading-relaxed text-stone-400">{exampleNotes[current.key]}</p>
        </> : <>
          <label className="block text-lg text-stone-100" htmlFor="first-session-answer">{prompts[current.key].question}</label>
          <p id="first-session-guidance" className="my-3 text-sm leading-relaxed text-stone-400">{prompts[current.key].guidance} {state.step > 1 ? 'Optional.' : 'A few words are enough.'}</p>
          <textarea id="first-session-answer" rows={5} maxLength={MAX_ANSWER_LENGTH} value={state.answers[current.key]} aria-required={state.step < 2} aria-invalid={!!error} aria-describedby={`first-session-guidance${error ? ' first-session-error' : ''}`} className="w-full min-w-0 rounded-lg border border-stone-600 bg-stone-950 p-4 text-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300" onChange={event => {
            dispatch({ type: 'answer', key: current.key, value: event.target.value }); setError(''); setSaveStatus('idle'); setMessage('');
          }} />
          {error && <p id="first-session-error" role="alert" className="mt-2 text-sm text-amber-200">{error}</p>}
          <p className="mt-2 text-xs text-stone-400">{state.answers[current.key].length} / {MAX_ANSWER_LENGTH} characters · save explicitly from your summary</p>
        </>}
        <div className="mt-6 flex flex-wrap gap-3">
          {state.step > 0 && <button className={button} onClick={() => { setError(''); dispatch({ type: 'step', step: state.step - 1, editing: state.editing }); }}>Back</button>}
          <button className={primary} onClick={next}>{state.step === steps.length - 1 ? state.mode === 'example' ? 'See the example summary' : 'See my summary' : 'Continue'}</button>
          {state.mode === 'personal' && state.step > 1 && !state.answers[current.key] && <button className={button} onClick={next}>Skip this question</button>}
          {state.editing && <button className={button} onClick={() => {
            if (state.step < 2 && !state.answers[current.key].trim()) { setError('Add a few words before continuing.'); return; }
            dispatch({ type: 'view', view: 'summary' });
          }}>Back to summary</button>}
        </div>
      </>}
      {state.view === 'summary' && <>
        <dl className="space-y-5 border-l border-amber-300/40 pl-4">
          {steps.map(({ key, label }, index) => <div key={key}>
            <dt className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-amber-200">{label}
              {state.mode === 'personal' && <button disabled={saveStatus === 'saving'} className="rounded px-2 py-1 text-xs text-stone-300 underline underline-offset-4 focus-visible:outline focus-visible:outline-amber-300" aria-label={`Edit ${label}`} onClick={() => { setError(''); setMessage(''); dispatch({ type: 'step', step: index, editing: true }); }}>Edit</button>}
            </dt>
            <dd className="mt-2 whitespace-pre-wrap break-words leading-relaxed text-stone-200">{answers[key] || 'Not added'}</dd>
          </div>)}
        </dl>
        <p className="mt-5 text-sm text-stone-400">One observation does not prove a belief true or false. You can decide whether another test or a different approach makes sense.</p>
        {state.mode === 'personal' && !ownerId && <p className="mt-4 text-sm text-amber-200">Sign in before starting an exercise you want to save. For now, you can copy this summary. {unsavedCopy}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {state.mode === 'personal' && ownerId && <button className={primary} disabled={saveStatus === 'saving'} onClick={() => void save()}>Save in this browser</button>}
          <button className={button} disabled={saveStatus === 'saving'} onClick={() => void copy()}>Copy summary</button>
          {state.mode === 'example' && <button className={primary} onClick={() => start('personal')}>Use my own situation</button>}
          {state.mode === 'personal' && state.saved && <button className={button} disabled={saveStatus === 'saving'} onClick={() => leave(() => dispatch({ type: 'open', experiment: state.saved! }))}>Record what happened</button>}
          <button className={button} disabled={saveStatus === 'saving'} onClick={() => leave(onBrowse)}>Explore all practices</button>
        </div>
        <p role="status" aria-live="polite" className="mt-4 text-sm text-amber-200">
          {saveStatus === 'saving' ? 'Saving your experiment…' : saveStatus === 'saved' ? 'Saved in this browser for this account. Not synced across devices.' : ''}
        </p>
        {message && <p role={saveStatus === 'failed' ? 'alert' : 'status'} className="mt-3 text-sm text-amber-200">{message}</p>}
      </>}
      {state.view === 'savedList' && <>
        <p className="mb-4 text-sm text-stone-400">Only this account’s experiments saved in this browser. Not synced across devices.</p>
        {listState === 'loading' && <p role="status" className="text-stone-300">Opening saved experiments…</p>}
        {listState === 'failed' && <div className="space-y-4"><p role="alert" className="text-amber-200">We couldn't open saved experiments. Try again.</p><button className={button} onClick={() => void load()}>Try again</button></div>}
        {listState === 'ready' && <>
          {unreadableCount > 0 && <p role="status" className="mb-4 text-amber-200">Some saved experiments could not be opened.</p>}
          {experiments.length === 0 && <p className="text-stone-300">No saved experiments in this browser for this account yet.</p>}
          <ul className="space-y-3">{experiments.map(experiment => <li key={experiment.id}>
            <button className={`${button} w-full text-left`} onClick={() => dispatch({ type: 'open', experiment })}>
              <span className="block break-words">{experiment.answers.situation.slice(0, 120)}</span>
              <time className="mt-2 block text-xs text-stone-400" dateTime={experiment.createdAt}>{new Date(experiment.createdAt).toLocaleDateString()}</time>
            </button>
          </li>)}</ul>
        </>}
      </>}
      {state.view === 'review' && state.saved && <ExperimentReview key={state.saved.id} experiment={state.saved} onSave={persist} onBack={() => void load()} />}
      {state.view !== 'entry' && state.view !== 'review' && <button className={`${button} mt-6`} disabled={saveStatus === 'saving'} onClick={() => leave(() => dispatch({ type: 'view', view: 'entry' }))}>Close exercise</button>}
    </section>
  );
}
