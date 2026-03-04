import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useWizardDraft } from '../../hooks/useWizardDraft';
import { useAuth } from '../../contexts/AuthContext';
import { detectCrisisLevel, type CrisisLevel } from '../../utils/crisisDetection';
import { WizardFrame } from '../shared/WizardFrame';
import SafetyBanner from '../shared/SafetyBanner';
import { callGPTOssExactoThenMimoJson } from '../../services/ai/aiCore';
import { generateInsightFromSession } from '../../services/insightGenerator';
import { practices } from '../../constants';
import {
  relationalPatternHypothesisSchema,
  relationalBlueprintFinalSynthesisSchema,
  blameCheckSchema,
  messageRewriteSchema,
} from '../../services/ai/wizardSchemas';
import type {
  RelationalBlueprintDraft,
  RelationalEntry,
  RelationalBlueprintArtifact,
} from '../../types';

type Step = 'ENTRY' | 'WITNESSES' | 'CAST' | 'PATTERN' | 'SOMATIC' | 'ORIGIN' | 'GROUND' | 'MOVE' | 'BLUEPRINT';

const STEPS: Step[] = ['ENTRY', 'WITNESSES', 'CAST', 'PATTERN', 'SOMATIC', 'ORIGIN', 'GROUND', 'MOVE', 'BLUEPRINT'];
const TOTAL_STEPS = STEPS.length;

interface RelationalBlueprintWizardProps {
  isOpen: boolean;
  onClose: () => void;
}

const initialDraft: RelationalBlueprintDraft = {
  entryContext: '',
  relationships: [
    { pseudonym: '', relationshipType: '', status: 'active', significance: '', duration: '', selfRole: '', otherRole: '', breakdownMoment: '', isCurrent: false, isHistorical: false },
    { pseudonym: '', relationshipType: '', status: 'active', significance: '', duration: '', selfRole: '', otherRole: '', breakdownMoment: '', isCurrent: false, isHistorical: false },
    { pseudonym: '', relationshipType: '', status: 'active', significance: '', duration: '', selfRole: '', otherRole: '', breakdownMoment: '', isCurrent: false, isHistorical: false },
  ],
  confirmedPattern: '',
  patternConfirmationMethod: 'accepted',
  synthesisAngleUsed: 'roles',
  somaticCues: [],
  somaticFreeText: '',
  interruptTrigger: '',
  originUsefulness: '',
  originSource: '',
  originProtection: '',
  relationalMoveType: '',
  relationalRecipient: '',
  relationalMessage: '',
  artifactSavedAt: '',
  deadline: '',
  messageSentStatus: 'unsent',
  patternMechanismSummary: '',
  relationalStrengthIdentified: '',
};

// ============================================================================
// PROMPTS
// ============================================================================

const RELATIONAL_SYNTHESIS_ROLES_PROMPT = (roles: string, breakdowns: string) => `
You are analyzing relational patterns across 3 relationships by examining the user's relational ROLES.

RELATIONSHIP SUMMARY:
${roles}

BREAKDOWN MOMENTS (optional context):
${breakdowns}

Synthesize the recurring PATTERN across these three relationships, focusing on how the user positions themselves and what recurring dynamic emerges across all three.

The hypothesis should surface the core relational mechanism—what role they habitually step into, what they unconsciously expect, what they offer, what they avoid.

Example good hypothesis: "You tend to position yourself as the resolver or mediator, taking responsibility for others' emotional safety. When that role is challenged or rejected, you experience it as abandonment or betrayal."

Respond with minimal explanation—just the pattern hypothesis and which synthesis angle felt most revealing.

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "patternHypothesis": "You tend to position yourself as the resolver or mediator, taking responsibility for others' emotional safety.",
  "synthesisAngle": "roles"
}
`;

const RELATIONAL_SYNTHESIS_BREAKDOWN_PROMPT = (breakdowns: string) => `
You are analyzing relational patterns across 3 relationships by examining BREAKDOWN MOMENTS.

BREAKDOWN MOMENTS:
${breakdowns}

Synthesize the recurring PATTERN in how relationships deteriorate or rupture across all three. What is the inflection point? What happens right before the breakdown that the user can't tolerate? What is the user doing or not doing at that moment?

The hypothesis should surface the core wound or trigger—what constellation of dynamics, repeated across all three, signals "this relationship is ending."

Example good hypothesis: "When your partner/friend needs emotional containment without you being able to 'fix' it, you experience it as rejection of your care. You then withdraw, creating the very abandonment you feared."

Respond with minimal explanation—just the pattern hypothesis and which synthesis angle felt most revealing.

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "patternHypothesis": "When your partner needs emotional containment you can't provide, you withdraw, creating the abandonment you feared.",
  "synthesisAngle": "breakdown-moments"
}
`;

const RELATIONAL_MESSAGE_CLARIFY_PROMPT = (message: string) => `
The user has drafted this relational message to send (or has imagined sending):

"${message}"

Rewrite this message to REMOVE self-protection moves—justifications, explanations, or hedging that positions the user as "not bad."

Use the user's own words and language register. Do not translate to clinical or spiritual vocabulary.

The goal: a message that speaks a clean truth without armor.

Example bad version with protection: "I know you probably think I'm overreacting, but when you didn't call, I felt abandoned, which I realize is probably my trauma..."

Example clean version: "When you didn't call, I felt abandoned."

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "rewrite": "When you didn't call, I felt abandoned."
}
`;

const RELATIONAL_MESSAGE_SHORTEN_PROMPT = (message: string) => `
The user has drafted this relational message:

"${message}"

Condense this to its essential truth—remove elaboration, context-setting, or softening.

Use the user's own words. Keep it under 100 words if possible.

Example long version: "I've been thinking about what happened last week, and I realize that when you said that thing, I felt really hurt because it reminded me of a pattern I've experienced before, and I need you to know that it had a bigger impact than you probably realized..."

Example condensed: "What you said last week hurt. It echoed an old pattern, and I need you to know that."

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "rewrite": "What you said last week hurt. It echoed an old pattern, and I need you to know that."
}
`;

const RELATIONAL_BLAME_CHECK_PROMPT = (message: string) => `
Review this relational message for hidden BLAME PHRASING—language that subtly positions the other person as wrong/bad/broken:

"${message}"

Look for: "You always...", "You never...", "You made me...", pathologizing language, implicit moral judgment, victimhood positioning.

If the message has blame phrasing, provide a rewrite that expresses the IMPACT on the user without attributing intention or character to the other person.

Example with blame: "You're so selfish. You only think about yourself and you always abandon me when I need you."
Example without blame: "When you're not available, I feel abandoned. I need to know I matter to you."

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "hasBlamePhrasing": true,
  "rewrite": "When you're not available, I feel abandoned. I need to know I matter to you.",
  "explanation": "Removed character judgment; kept impact statement."
}
`;

const RELATIONAL_FINAL_SYNTHESIS_PROMPT = (patternHypothesis: string, somaticSig: string, originNotes: string) => `
Synthesize this relational blueprint into TWO final insights:

1. PATTERN MECHANISM: How does this recurring pattern actually WORK? What is the underlying mechanism?
   - What does the user unconsciously expect?
   - What are they protecting against?
   - What would happen if they acted differently?

2. RELATIONAL STRENGTH: What relational capacity or gift is visible in this pattern?
   - Even in repetitive or painful dynamics, there's usually a relational skill or commitment.
   - What do they reliably do? What do they care about? What are they loyal to?

CONFIRMED PATTERN:
${patternHypothesis}

SOMATIC SIGNATURE (how it feels in the body):
${somaticSig}

ORIGIN NOTES (what they've said about how this began):
${originNotes}

Synthesize both insights—pattern mechanism (what's happening) and relational strength (what's working, even if unconsciously). Keep each to 1-2 sentences.

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "patternMechanismSummary": "You unconsciously expect rejection when you can't fix others' pain, so you withdraw before they can leave — recreating the abandonment you fear.",
  "relationalStrengthIdentified": "You show up with deep care and attunement; your commitment to others' emotional reality is genuine and consistent."
}
`;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

const IsolatedTextarea = React.memo(function IsolatedTextarea({
  value,
  onChange,
  placeholder,
  rows = 4,
  className = '',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}) {
  const [local, setLocal] = useState(value);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  const handleBlur = useCallback(() => {
    onChange(local);
  }, [local, onChange]);

  return (
    <textarea
      value={local}
      onChange={(e) => setLocal(e.currentTarget.value)}
      onBlur={handleBlur}
      placeholder={placeholder}
      rows={rows}
      className={`w-full px-3 py-2 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 ${className}`}
    />
  );
});

const RelationshipCard = React.memo(function RelationshipCard({
  index,
  entry,
  onChange,
}: {
  index: number;
  entry: RelationalEntry;
  onChange: (updated: RelationalEntry) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [local, setLocal] = useState(entry);

  useEffect(() => {
    setLocal(entry);
  }, [entry]);

  const handleFieldChange = useCallback((field: keyof RelationalEntry, value: any) => {
    const updated = { ...local, [field]: value };
    setLocal(updated);
    onChange(updated); // commit on every change, not just blur — prevents data loss on Next click
  }, [local, onChange]);

  return (
    <div className="border border-purple-900/30 rounded p-3 bg-slate-900/40 space-y-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left font-serif text-sm text-purple-300 hover:text-purple-200"
      >
        <span>{local.pseudonym || `Relationship ${index + 1}`}</span>
        <span className="text-xs">{isOpen ? '−' : '+'}</span>
      </button>

      {isOpen && (
        <div className="space-y-2 mt-2 pt-2 border-t border-purple-900/20">
          <input
            type="text"
            placeholder="Pseudonym (e.g., 'Alex', 'The Friend')"
            value={local.pseudonym}
            onChange={(e) => handleFieldChange('pseudonym', e.target.value)}
            className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
          />

          <input
            type="text"
            placeholder="Relationship type (e.g., 'romantic', 'parent', 'colleague')"
            value={local.relationshipType}
            onChange={(e) => handleFieldChange('relationshipType', e.target.value)}
            className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
          />

          <select
            value={local.status}
            onChange={(e) => handleFieldChange('status', e.target.value as 'active' | 'past' | 'estranged')}
            className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
          >
            <option value="active">Active</option>
            <option value="past">Past</option>
            <option value="estranged">Estranged</option>
          </select>

          <input
            type="text"
            placeholder="Duration (e.g., '5 years', '2 months')"
            value={local.duration}
            onChange={(e) => handleFieldChange('duration', e.target.value)}
            className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
          />

          <textarea
            placeholder="Your role in this relationship"
            value={local.selfRole}
            onChange={(e) => handleFieldChange('selfRole', e.target.value)}
            rows={2}
            className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
          />

          <textarea
            placeholder="Their role / how they are with you"
            value={local.otherRole}
            onChange={(e) => handleFieldChange('otherRole', e.target.value)}
            rows={2}
            className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
          />

          <textarea
            placeholder="What was the breakdown moment or key wound?"
            value={local.breakdownMoment}
            onChange={(e) => handleFieldChange('breakdownMoment', e.target.value)}
            rows={2}
            className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
          />

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={local.isCurrent}
              onChange={(e) => handleFieldChange('isCurrent', e.target.checked)}
              className="w-4 h-4"
            />
            <span>Currently active</span>
          </label>

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={local.isHistorical}
              onChange={(e) => handleFieldChange('isHistorical', e.target.checked)}
              className="w-4 h-4"
            />
            <span>Past / closed</span>
          </label>
        </div>
      )}
    </div>
  );
});

// ============================================================================
// MAIN WIZARD
// ============================================================================

export default function RelationalBlueprintWizard({ isOpen, onClose }: RelationalBlueprintWizardProps) {
  const [step, setStep] = useState<Step>('ENTRY');
  const [draft, updateDraft, , clearDraft] = useWizardDraft<RelationalBlueprintDraft>('aura-draft-relational-blueprint', initialDraft);
  const { user } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [crisisLevel, setCrisisLevel] = useState<CrisisLevel>('none');
  const [error, setError] = useState<string | null>(null);
  const [blameCoachingNote, setBlameCoachingNote] = useState<string | null>(null);
  const [originGateAcknowledged, setOriginGateAcknowledged] = useState(false);

  const currentStepIndex = STEPS.indexOf(step);

  // ============================================================================
  // VALIDATION GATES — all hooks MUST be called before any early return
  // ============================================================================

  const getValidationError = useCallback((): string | null => {
    if (!draft) return 'Loading draft...';

    switch (step) {
      case 'ENTRY':
        if (draft.entryContext.length < 10) return 'Please share more context (at least 10 characters).';
        if (crisisLevel === 'high') return 'Please reach out to a crisis service. We cannot safely continue.';
        return null;

      case 'WITNESSES': {
        const filled = draft.relationships.filter((r) => r.pseudonym && r.relationshipType && r.duration);
        if (filled.length < 2) return 'Please fill in at least 2 relationships (at least: name, type, duration). Adding a 3rd gives stronger pattern insight.';
        const allHaveStatus = draft.relationships.every((r) => r.status === 'active' || r.status === 'past' || r.status === 'estranged');
        if (!allHaveStatus) return 'Please specify the status of each relationship.';
        const tempConstraint = draft.relationships.filter((r) => r.isCurrent || r.isHistorical).length;
        if (tempConstraint === 0) return 'Please mark at least one relationship as current or past.';
        return null;
      }

      case 'CAST': {
        const rolesComplete = draft.relationships.every((r) => r.selfRole && r.otherRole);
        if (!rolesComplete) return 'Please describe your role and theirs in each relationship.';
        const breakdownsCount = draft.relationships.filter((r) => r.breakdownMoment).length;
        if (breakdownsCount < 2) return 'Please describe a breakdown moment for at least 2 relationships.';
        return null;
      }

      case 'PATTERN':
        if (draft.confirmedPattern.length < 30) return 'Please confirm or describe the pattern (at least 30 characters).';
        return null;

      case 'SOMATIC':
        if (draft.somaticCues.length === 0 && !draft.somaticFreeText) return 'Please identify at least one somatic cue or describe how this pattern feels in your body.';
        if (!draft.interruptTrigger) return 'Please describe what interrupts this pattern.';
        return null;

      case 'ORIGIN': {
        const originFilled = [draft.originUsefulness, draft.originSource, draft.originProtection].filter((x) => x).length;
        if (originFilled < 2) return 'Please fill in at least 2 of the origin fields.';
        if (crisisLevel === 'high') return 'Please reach out to a crisis service. We cannot safely continue.';
        return null;
      }

      case 'GROUND':
      case 'MOVE':
      case 'BLUEPRINT':
        return null;

      default:
        return null;
    }
  }, [step, draft, crisisLevel]);

  const canAdvance = useMemo(() => {
    return getValidationError() === null;
  }, [getValidationError]);

  // Update error display whenever validation state changes
  useEffect(() => {
    setError(getValidationError());
  }, [getValidationError]);

  // Early returns AFTER all hooks
  if (!isOpen) return null;
  if (!draft) return null;

  // Convenience alias for saving full draft state (updateDraft merges partial)
  const saveDraft = (newDraft: RelationalBlueprintDraft) => updateDraft(newDraft);

  const handleNext = async () => {
    if (!canAdvance) return;

    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEPS.length) {
      const nextStep = STEPS[nextIndex];
      setStep(nextStep);
      saveDraft(draft);

      // Run AI synthesis on Pattern screen
      if (nextStep === 'PATTERN' && !draft.confirmedPattern) {
        setIsLoading(true);
        try {
          // Try roles synthesis first
          const rolesText = draft.relationships.map((r) => `${r.pseudonym}: You are ${r.selfRole}. They are ${r.otherRole}.`).join('\n');
          const breakdownsText = draft.relationships
            .filter((r) => r.breakdownMoment)
            .map((r) => `${r.pseudonym}: ${r.breakdownMoment}`)
            .join('\n');

          const rolesPrompt = RELATIONAL_SYNTHESIS_ROLES_PROMPT(rolesText, breakdownsText);
          const result = await callGPTOssExactoThenMimoJson('RelationalPatternHypothesis', rolesPrompt, relationalPatternHypothesisSchema);

          let finalPattern = result.patternHypothesis;
          let finalAngle = result.synthesisAngle;

          // If roles synthesis produces a short/generic result, try breakdown synthesis as fallback
          if (finalPattern.length < 60 && breakdownsText.trim().length > 20) {
            try {
              const breakdownPrompt = RELATIONAL_SYNTHESIS_BREAKDOWN_PROMPT(breakdownsText);
              const breakdownResult = await callGPTOssExactoThenMimoJson('RelationalPatternBreakdown', breakdownPrompt, relationalPatternHypothesisSchema);
              if (breakdownResult.patternHypothesis.length > finalPattern.length) {
                finalPattern = breakdownResult.patternHypothesis;
                finalAngle = breakdownResult.synthesisAngle;
              }
            } catch {
              // Breakdown synthesis failed — keep roles result
            }
          }

          saveDraft({
            ...draft,
            confirmedPattern: finalPattern,
            synthesisAngleUsed: finalAngle,
          });
        } catch (err) {
          console.error('Pattern synthesis failed:', err);
          setError('Pattern synthesis failed. Please describe the pattern manually.');
        } finally {
          setIsLoading(false);
        }
      }
    }
  };

  const handlePrev = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setStep(STEPS[prevIndex]);
      saveDraft(draft);
    }
  };

  const handleComplete = async () => {
    if (isSaving || draft.artifactSavedAt) return;
    setIsSaving(true);
    setIsLoading(true);
    try {
      // Generate final synthesis
      const somaticSig = [...draft.somaticCues, draft.somaticFreeText].filter(Boolean).join(' · ');
      const originNotes = [
        draft.originUsefulness && `Usefulness: ${draft.originUsefulness}`,
        draft.originSource && `Source: ${draft.originSource}`,
        draft.originProtection && `Protection: ${draft.originProtection}`,
      ].filter(Boolean).join(' | ');

      const prompt = RELATIONAL_FINAL_SYNTHESIS_PROMPT(draft.confirmedPattern, somaticSig, originNotes);
      const synthesis = await callGPTOssExactoThenMimoJson('RelationalFinalSynthesis', prompt, relationalBlueprintFinalSynthesisSchema);

      const artifact: RelationalBlueprintArtifact = {
        completionDate: new Date().toISOString(),
        confirmedPattern: draft.confirmedPattern,
        synthesisMethod: draft.synthesisAngleUsed,
        relationships: draft.relationships,
        somaticSignature: draft.somaticCues,
        interruptTrigger: draft.interruptTrigger,
        originNotes: {
          usefulness: draft.originUsefulness,
          source: draft.originSource,
          protection: draft.originProtection,
        },
        relationalMove: {
          type: (draft.relationalMoveType || 'disclosure') as 'disclosure' | 'request' | 'repair' | 'agreement',
          recipient: draft.relationalRecipient,
          message: draft.relationalMessage,
          savedAt: draft.artifactSavedAt,
          deadline: draft.deadline,
          sentStatus: draft.messageSentStatus,
          sentResponse: draft.sentResponse,
          notSentReason: draft.notSentReason,
        },
        patternMechanismSummary: synthesis.patternMechanismSummary,
        relationalStrengthIdentified: synthesis.relationalStrengthIdentified,
      };

      // Save insight — only set artifactSavedAt after confirmed save
      let insightSaved = false;
      if (user?.id) {
        try {
          const practicesList = [
            ...(Array.isArray(practices.body) ? practices.body.map((p) => ({ id: p.id, name: p.name })) : []),
            ...(Array.isArray(practices.mind) ? practices.mind.map((p) => ({ id: p.id, name: p.name })) : []),
            ...(Array.isArray(practices.shadow) ? practices.shadow.map((p) => ({ id: p.id, name: p.name })) : []),
            ...(Array.isArray(practices.spirit) ? practices.spirit.map((p) => ({ id: p.id, name: p.name })) : []),
          ].slice(0, 30);
          await generateInsightFromSession({
            wizardType: 'Relational Blueprint',
            sessionId: `relational-blueprint-${Date.now()}`,
            sessionName: 'Relational Blueprint Session',
            sessionReport: JSON.stringify(artifact),
            sessionSummary: draft.confirmedPattern,
            userId: user.id,
            availablePractices: practicesList,
          });
          insightSaved = true;
        } catch (insightErr) {
          console.warn('[RelationalBlueprintWizard] Insight generation failed:', insightErr);
          setError('Blueprint synthesized but could not save to Insights. Your data is preserved — try saving again.');
        }
      } else {
        // Anonymous user — local-only save counts as success
        insightSaved = true;
      }

      if (insightSaved) {
        saveDraft({
          ...draft,
          patternMechanismSummary: synthesis.patternMechanismSummary,
          relationalStrengthIdentified: synthesis.relationalStrengthIdentified,
          artifactSavedAt: new Date().toISOString(),
          lastResurfacedDate: new Date().toISOString(),
        });
      } else {
        // Still save the synthesis text so it's visible, but don't mark as saved
        saveDraft({
          ...draft,
          patternMechanismSummary: synthesis.patternMechanismSummary,
          relationalStrengthIdentified: synthesis.relationalStrengthIdentified,
        });
      }
    } catch (err) {
      console.error('Completion failed:', err);
      setError('Failed to generate insight. You can still save your work.');
    } finally {
      setIsLoading(false);
      setIsSaving(false);
    }
  };

  const handleMessageClarify = async () => {
    if (!draft.relationalMessage) return;
    setIsLoading(true);
    try {
      const prompt = RELATIONAL_MESSAGE_CLARIFY_PROMPT(draft.relationalMessage);
      const result = await callGPTOssExactoThenMimoJson('RelationalMessageClarify', prompt, messageRewriteSchema);
      saveDraft({ ...draft, relationalMessage: result.rewrite });
    } catch (err) {
      console.error('Message clarify failed:', err);
      setError('Message refinement failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMessageShorten = async () => {
    if (!draft.relationalMessage) return;
    setIsLoading(true);
    try {
      const prompt = RELATIONAL_MESSAGE_SHORTEN_PROMPT(draft.relationalMessage);
      const result = await callGPTOssExactoThenMimoJson('RelationalMessageShorten', prompt, messageRewriteSchema);
      saveDraft({ ...draft, relationalMessage: result.rewrite });
    } catch (err) {
      console.error('Message shorten failed:', err);
      setError('Message shortening failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBlameCheck = async () => {
    if (!draft.relationalMessage) return;
    setIsLoading(true);
    setBlameCoachingNote(null);
    try {
      const prompt = RELATIONAL_BLAME_CHECK_PROMPT(draft.relationalMessage);
      const result = await callGPTOssExactoThenMimoJson('RelationalBlameCheck', prompt, blameCheckSchema);
      if (result.hasBlamePhrasing) {
        setBlameCoachingNote(result.rewrite);
        setError(null);
      } else {
        setBlameCoachingNote(null);
        setError(null);
      }
    } catch (err) {
      console.error('Blame check failed:', err);
      setError('Blame check failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // RENDER SCREENS
  // ============================================================================

  const renderStep = () => {
    switch (step) {
      case 'ENTRY':
        return (
          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-400 mb-2">
                You're going to explore a relational pattern by looking at three relationships. Start by sharing what draws you to explore this now.
              </p>
            </div>

            <SafetyBanner crisisLevel={crisisLevel} />

            <div>
              <label className="block text-xs font-serif text-purple-300 mb-2">What's prompting you to explore this pattern?</label>
              <IsolatedTextarea
                value={draft.entryContext}
                onChange={(val) => {
                  saveDraft({ ...draft, entryContext: val });
                  setCrisisLevel(detectCrisisLevel(val));
                }}
                placeholder="A recent relationship wound, a repeating dynamic, a moment of clarity about your own role..."
                rows={5}
              />
            </div>
          </div>
        );

      case 'WITNESSES':
        return (
          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-400 mb-2">
                Name three relationships where you notice this pattern. They can be romantic, familial, friendships, professional—any relationship where something similar repeats.
              </p>
            </div>

            <div className="space-y-3">
              {draft.relationships.map((entry, idx) => (
                <RelationshipCard
                  key={idx}
                  index={idx}
                  entry={entry}
                  onChange={(updated) => {
                    const newRels = [...draft.relationships];
                    newRels[idx] = updated;
                    saveDraft({ ...draft, relationships: newRels });
                  }}
                />
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-1">Adding 2–3 relationships gives the strongest pattern insight, but 2 is enough to begin.</p>
          </div>
        );

      case 'CAST':
        return (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              For each relationship, describe the ROLES: What is your role? What is theirs?
            </p>

            <div className="space-y-6">
              {draft.relationships.map((entry, idx) => (
                <div key={idx} className="border border-purple-900/30 rounded p-3 bg-slate-900/40 space-y-3">
                  <h4 className="font-serif text-sm text-purple-300">{entry.pseudonym || `Relationship ${idx + 1}`}</h4>

                  <IsolatedTextarea
                    placeholder="Your role in this relationship..."
                    value={entry.selfRole}
                    onChange={(val) => {
                      const newRels = [...draft.relationships];
                      newRels[idx].selfRole = val;
                      saveDraft({ ...draft, relationships: newRels });
                    }}
                    rows={2}
                    className="px-2 py-1"
                  />

                  <IsolatedTextarea
                    placeholder="Their role / how they are with you..."
                    value={entry.otherRole}
                    onChange={(val) => {
                      const newRels = [...draft.relationships];
                      newRels[idx].otherRole = val;
                      saveDraft({ ...draft, relationships: newRels });
                    }}
                    rows={2}
                    className="px-2 py-1"
                  />

                  <IsolatedTextarea
                    placeholder="What was the breakdown moment or key wound?"
                    value={entry.breakdownMoment}
                    onChange={(val) => {
                      const newRels = [...draft.relationships];
                      newRels[idx].breakdownMoment = val;
                      saveDraft({ ...draft, relationships: newRels });
                    }}
                    rows={2}
                    className="px-2 py-1"
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case 'PATTERN':
        return (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              What is the recurring pattern across these three relationships? What role do you habitually step into? What dynamic repeats?
            </p>

            <div>
              <label className="block text-xs font-serif text-purple-300 mb-2">The Pattern</label>
              <IsolatedTextarea
                value={draft.confirmedPattern}
                onChange={(val) => saveDraft({ ...draft, confirmedPattern: val })}
                placeholder="The pattern hypothesis..."
                rows={5}
              />
            </div>

            <div className="text-xs text-slate-400">
              <p>Synthesis angle used: {draft.synthesisAngleUsed}</p>
            </div>
          </div>
        );

      case 'SOMATIC':
        return (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              How does this pattern FEEL in your body? Where do you sense it? What is the somatic signature?
            </p>

            <div>
              <p className="text-xs font-serif text-purple-300 mb-2">Somatic Cues</p>
              <div className="space-y-2">
                {['Chest tightness', 'Throat closure', 'Stomach clench', 'Numbness', 'Dissociation', 'Rage', 'Shame', 'Vertigo'].map((cue) => (
                  <label key={cue} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={draft.somaticCues.includes(cue)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          saveDraft({ ...draft, somaticCues: [...draft.somaticCues, cue] });
                        } else {
                          saveDraft({ ...draft, somaticCues: draft.somaticCues.filter((c) => c !== cue) });
                        }
                      }}
                      className="w-4 h-4"
                    />
                    <span>{cue}</span>
                  </label>
                ))}
              </div>
            </div>

            <IsolatedTextarea
              value={draft.somaticFreeText || ''}
              onChange={(val) => saveDraft({ ...draft, somaticFreeText: val })}
              placeholder="Or describe it in your own words..."
              rows={3}
            />

            <IsolatedTextarea
              value={draft.interruptTrigger}
              onChange={(val) => saveDraft({ ...draft, interruptTrigger: val })}
              placeholder="What interrupts this pattern? What breaks the spell?"
              rows={3}
            />
          </div>
        );

      case 'ORIGIN':
        if (!originGateAcknowledged) {
          return (
            <div className="space-y-5">
              <div className="border border-purple-900/30 rounded p-4 bg-slate-900/40 space-y-3">
                <p className="font-serif text-purple-300 text-lg">Before we go deeper</p>
                <p className="text-slate-300 text-sm">
                  This next step explores where your relational patterns may have started — including childhood and family experiences. This can bring up strong feelings.
                </p>
                <p className="text-xs text-slate-400">
                  If you're working with a therapist, this is good material to bring to them. If strong feelings arise, you can always save and return later.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setOriginGateAcknowledged(true)}
                  className="w-full px-3 py-3 bg-purple-700 hover:bg-purple-600 text-white rounded text-sm font-serif min-h-[44px]"
                >
                  I'm ready to continue
                </button>
                <button
                  onClick={() => { saveDraft(draft); onClose(); }}
                  className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded text-xs min-h-[44px]"
                >
                  Save &amp; come back later
                </button>
                <button
                  onClick={() => setStep('GROUND')}
                  className="w-full px-3 py-2 text-slate-400 hover:text-slate-300 rounded text-xs min-h-[44px]"
                >
                  Skip this step
                </button>
              </div>
            </div>
          );
        }
        return (
          <div className="space-y-4">
            <SafetyBanner crisisLevel={crisisLevel} />

            <p className="text-xs text-slate-400">
              Where did this pattern come from? What is it protecting you from or helping you achieve?
            </p>

            <IsolatedTextarea
              value={draft.originUsefulness}
              onChange={(val) => {
                saveDraft({ ...draft, originUsefulness: val });
                setCrisisLevel(detectCrisisLevel(val));
              }}
              placeholder="How has this pattern been useful or protective? What does it allow or help you do?"
              rows={3}
            />

            <IsolatedTextarea
              value={draft.originSource}
              onChange={(val) => {
                saveDraft({ ...draft, originSource: val });
                setCrisisLevel(detectCrisisLevel(val));
              }}
              placeholder="Where did you learn this? What relationship or experience taught you this pattern?"
              rows={3}
            />

            <IsolatedTextarea
              value={draft.originProtection}
              onChange={(val) => {
                saveDraft({ ...draft, originProtection: val });
                setCrisisLevel(detectCrisisLevel(val));
              }}
              placeholder="What would happen if you didn't enact this pattern? What are you protecting against?"
              rows={3}
            />
          </div>
        );

      case 'GROUND':
        return (
          <div className="space-y-6">
            <div className="border border-purple-900/30 rounded p-4 bg-slate-900/40 space-y-3 text-center">
              <p className="font-serif text-purple-300 text-lg">Pause & Ground</p>
              <p className="text-slate-300 text-sm">Before moving into action, take a moment to arrive in your body.</p>
              <ul className="text-slate-400 text-xs space-y-2 text-left max-w-xs mx-auto list-disc list-inside">
                <li>Feel your feet on the floor</li>
                <li>Take 3 slow breaths</li>
                <li>Notice how your body feels right now</li>
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setStep('MOVE')}
                className="w-full px-3 py-3 bg-purple-700 hover:bg-purple-600 text-white rounded text-sm font-serif min-h-[44px]"
              >
                I feel grounded — continue
              </button>
              <button
                onClick={() => { saveDraft(draft); onClose(); }}
                className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded text-xs min-h-[44px]"
              >
                Save &amp; come back later
              </button>
            </div>
          </div>
        );

      case 'MOVE':
        return (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              Based on this insight, is there a relational move you want to make? A conversation to have, a boundary to set, a request to express?
            </p>

            <div>
              <label className="block text-xs font-serif text-purple-300 mb-2">Type of Move</label>
              <select
                value={draft.relationalMoveType}
                onChange={(e) => saveDraft({ ...draft, relationalMoveType: e.target.value as any })}
                className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
              >
                <option value="">Select...</option>
                <option value="disclosure">Disclosure (sharing something about myself)</option>
                <option value="request">Request (asking for something)</option>
                <option value="repair">Repair (addressing a rupture)</option>
                <option value="agreement">Agreement (clarifying expectations)</option>
              </select>
            </div>

            <input
              type="text"
              placeholder="Who is this for?"
              value={draft.relationalRecipient}
              onChange={(e) => saveDraft({ ...draft, relationalRecipient: e.target.value })}
              className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
            />

            <IsolatedTextarea
              value={draft.relationalMessage}
              onChange={(val) => saveDraft({ ...draft, relationalMessage: val })}
              placeholder="Draft your message..."
              rows={4}
            />

            <div className="flex gap-2">
              <button
                onClick={handleMessageClarify}
                disabled={isLoading || !draft.relationalMessage}
                className="px-2 py-1 text-xs bg-purple-700 hover:bg-purple-600 disabled:bg-slate-700 text-white rounded"
              >
                Remove Self-Protection
              </button>
              <button
                onClick={handleMessageShorten}
                disabled={isLoading || !draft.relationalMessage}
                className="px-2 py-1 text-xs bg-purple-700 hover:bg-purple-600 disabled:bg-slate-700 text-white rounded"
              >
                Make Shorter
              </button>
              <button
                onClick={handleBlameCheck}
                disabled={isLoading || !draft.relationalMessage}
                className="px-2 py-1 text-xs bg-purple-700 hover:bg-purple-600 disabled:bg-slate-700 text-white rounded"
              >
                Check Blame
              </button>
            </div>

            {blameCoachingNote && (
              <div className="p-3 bg-amber-900/20 border border-amber-700/40 rounded text-xs text-amber-200 space-y-2">
                <p className="font-semibold">We noticed some blame language.</p>
                <p className="text-amber-300">Consider focusing on your feelings and needs. Here's a possible rewrite:</p>
                <p className="italic text-amber-100">"{blameCoachingNote}"</p>
                <p className="text-amber-400">You can use "Clarify" to rework this further.</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-serif text-purple-300 mb-2">Send Status</label>
              <select
                value={draft.messageSentStatus}
                onChange={(e) => saveDraft({ ...draft, messageSentStatus: e.target.value as any })}
                className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
              >
                <option value="unsent">Not yet sent</option>
                <option value="sent">Already sent</option>
                <option value="decided-not-to">Decided not to send</option>
              </select>
            </div>

            {draft.messageSentStatus === 'sent' && (
              <IsolatedTextarea
                value={draft.sentResponse || ''}
                onChange={(val) => saveDraft({ ...draft, sentResponse: val })}
                placeholder="How did they respond?"
                rows={3}
              />
            )}

            {draft.messageSentStatus === 'decided-not-to' && (
              <IsolatedTextarea
                value={draft.notSentReason || ''}
                onChange={(val) => saveDraft({ ...draft, notSentReason: val })}
                placeholder="Why did you decide not to send it?"
                rows={3}
              />
            )}

            <input
              type="date"
              value={draft.deadline}
              onChange={(e) => saveDraft({ ...draft, deadline: e.target.value })}
              className="w-full px-2 py-1 bg-slate-900 text-slate-100 border border-purple-900/30 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50"
            />
          </div>
        );

      case 'BLUEPRINT':
        return (
          <div className="space-y-4">
            <div className="border border-purple-900/30 rounded p-4 bg-slate-900/40 space-y-3">
              <h3 className="font-serif text-purple-300">Your Relational Blueprint</h3>

              <div>
                <p className="text-xs font-serif text-slate-400 mb-1">Pattern</p>
                <p className="text-sm text-slate-200">{draft.confirmedPattern}</p>
              </div>

              <div>
                <p className="text-xs font-serif text-slate-400 mb-1">Somatic Signature</p>
                <p className="text-sm text-slate-200">{draft.somaticCues.join(', ')}</p>
              </div>

              <div>
                <p className="text-xs font-serif text-slate-400 mb-1">Pattern Mechanism</p>
                <p className="text-sm text-slate-200">{draft.patternMechanismSummary || 'Generating...'}</p>
              </div>

              <div>
                <p className="text-xs font-serif text-slate-400 mb-1">Relational Strength</p>
                <p className="text-sm text-slate-200">{draft.relationalStrengthIdentified || 'Generating...'}</p>
              </div>
            </div>

            <button
              onClick={handleComplete}
              disabled={isSaving || !!draft.artifactSavedAt}
              className="w-full px-3 py-2 bg-purple-700 hover:bg-purple-600 disabled:bg-slate-700 text-white rounded text-sm font-serif"
            >
              {isSaving ? 'Saving...' : draft.artifactSavedAt ? 'Blueprint Saved' : 'Save Blueprint to Insights'}
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  const isBlueprintStep = step === 'BLUEPRINT';
  const nextButtonLabel = isBlueprintStep
    ? 'Done'
    : currentStepIndex === TOTAL_STEPS - 2
      ? 'Synthesize'
      : 'Next';

  const handleFrameNext = () => {
    if (isBlueprintStep) {
      clearDraft();
      onClose();
    } else {
      handleNext();
    }
  };

  return (
    <WizardFrame
      title="Relational Blueprint"
      currentStep={currentStepIndex + 1}
      totalSteps={TOTAL_STEPS}
      accentColor="purple"
      onClose={onClose}
      onBack={handlePrev}
      onNext={handleFrameNext}
      isLoading={isLoading}
      nextButtonDisabled={!canAdvance || crisisLevel === 'high'}
      nextButtonText={nextButtonLabel}
      showBackButton={currentStepIndex > 0}
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-900/20 border border-rose-900/50 rounded text-rose-300 text-xs">
            {error}
          </div>
        )}

        {renderStep()}
      </div>
    </WizardFrame>
  );
}
