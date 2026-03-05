import React, { useState, useEffect, useCallback, memo } from 'react';
import { WizardFrame } from '../shared/WizardFrame';
import SafetyBanner from '../shared/SafetyBanner';
import { callGrokThenAIJson } from '../../services/ai/aiCore';
import { generateInsightFromSession } from '../../services/insightGenerator';
import { relationalFieldSynthesisSchema, relationalFieldShadowSchema, type RelationalFieldAnalysis, type RelationshipEntry } from '../../services/ai/wizardSchemas';
import { practices } from '../../constants';
import { RelationalFieldSession } from '../../types';
import { useInsightsContext } from '../../contexts/InsightsContext';
import { useWizardDraft } from '../../hooks/useWizardDraft';
import { detectCrisisLevel, type CrisisLevel } from '../../utils/crisisDetection';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSaveSession: (session: RelationalFieldSession) => void;
  draft?: RelationalFieldSession | null;
  insightContext?: any;
  markInsightAsAddressed: (insightId: string, toolType: string, sessionId: string) => void;
  userId: string;
}

const STEPS = [
  'Introduction',
  'Relationships',
  'Analysis',
  'Field Portrait',
  'Practices',
  'Complete'
];

// Strained relationship thresholds
const STRAINED_QUALITY_THRESHOLD = 4;
const HIGH_CONFLICT_FREQUENCIES = ['weekly', 'daily'];

const FELT_SENSE_OPTIONS = ['Calm', 'Energized', 'Anxious', 'Safe', 'Challenged', 'Supported', 'Isolated', 'Thriving'];
const ROLE_OPTIONS = ['Caretaker', 'Mediator', 'Challenger', 'Dependent', 'Protector', 'Listener', 'Initiator', 'Peacekeeper'];

const newSession = (): RelationalFieldSession => ({
  id: crypto.randomUUID(),
  date: new Date().toISOString(),
  relationships: [],
  currentStep: 0,
});

const RelationalFieldMapper = memo(({
  isOpen,
  onClose,
  onSaveSession,
  draft: seedDraft,
  insightContext,
  markInsightAsAddressed,
  userId
}: Props) => {
  const { setIntegratedInsights } = useInsightsContext();
  const [draftData, updateDraft, , clearDraft] = useWizardDraft<RelationalFieldSession>(
    'aura-draft-relational-field-mapper',
    seedDraft ?? newSession()
  );
  // currentStep lives in UI state, not persisted draft
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newRel, setNewRel] = useState<Partial<RelationshipEntry>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [crisisLevel, setCrisisLevel] = useState<CrisisLevel>('none');

  // All hooks above — early return after
  if (!isOpen) return null;

  const session = draftData;

  const handleAddRelationship = () => {
    if (newRel.name && newRel.type && newRel.connectionQuality && newRel.conflictFrequency && newRel.feltSense && newRel.roleYouPlay) {
      updateDraft({ relationships: [...session.relationships, newRel as RelationshipEntry] });
      setNewRel({});
    }
  };

  const handleRemoveRelationship = (idx: number) => {
    updateDraft({ relationships: session.relationships.filter((_, i) => i !== idx) });
  };

  const buildSynthesisPrompt = (): string => {
    return `You are an integral psychotherapist analyzing a relational field map.

User's relationships:
${JSON.stringify(session.relationships, null, 2)}

Analyze:
1. What is the dominant role the user plays across these relationships? (caretaker, mediator, challenger, dependent, protector, etc.)
2. What developmental edge is this relational field calling the user toward?

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "dominantRole": "Caretaker — consistently prioritizes others' emotional needs above their own",
  "developmentalEdge": "Developing the capacity to receive care without deflecting or minimizing"
}`;
  };

  const buildShadowPrompt = (strainedNames: string[]): string => {
    const strainedRels = session.relationships.filter(
      r => r.connectionQuality <= STRAINED_QUALITY_THRESHOLD || HIGH_CONFLICT_FREQUENCIES.includes(r.conflictFrequency)
    );

    return `You are an integral psychotherapist identifying shadow projections and targeted practices.

User's relationships:
${JSON.stringify(session.relationships, null, 2)}

Strained relationships (low quality or high conflict): ${strainedNames.join(', ') || 'none'}

Analyze:
1. Identify 2-3 people/dynamics where the user likely projects disowned parts of themselves. What quality?
2. What attachment tendencies are evident? Frame as tentative reflections using "you may tend toward" language — NOT diagnoses.
3. Which next wizard is most relevant: ifs, 321, golden-shadow, attachment-practice, or relational-blueprint?
4. For each strained relationship, suggest ONE targeted practice.

Strained relationship data: ${JSON.stringify(strainedRels, null, 2)}

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "projectionTargets": ["Alex — carries the directness you've disowned", "The Manager — carries your disowned ambition"],
  "shadowHypothesis": "You may be projecting your disowned assertiveness onto others, admiring or resenting the directness you suppress in yourself.",
  "attachmentPattern": "anxious",
  "recommendedWizard": "ifs",
  "practicePerStrain": [{"relationship": "Alex", "practice": "IFS: find the part that avoids conflict with Alex"}]
}`;
  };

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const strainedNames = session.relationships
        .filter(r => r.connectionQuality <= STRAINED_QUALITY_THRESHOLD || HIGH_CONFLICT_FREQUENCIES.includes(r.conflictFrequency))
        .map(r => r.name);

      // Call 1: Field synthesis (role + developmental edge)
      const synthesis = await callGrokThenAIJson('RelationalFieldSynthesis', buildSynthesisPrompt(), undefined, relationalFieldSynthesisSchema);

      // Call 2: Shadow & practice (projection, attachment, practices for strained)
      const shadow = await callGrokThenAIJson('RelationalFieldShadow', buildShadowPrompt(strainedNames), undefined, relationalFieldShadowSchema);

      // Merge results into full analysis
      const analysis: RelationalFieldAnalysis = {
        dominantRole: synthesis.dominantRole,
        developmentalEdge: synthesis.developmentalEdge,
        projectionTargets: shadow.projectionTargets,
        shadowHypothesis: shadow.shadowHypothesis,
        attachmentPattern: shadow.attachmentPattern,
        recommendedWizard: shadow.recommendedWizard,
        practicePerStrain: shadow.practicePerStrain,
      };

      updateDraft({ analysis });
      setCurrentStep(3);
      setIsLoading(false);
    } catch (e: any) {
      setError(e.message || 'Analysis failed. Please try again.');
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    setIsSaving(true);
    setError(null);
    try {
      const sessionToSave: RelationalFieldSession = { ...session, currentStep };
      onSaveSession(sessionToSave);
      if (insightContext) {
        markInsightAsAddressed(insightContext.id, 'Relational Field Mapper', session.id);
      }
      const insight = await generateInsightFromSession({
        wizardType: 'Relational Field Mapper',
        sessionId: session.id,
        sessionName: 'Relational Field Mapper',
        sessionReport: JSON.stringify({
          relationshipCount: session.relationships.length,
          averageQuality: session.relationships.length > 0
            ? (session.relationships.reduce((sum, r) => sum + r.connectionQuality, 0) / session.relationships.length).toFixed(1)
            : 'N/A',
          analysis: session.analysis,
        }),
        sessionSummary: session.analysis?.developmentalEdge ?? 'Mapped relational field',
        userId,
        availablePractices: Object.values(practices).flatMap(category =>
          Array.isArray(category) ? category.map(p => ({ id: p.id, name: p.name })) : []
        ),
      });
      setIntegratedInsights(prev => [insight, ...prev]);
      clearDraft();
      onClose();
    } catch (e: any) {
      setError(e.message || 'Failed to save. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Safe array access guards for AI output
  const projectionTargets = Array.isArray(session.analysis?.projectionTargets) ? session.analysis!.projectionTargets : [];
  const practicePerStrain = Array.isArray(session.analysis?.practicePerStrain) ? session.analysis!.practicePerStrain : [];

  return (
    <WizardFrame
      title="Relational Field Mapper"
      totalSteps={STEPS.length}
      currentStep={currentStep}
      onClose={onClose}
      onNext={() => {
        if (currentStep === 1) {
          if (session.relationships.length < 1) {
            setError('Add at least 1 relationship to continue');
            return;
          }
          setCurrentStep(2);
        } else if (currentStep === 2) {
          handleAnalyze();
        } else {
          setCurrentStep(s => Math.min(s + 1, STEPS.length - 1));
        }
      }}
      onBack={() => setCurrentStep(s => Math.max(s - 1, 0))}
      isLoading={isLoading}
    >
      {error && (
        <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded text-purple-800 text-sm">
          {error}
        </div>
      )}

      <SafetyBanner crisisLevel={crisisLevel} />

      {/* Step 0: Intro */}
      {currentStep === 0 && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-6">
            <h3 className="text-lg font-serif font-bold text-purple-900 mb-3">We Quadrant: Relational Field Work</h3>
            <p className="text-purple-800 mb-3">Your relationships form a living system. This system mirrors your inner world and shapes your growth.</p>
            <p className="text-purple-800 mb-3"><strong>What you'll discover:</strong></p>
            <ul className="text-purple-800 space-y-1 ml-4 list-disc mb-3">
              <li>Your dominant relational role (caretaker, mediator, challenger, etc.)</li>
              <li>Which people carry your disowned qualities (shadow projections)</li>
              <li>Possible attachment tendencies across relationships</li>
              <li>The relational developmental edge your field is calling you toward</li>
              <li>One targeted practice per strained relationship</li>
            </ul>
            <p className="text-purple-700 text-sm italic">This work bridges interior (your shadow) and relational (we) quadrants.</p>
            <p className="text-purple-600 text-xs mt-3">Reflections here are for self-exploration, not clinical assessment. If you're working with difficult patterns, consider engaging a therapist alongside this practice.</p>
          </div>
        </div>
      )}

      {/* Step 1: Add relationships */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <div className="bg-stone-900/50 border border-purple-700/50 rounded-lg p-4 space-y-3">
            <h4 className="font-semibold text-purple-300">Add Relationship</h4>
            <input
              type="text"
              placeholder="Name or relationship"
              value={newRel.name || ''}
              onChange={(e) => setNewRel(r => ({ ...r, name: e.target.value }))}
              className="w-full px-3 py-2 border border-purple-700 rounded text-sm bg-stone-950 text-stone-300"
            />
            <select
              value={newRel.type || ''}
              onChange={(e) => setNewRel(r => ({ ...r, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-purple-700 rounded text-sm bg-stone-950 text-stone-300"
            >
              <option value="">Select type...</option>
              <option value="family">Family</option>
              <option value="romantic">Romantic</option>
              <option value="friendship">Friendship</option>
              <option value="work">Work</option>
              <option value="community">Community</option>
            </select>
            <div>
              <label className="text-sm text-stone-300">Connection Quality: {newRel.connectionQuality || '5'}/10</label>
              <input
                type="range"
                min="1"
                max="10"
                value={newRel.connectionQuality || 5}
                onChange={(e) => setNewRel(r => ({ ...r, connectionQuality: parseInt(e.target.value) }))}
                className="w-full accent-purple-600"
              />
            </div>
            <select
              value={newRel.conflictFrequency || ''}
              onChange={(e) => setNewRel(r => ({ ...r, conflictFrequency: e.target.value as any }))}
              className="w-full px-3 py-2 border border-purple-700 rounded text-sm bg-stone-950 text-stone-300"
            >
              <option value="">Select conflict frequency...</option>
              <option value="rarely">Rarely</option>
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
              <option value="daily">Daily</option>
            </select>
            <div>
              <label className="text-sm text-stone-300 block mb-2">Felt Sense Around This Person</label>
              <div className="flex flex-wrap gap-2">
                {FELT_SENSE_OPTIONS.map(option => (
                  <button
                    key={option}
                    onClick={() => setNewRel(r => ({ ...r, feltSense: r.feltSense === option ? '' : option }))}
                    className={`px-3 py-2 rounded-full text-xs font-medium transition min-h-[44px] ${
                      newRel.feltSense === option
                        ? 'bg-purple-600 text-white'
                        : 'bg-stone-700/40 text-stone-300 hover:bg-stone-600/50'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm text-stone-300 block mb-2">Role You Play in This Relationship</label>
              <div className="flex flex-wrap gap-2">
                {ROLE_OPTIONS.map(option => (
                  <button
                    key={option}
                    onClick={() => setNewRel(r => ({ ...r, roleYouPlay: r.roleYouPlay === option ? '' : option }))}
                    className={`px-3 py-2 rounded-full text-xs font-medium transition min-h-[44px] ${
                      newRel.roleYouPlay === option
                        ? 'bg-purple-600 text-white'
                        : 'bg-stone-700/40 text-stone-300 hover:bg-stone-600/50'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm text-stone-300 block mb-2">Free-text notes (optional)</label>
              <textarea
                placeholder="Anything else relevant about this relationship..."
                value={(newRel as any).notes || ''}
                onChange={(e) => {
                  setNewRel(r => ({ ...r }));
                  const val = e.target.value;
                  if (val) setCrisisLevel(detectCrisisLevel(val));
                }}
                rows={2}
                className="w-full px-3 py-2 border border-purple-700 rounded text-sm bg-stone-950 text-stone-300"
              />
            </div>
            <button
              onClick={handleAddRelationship}
              disabled={!newRel.name || !newRel.type || !newRel.connectionQuality || !newRel.conflictFrequency || !newRel.feltSense || !newRel.roleYouPlay}
              className="w-full px-3 py-2 bg-purple-600 text-white rounded font-semibold disabled:opacity-50 min-h-[44px]"
            >
              Add Relationship
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-stone-300">{session.relationships.length} relationships added</p>
            {session.relationships.map((rel, idx) => (
              <div key={idx} className="bg-purple-900/30 border border-purple-700/50 rounded p-3">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-purple-300">{rel.name}</p>
                    <p className="text-xs text-purple-400">{rel.type} • Quality: {rel.connectionQuality}/10 • Conflict: {rel.conflictFrequency}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveRelationship(idx)}
                    className="text-purple-400 hover:text-purple-300 text-sm min-h-[44px]"
                  >
                    Remove
                  </button>
                </div>
                <p className="text-xs text-purple-300"><strong>Role:</strong> {rel.roleYouPlay}</p>
                <p className="text-xs text-purple-300"><strong>Felt:</strong> {rel.feltSense}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Loading → Analysis */}
      {currentStep === 2 && (
        <div className="text-center py-8">
          <p className="text-stone-300 mb-4">Analyzing your relational field...</p>
          <div className="animate-spin h-8 w-8 border-4 border-purple-400/40 border-t-purple-600 rounded-full mx-auto"></div>
        </div>
      )}

      {/* Step 3: Field Portrait */}
      {currentStep === 3 && session.analysis && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-700/50 rounded-lg p-4">
            <h4 className="font-semibold text-purple-300 mb-2">Dominant Relational Role</h4>
            <p className="text-purple-200">{session.analysis.dominantRole}</p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 rounded-lg p-4">
            <h4 className="font-semibold text-amber-900 mb-2">Possible attachment tendencies (for self-reflection only):</h4>
            <p className="text-amber-800 capitalize">{session.analysis.attachmentPattern}</p>
            <p className="text-xs text-stone-500 mt-2">This reflection is not a clinical assessment. Validated tools like the ECR-R or AAI provide more reliable insight. Consider exploring with a therapist.</p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
            <h4 className="font-semibold text-purple-900 mb-2">Shadow Hypothesis</h4>
            <p className="text-purple-800">{session.analysis.shadowHypothesis}</p>
          </div>

          <div className="bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-200 rounded-lg p-4">
            <h4 className="font-semibold text-teal-900 mb-2">Developmental Edge</h4>
            <p className="text-teal-800">{session.analysis.developmentalEdge}</p>
          </div>
        </div>
      )}

      {/* Step 4: Projections & Practices */}
      {currentStep === 4 && session.analysis && (
        <div className="space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Projection Targets</h4>
            <div className="space-y-2">
              {projectionTargets.map((target, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded p-2 text-sm text-slate-700">
                  <p className="font-semibold">{target}</p>
                </div>
              ))}
              {projectionTargets.length === 0 && (
                <p className="text-slate-500 text-sm">No projection targets identified.</p>
              )}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Targeted Practices</h4>
            <div className="space-y-2">
              {practicePerStrain.map((item, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded p-2">
                  <p className="text-xs font-semibold text-slate-700">{item.relationship}</p>
                  <p className="text-sm text-slate-800">{item.practice}</p>
                </div>
              ))}
              {practicePerStrain.length === 0 && (
                <p className="text-slate-500 text-sm">No strained relationships identified — great sign!</p>
              )}
            </div>
          </div>

          <div className="bg-purple-900/30 border border-purple-700/50 rounded-lg p-4">
            <p className="text-sm text-purple-200">
              <strong>Next step:</strong> {session.analysis.recommendedWizard === 'ifs' ? '3-2-1 Process or IFS Session' :
              session.analysis.recommendedWizard === '321' ? '3-2-1 Reflection' :
              session.analysis.recommendedWizard === 'golden-shadow' ? 'Golden Shadow Reclamation' :
              session.analysis.recommendedWizard === 'relational-blueprint' ? 'Relational Blueprint' :
              'Attachment Practice'}
            </p>
          </div>
        </div>
      )}

      {/* Step 5: Complete */}
      {currentStep === 5 && (
        <div className="text-center py-8 space-y-4">
          <p className="text-lg font-serif font-bold text-purple-300">Relational field mapped</p>
          <p className="text-stone-300">Your relational web has been analyzed. Use the targeted practices to work with the projections and edge your relationships are revealing.</p>
          <button
            onClick={handleComplete}
            disabled={isSaving || crisisLevel === 'high'}
            className={`mt-6 px-6 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isSaving ? 'Saving...' : 'Save & Complete'}
          </button>
        </div>
      )}
    </WizardFrame>
  );
});

RelationalFieldMapper.displayName = 'RelationalFieldMapper';
export default RelationalFieldMapper;
