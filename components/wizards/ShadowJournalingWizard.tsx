/**
 * Shadow Journaling Wizard
 * 3-phase wizard: Welcome → Exercise → Reflection
 */

import React, { useState, useEffect } from 'react';
import { X, ArrowRight, ArrowLeft, BookOpen, Sparkles, Heart, Download } from 'lucide-react';
import { SHADOW_EXERCISES } from '../../services/shadowExercises';
import { getShadowReflection, normalizeUserEntry } from '../../services/shadowGuideService';
import { detectCrisisLevel } from '../../utils/crisisDetection';
import SafetyBanner from '../shared/SafetyBanner';
import type {
  ShadowSessionResult,
  ShadowExerciseId,
  ShadowExerciseTemplate,
  CrisisLevel,
  IntegratedInsight
} from '../../types';

interface ShadowJournalingWizardProps {
  onClose: () => void;
  onComplete: (session: ShadowSessionResult) => void;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
}

type WizardPhase = 'welcome' | 'choose-exercise' | 'exercise-form' | 'reflection' | 'closing';

export default function ShadowJournalingWizard({
  onClose,
  onComplete,
  insightContext,
  markInsightAsAddressed
}: ShadowJournalingWizardProps) {
  const [phase, setPhase] = useState<WizardPhase>('welcome');
  const [selectedExercise, setSelectedExercise] = useState<ShadowExerciseTemplate | null>(null);
  const [userEntry, setUserEntry] = useState<Record<string, string | number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [linkedInsightId, setLinkedInsightId] = useState<string | undefined>(insightContext?.id);
  
  // Reflection phase state
  const [reflection, setReflection] = useState<string>('');
  const [crisisLevel, setCrisisLevel] = useState<CrisisLevel>('none');
  const [wordToCarry, setWordToCarry] = useState<string>('');
  const [selfCompassionStatement, setSelfCompassionStatement] = useState<string>('');

  // Sync linkedInsightId with insightContext changes
  useEffect(() => {
    if (insightContext && linkedInsightId !== insightContext.id) {
      setLinkedInsightId(insightContext.id);
    }
  }, [insightContext]);

  const handleExerciseSelect = (exerciseId: ShadowExerciseId) => {
    const exercise = SHADOW_EXERCISES[exerciseId];
    setSelectedExercise(exercise);
    setPhase('exercise-form');
  };

  const handleFieldChange = (fieldId: string, value: string | number) => {
    setUserEntry(prev => ({ ...prev, [fieldId]: value }));
  };

  const validateForm = (): boolean => {
    if (!selectedExercise) return false;

    for (const field of selectedExercise.fields) {
      if (field.required) {
        const value = userEntry[field.id];
        if (value === undefined || value === null || value === '') {
          return false;
        }
      }
    }
    return true;
  };

  const handleSubmitExercise = async () => {
    if (!selectedExercise || !validateForm()) {
      setError('Please complete all required fields.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Normalize entry for AI
      const normalizedEntry = normalizeUserEntry(selectedExercise.id, userEntry);

      // Detect crisis level
      const detected = detectCrisisLevel(normalizedEntry);
      setCrisisLevel(detected);

      // Get AI reflection
      const response = await getShadowReflection({
        exerciseId: selectedExercise.id,
        exerciseName: selectedExercise.name,
        exercisePhase: selectedExercise.phase,
        instructions: selectedExercise.longInstructions,
        userEntry: normalizedEntry
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to generate reflection');
      }

      setReflection(response.reflection);
      setPhase('reflection');
    } catch (err) {
      console.error('[ShadowJournaling] Error submitting exercise:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate reflection. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = () => {
    if (!selectedExercise) return;

    const normalizedEntry = normalizeUserEntry(selectedExercise.id, userEntry);

    const session: ShadowSessionResult = {
      id: `shadow-${Date.now()}`,
      exerciseId: selectedExercise.id,
      exerciseName: selectedExercise.name,
      exercisePhase: selectedExercise.phase,
      createdAt: new Date().toISOString(),
      userEntry,
      normalizedEntry,
      guideReflection: reflection,
      crisisLevel,
      wordToCarry: wordToCarry.trim() || undefined,
      selfCompassionStatement: selfCompassionStatement.trim() || undefined,
      linkedInsightId
    };

    onComplete(session);

    // Mark Intelligence Hub insight as addressed
    if (linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(linkedInsightId, 'Shadow Journaling', session.id);
    }

    onClose();
  };

  const downloadTranscript = () => {
    if (!selectedExercise) return;

    const normalizedEntry = normalizeUserEntry(selectedExercise.id, userEntry);
    const transcript = `Shadow Journaling Session
${new Date().toLocaleDateString()}

Exercise: ${selectedExercise.name} (${selectedExercise.phase})
─────────────────────────────────────────────

YOUR ENTRY:

${normalizedEntry}

─────────────────────────────────────────────

GUIDE REFLECTION:

${reflection}

─────────────────────────────────────────────

${wordToCarry ? `WORD TO CARRY: ${wordToCarry}\n\n` : ''}${selfCompassionStatement ? `SELF-COMPASSION STATEMENT: ${selfCompassionStatement}` : ''}`;

    const blob = new Blob([transcript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shadow-journal-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-neutral-900 border border-neutral-700 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-900/40 to-indigo-900/40 border-b border-neutral-700 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="text-purple-400" size={28} />
            <div>
              <h2 className="text-2xl font-bold text-slate-100">Shadow Journaling</h2>
              <p className="text-slate-400 text-sm mt-1">
                {phase === 'welcome' && 'Guided shadow work exercises with AI reflections'}
                {phase === 'choose-exercise' && 'Choose an exercise'}
                {phase === 'exercise-form' && selectedExercise?.name}
                {phase === 'reflection' && 'Guide Reflection'}
                {phase === 'closing' && 'Session Complete'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        {insightContext && (
          <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 mx-6 mt-4">
            <p className="text-sm text-blue-200">
              <strong>Working with pattern:</strong> "{insightContext.detectedPattern}"
            </p>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Welcome Phase */}
          {phase === 'welcome' && (
            <div className="space-y-6 max-w-2xl mx-auto">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto">
                  <Sparkles className="text-purple-400" size={40} />
                </div>
                <h3 className="text-2xl font-bold text-slate-100">
                  Welcome to Shadow Journaling
                </h3>
                <p className="text-slate-300 leading-relaxed">
                  Shadow work is the practice of bringing unconscious patterns into awareness. 
                  These structured exercises help you explore projections, triggers, shame, and disowned qualities 
                  with the support of an AI guide that reflects back what it sees—without judgment.
                </p>
              </div>

              <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6 space-y-4">
                <h4 className="text-lg font-semibold text-slate-200">How it works:</h4>
                <ol className="space-y-3 text-slate-300">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-sm font-semibold">1</span>
                    <span>Choose a structured exercise (6 available)</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-sm font-semibold">2</span>
                    <span>Complete the journaling prompts honestly</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-sm font-semibold">3</span>
                    <span>Receive an AI reflection that mirrors, questions, and returns agency</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-sm font-semibold">4</span>
                    <span>Choose a word to carry forward and a self-compassion statement</span>
                  </li>
                </ol>
              </div>

              <div className="bg-amber-900/20 border border-amber-600/40 rounded-lg p-4">
                <p className="text-amber-200 text-sm">
                  <strong>Note:</strong> Shadow work can bring up difficult emotions. Go at your own pace. 
                  This is not therapy—it's a reflective tool. If you need clinical support, please reach out to a mental health professional.
                </p>
              </div>

              <div className="flex gap-4 justify-center pt-4">
                <button
                  onClick={() => setPhase('choose-exercise')}
                  className="btn-luminous px-8 py-3 rounded-lg font-semibold transition flex items-center gap-2"
                >
                  Choose an Exercise
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          )}

          {/* Choose Exercise Phase */}
          {phase === 'choose-exercise' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-100">Choose an Exercise</h3>
                <button
                  onClick={() => setPhase('welcome')}
                  className="text-slate-400 hover:text-slate-200 transition flex items-center gap-2 text-sm"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.values(SHADOW_EXERCISES).map(exercise => (
                  <button
                    key={exercise.id}
                    onClick={() => handleExerciseSelect(exercise.id)}
                    className="bg-neutral-800/50 border border-neutral-700 hover:border-purple-500/60 rounded-lg p-5 text-left transition group"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-lg font-semibold text-slate-100 group-hover:text-purple-300 transition">
                        {exercise.name}
                      </h4>
                      <span className={`
                        text-xs px-2 py-1 rounded-full
                        ${exercise.phase === 'discovery' ? 'bg-blue-500/20 text-blue-300' : ''}
                        ${exercise.phase === 'excavation' ? 'bg-amber-500/20 text-amber-300' : ''}
                        ${exercise.phase === 'dialogue' ? 'bg-purple-500/20 text-purple-300' : ''}
                        ${exercise.phase === 'integration' ? 'bg-emerald-500/20 text-emerald-300' : ''}
                      `}>
                        {exercise.phase}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm mb-3">
                      {exercise.shortDescription}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>{exercise.estimatedTime}</span>
                      <span>•</span>
                      <span className="capitalize">{exercise.difficulty}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Exercise Form Phase */}
          {phase === 'exercise-form' && selectedExercise && (
            <ExerciseForm
              exercise={selectedExercise}
              userEntry={userEntry}
              onFieldChange={handleFieldChange}
              onBack={() => {
                setPhase('choose-exercise');
                setSelectedExercise(null);
                setUserEntry({});
              }}
              onSubmit={handleSubmitExercise}
              isLoading={isLoading}
              error={error}
            />
          )}

          {/* Reflection Phase */}
          {phase === 'reflection' && selectedExercise && (
            <div className="space-y-6 max-w-3xl mx-auto">
              {crisisLevel !== 'none' && (
                <SafetyBanner crisisLevel={crisisLevel} />
              )}

              <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-6 space-y-4">
                <div className="flex items-center gap-3 mb-4">
                  <Sparkles className="text-purple-400" size={24} />
                  <h3 className="text-xl font-bold text-slate-100">Guide Reflection</h3>
                </div>
                
                <div className="prose prose-invert prose-slate max-w-none">
                  <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {reflection}
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={downloadTranscript}
                  className="flex items-center gap-2 px-4 py-2 bg-neutral-700 hover:bg-neutral-600 text-slate-200 rounded-lg transition text-sm"
                >
                  <Download size={16} />
                  Download Transcript
                </button>
              </div>

              <div className="flex justify-center pt-4">
                <button
                  onClick={() => setPhase('closing')}
                  className="btn-luminous px-8 py-3 rounded-lg font-semibold transition flex items-center gap-2"
                >
                  Continue
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          )}

          {/* Closing Phase */}
          {phase === 'closing' && (
            <div className="space-y-6 max-w-2xl mx-auto">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
                  <Heart className="text-emerald-400" size={40} />
                </div>
                <h3 className="text-2xl font-bold text-slate-100">
                  One More Thing...
                </h3>
                <p className="text-slate-300">
                  Before you go, take a moment to distill this session into something you can carry with you.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-slate-200 font-medium mb-2">
                    One word to carry forward
                  </label>
                  <p className="text-slate-400 text-sm mb-3">
                    If you could take one word from this session—a quality, an insight, a reminder—what would it be?
                  </p>
                  <input
                    type="text"
                    value={wordToCarry}
                    onChange={(e) => setWordToCarry(e.target.value)}
                    placeholder="e.g., courage, compassion, wholeness"
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500"
                    maxLength={50}
                  />
                </div>

                <div>
                  <label className="block text-slate-200 font-medium mb-2">
                    Self-compassion statement
                  </label>
                  <p className="text-slate-400 text-sm mb-3">
                    What do you need to hear right now? Write a kind, compassionate statement to yourself.
                  </p>
                  <textarea
                    value={selfCompassionStatement}
                    onChange={(e) => setSelfCompassionStatement(e.target.value)}
                    placeholder="e.g., 'I am doing my best. It's okay to be imperfect. I am allowed to take up space.'"
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 h-24 resize-none"
                    maxLength={300}
                  />
                </div>
              </div>

              <div className="flex gap-4 justify-center pt-4">
                <button
                  onClick={() => setPhase('reflection')}
                  className="px-6 py-3 bg-neutral-700 hover:bg-neutral-600 text-slate-200 rounded-lg transition font-medium"
                >
                  Back
                </button>
                <button
                  onClick={handleComplete}
                  className="btn-luminous px-8 py-3 rounded-lg font-semibold transition"
                >
                  Complete Session
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Exercise Form Sub-Component
interface ExerciseFormProps {
  exercise: ShadowExerciseTemplate;
  userEntry: Record<string, string | number>;
  onFieldChange: (fieldId: string, value: string | number) => void;
  onBack: () => void;
  onSubmit: () => void;
  isLoading: boolean;
  error: string | null;
}

function ExerciseForm({
  exercise,
  userEntry,
  onFieldChange,
  onBack,
  onSubmit,
  isLoading,
  error
}: ExerciseFormProps) {
  const [showInstructions, setShowInstructions] = useState(true);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-slate-100">{exercise.name}</h3>
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-slate-200 transition flex items-center gap-2 text-sm"
        >
          <ArrowLeft size={16} />
          Choose Different Exercise
        </button>
      </div>

      {showInstructions && (
        <div className="bg-indigo-900/20 border border-indigo-500/40 rounded-lg p-6 space-y-4">
          <div className="flex items-start justify-between">
            <h4 className="text-lg font-semibold text-indigo-300">Instructions</h4>
            <button
              onClick={() => setShowInstructions(false)}
              className="text-indigo-400 hover:text-indigo-300 text-sm"
            >
              Hide
            </button>
          </div>
          <div className="prose prose-invert prose-sm max-w-none">
            <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">
              {exercise.longInstructions}
            </div>
          </div>
        </div>
      )}

      {!showInstructions && (
        <button
          onClick={() => setShowInstructions(true)}
          className="text-indigo-400 hover:text-indigo-300 text-sm"
        >
          Show Instructions
        </button>
      )}

      <div className="space-y-5">
        {exercise.fields.map(field => (
          <div key={field.id}>
            <label className="block text-slate-200 font-medium mb-2">
              {field.label}
              {field.required && <span className="text-red-400 ml-1">*</span>}
            </label>
            {field.description && (
              <p className="text-slate-400 text-sm mb-2">{field.description}</p>
            )}
            
            {field.type === 'text' && (
              <input
                type="text"
                value={(userEntry[field.id] as string) || ''}
                onChange={(e) => onFieldChange(field.id, e.target.value)}
                placeholder={field.placeholder}
                className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500"
                maxLength={field.maxLength}
              />
            )}

            {field.type === 'textarea' && (
              <textarea
                value={(userEntry[field.id] as string) || ''}
                onChange={(e) => onFieldChange(field.id, e.target.value)}
                placeholder={field.placeholder}
                className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 h-32 resize-none"
                maxLength={field.maxLength}
              />
            )}

            {field.type === 'scale' && field.scaleMin !== undefined && field.scaleMax !== undefined && (
              <div className="space-y-3">
                <input
                  type="range"
                  min={field.scaleMin}
                  max={field.scaleMax}
                  value={(userEntry[field.id] as number) || field.scaleMin}
                  onChange={(e) => onFieldChange(field.id, parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-sm">
                  {field.scaleLabels && (
                    <>
                      <span className="text-slate-400">{field.scaleLabels.min}</span>
                      <span className="text-purple-400 font-semibold">
                        {userEntry[field.id] || field.scaleMin}
                      </span>
                      <span className="text-slate-400">{field.scaleLabels.max}</span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-4 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-end pt-4">
        <button
          onClick={onSubmit}
          disabled={isLoading}
          className="btn-luminous px-8 py-3 rounded-lg font-semibold transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
              Generating Reflection...
            </>
          ) : (
            <>
              Submit & Get Reflection
              <ArrowRight size={20} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
