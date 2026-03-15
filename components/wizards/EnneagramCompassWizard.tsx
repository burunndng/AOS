import React, { useState, useEffect, useRef } from 'react';
import { z } from 'zod';
import { WizardFrame } from '../shared/WizardFrame';
import { useWizardDraft } from '../../hooks/useWizardDraft';
import { callGrokThenAIJson } from '../../services/ai/aiCore';
import { wizardSessionService } from '../../services/wizardSessionService';
import { updatePreferences } from '../../services/authService';
import { supabase } from '../../services/supabaseClient';
import { v4 as uuidv4 } from 'uuid';
import { AstralCompassIcon, InquiryVortexIcon, ConsciousNodeIcon, MerkabaIcon } from '../visualizations/SacredGeometryIcons';
import type { EnneagramCompassSession, EnneagramCompassDraft } from '../../types';

// ─── Type definitions ────────────────────────────────────────────────────────

type Triad = 'Gut' | 'Heart' | 'Head';
type TypingConfidence = 'high' | 'medium' | 'low';

type WizardStep =
  | 'EPISTEMIC_FRAME'
  | 'TRIAD_FILTER'
  | 'MOTIVATION_MAP'
  | 'DISAMBIGUATION'
  | 'PORTRAIT'
  | 'GROWTH_EDGE'
  | 'COMPLETION';

const STEP_ORDER: WizardStep[] = [
  'EPISTEMIC_FRAME',
  'TRIAD_FILTER',
  'MOTIVATION_MAP',
  'DISAMBIGUATION',
  'PORTRAIT',
  'GROWTH_EDGE',
  'COMPLETION',
];

// ─── Lookup data ─────────────────────────────────────────────────────────────

const triadCandidates: Record<Triad, number[]> = {
  Gut: [8, 9, 1],
  Heart: [2, 3, 4],
  Head: [5, 6, 7],
};

interface ForcedChoicePair {
  q: string;
  options: { type: number; text: string }[];
}

const motivationPairs: Record<Triad, ForcedChoicePair[]> = {
  Head: [
    {
      q: "Which underlying fear feels more deeply familiar?",
      options: [
        { type: 5, text: "The fear of being depleted — of not having enough inner resources, knowledge, or private space to function competently if demands keep coming." },
        { type: 6, text: "The fear of being without support — of facing a threatening world alone, without trustworthy guidance or a secure foundation to fall back on." },
      ],
    },
    {
      q: "When things become painful or difficult, what is your most honest default?",
      options: [
        { type: 6, text: "I tend to brace for worst-case scenarios, look for what might go wrong, and seek reassurance or allies who can help me feel more secure." },
        { type: 7, text: "I tend to redirect toward what's exciting or possible, move toward what's pleasurable, and avoid sitting fully inside the difficulty." },
      ],
    },
    {
      q: "Which felt sense fits most?",
      options: [
        { type: 5, text: "I protect myself by withdrawing — minimizing my footprint, needing less, retreating into my inner world when the outer world demands too much." },
        { type: 7, text: "I protect myself by expanding — keeping options open, staying in motion, ensuring there's always something to look forward to." },
      ],
    },
    {
      q: "When you feel most like yourself, what are you doing?",
      options: [
        { type: 5, text: "Understanding something deeply — alone, undisturbed, with enough time to think it through completely." },
        { type: 6, text: "Belonging to something trustworthy — knowing where I stand, who's with me, and that the ground beneath me is solid." },
        { type: 7, text: "Experiencing something new — feeling the rush of possibility, freedom, and the sense that life is wide open." },
      ],
    },
  ],
  Heart: [
    {
      q: "Which need feels most central to how you've shaped your life?",
      options: [
        { type: 2, text: "The need to be genuinely needed — to feel that others couldn't manage without my care, presence, or support." },
        { type: 3, text: "The need to be genuinely successful — to feel that my accomplishments justify my existence and earn me the regard of people I respect." },
      ],
    },
    {
      q: "When you sense others don't value you, what is your first interior move?",
      options: [
        { type: 3, text: "I tend to pivot toward what I think will impress them — reframe myself, adjust my presentation, refocus on what I can achieve or demonstrate." },
        { type: 4, text: "I tend to feel it as a confirmation of something I already feared — that I am fundamentally different, flawed, or unseen in a way that can't simply be fixed." },
      ],
    },
    {
      q: "Which sentence lands as more uncomfortably honest?",
      options: [
        { type: 2, text: "I find it harder to receive care than to give it, and I often don't know what I need until I notice I'm exhausted and resentful." },
        { type: 4, text: "I feel more genuinely myself in longing and melancholy than in contentment — as if intensity of feeling is the truest proof I exist." },
      ],
    },
    {
      q: "What would be the most painful thing to discover about yourself?",
      options: [
        { type: 2, text: "That my generosity has been a strategy — that I give in order to be needed, not purely out of love." },
        { type: 3, text: "That without my achievements and image, there is nothing of substance underneath — that I have performed a self rather than lived one." },
        { type: 4, text: "That my sense of being uniquely flawed is itself ordinary — that my suffering is not special, and I am more like everyone else than I want to believe." },
      ],
    },
  ],
  Gut: [
    {
      q: "When conflict arises, which describes your first impulse?",
      options: [
        { type: 8, text: "To meet it directly — confront it, control the situation, assert my position. Avoidance feels like weakness." },
        { type: 9, text: "To smooth it over or withdraw from it. Conflict feels like a threat to the stability and peace I'm trying to protect." },
      ],
    },
    {
      q: "Which discomfort is more familiar?",
      options: [
        { type: 9, text: "Forgetting myself — merging with others' agendas and losing track of what I actually want or think until I feel invisible." },
        { type: 1, text: "Being unable to turn off the internal critic — a persistent awareness of what's wrong, imperfect, or could be better, in myself and the world." },
      ],
    },
    {
      q: "When you feel wronged or treated unjustly, what is your body's first response?",
      options: [
        { type: 8, text: "Anger that moves outward — an urge to confront, correct, or overpower whatever is causing the injustice." },
        { type: 1, text: "Anger that turns inward first — a grinding sense of moral wrongness, a need to understand who is at fault, including myself." },
      ],
    },
    {
      q: "Which of these feels like your life's deepest recurring struggle?",
      options: [
        { type: 8, text: "Trusting anyone enough to let down my guard — the vulnerability of needing someone feels more dangerous than any external threat." },
        { type: 9, text: "Knowing what I actually want — my own desires feel hazy, distant, or less urgent than keeping things harmonious." },
        { type: 1, text: "Accepting things as they are — the gap between how things should be and how they are feels like a wound that never fully closes." },
      ],
    },
  ],
};

const disambiguationAxes: Record<string, { axis: string; probeDescription: string }> = {
  "1_6": { axis: "Internalized vs. externalized authority", probeDescription: "Ask about what happens when they violate their own standards — does the critical voice feel like their own internal moral compass, or like they are answering to something outside themselves" },
  "1_4": { axis: "Moral correction vs. felt deficiency", probeDescription: "Ask whether recurring discomfort is more about what is wrong in the world that needs fixing, or about something wrong or missing inside themselves" },
  "1_8": { axis: "Controlled anger vs. expressed anger", probeDescription: "Ask about the relationship with anger — is it something they try to contain and channel righteously, or something they express directly and without apology" },
  "1_9": { axis: "Inner critic activation vs. inner numbness", probeDescription: "Ask whether their default resting state is more like a persistent internal commentary about what needs improving, or more like a pleasant fog where their own opinions and desires become hard to locate" },
  "2_3": { axis: "Being needed vs. being admired", probeDescription: "Ask about a time they felt most fulfilled — was it when someone genuinely needed them and they could provide, or when they achieved something visible and received recognition" },
  "2_4": { axis: "Other-focused giving vs. self-focused longing", probeDescription: "Ask where their attention naturally goes in relationships — toward what the other person needs from them, or toward their own emotional experience and whether they feel truly seen" },
  "2_9": { axis: "Active giving vs. passive merging", probeDescription: "Ask whether their pattern of accommodating others feels driven more by warmth and a desire to be indispensable, or by difficulty saying no and a tendency to lose track of their own needs entirely" },
  "3_4": { axis: "Image management vs. authenticity longing", probeDescription: "Ask what happens when they sense others do not value them — do they pivot to impress and adjust their presentation, or do they feel confirmed in a fear of being fundamentally different or unseen" },
  "3_7": { axis: "Image-based worth vs. pain avoidance", probeDescription: "Ask about failure — is the first impulse to fix their reputation and demonstrate competence to others, or to move away from the feeling of failure toward something new and exciting" },
  "3_8": { axis: "Power through image vs. power through force", probeDescription: "Ask about disrespect — is their primary move to demonstrate competence and prove worth, or to assert force and reclaim control directly" },
  "4_5": { axis: "Emotional intensity vs. emotional detachment", probeDescription: "Ask how they handle overwhelming feelings — do they move deeper into the feeling, amplifying it as proof of their depth, or do they detach and retreat into analysis and observation" },
  "4_6": { axis: "Authenticity longing vs. security seeking", probeDescription: "Ask about the deeper fear — is it more about not being truly known for who they are, or about not having the support and guidance to face an uncertain world" },
  "4_9": { axis: "Emotional amplification vs. emotional flattening", probeDescription: "Ask what happens to strong emotions — do they intensify and become central to identity, or do they get dampened and smoothed over to maintain inner peace" },
  "5_6": { axis: "Withdrawal for competence vs. vigilance for security", probeDescription: "Ask what they do when they feel unprepared — do they retreat to study and accumulate knowledge until they feel sufficient, or do they seek allies, test scenarios, and scan for threats" },
  "5_7": { axis: "Depth withdrawal vs. breadth expansion", probeDescription: "Ask about their relationship with limitation — do they minimize needs and narrow their world to feel safe, or do they resist limitation by keeping options open and staying in motion" },
  "5_9": { axis: "Withdrawal for competence vs. withdrawal for peace", probeDescription: "Ask about pulling back from the world — is it more to replenish resources and knowledge, or more to avoid the friction of conflict and external expectation" },
  "6_7": { axis: "Worst-case scanning vs. best-case generating", probeDescription: "Ask what their mind does with uncertainty — does it generate threat scenarios and contingency plans, or does it generate exciting possibilities and escape routes from discomfort" },
  "6_8": { axis: "Counter-phobic testing vs. natural dominance", probeDescription: "Ask about moving toward threats — is it from a place of needing to face down fears before they face them, or from a place of confidence in their own strength and a refusal to be controlled" },
  "7_8": { axis: "Avoidance of pain vs. avoidance of vulnerability", probeDescription: "Ask what they find hardest to sit with — painful emotions and limitation, or the experience of being vulnerable and not in control" },
  "8_9": { axis: "Confrontation vs. accommodation", probeDescription: "Ask about a recent disagreement — did they push their position forcefully, or did they find themselves going along to keep the peace despite having a strong opinion" },
  "9_1": { axis: "Self-forgetting vs. self-criticizing", probeDescription: "Ask what their inner monologue sounds like on an ordinary day — is it relatively quiet, pleasant, and diffuse, or is it a running commentary evaluating what they and others should be doing better" },
};

const passionDescriptions: Record<number, { name: string; description: string }> = {
  1: { name: "Resentment", description: "A persistent, slow-burning irritation at imperfection — in the world, in others, and most painfully, in yourself." },
  2: { name: "Pride", description: "A deep investment in being indispensable — and a difficulty acknowledging the needs and desires that make you depend on others in return." },
  3: { name: "Self-Deception", description: "A tendency to lose contact with your own authentic feelings, replacing them with the performing self that earns approval and drives achievement." },
  4: { name: "Envy", description: "A recurring sense that others have something essential that you lack — a wholeness, a belonging, or a groundedness that feels perpetually just out of reach." },
  5: { name: "Avarice", description: "A compulsive hoarding of inner resources — time, energy, privacy, knowledge — as protection against a world that feels too demanding and depleting." },
  6: { name: "Fear", description: "A near-constant background vigilance — scanning for what could go wrong, who can be trusted, and what support is available if the worst happens." },
  7: { name: "Gluttony", description: "An insatiable appetite for experience, options, and stimulation — and a reflexive turning away from pain, limitation, or prolonged difficulty." },
  8: { name: "Lust", description: "An intensity that demands full contact with life — and an unconscious pattern of overwhelming situations, people, and even yourself in the pursuit of aliveness." },
  9: { name: "Sloth", description: "A profound self-forgetting — a habit of prioritizing others' agendas, avoiding inner friction, and drifting from your own priorities, desires, and presence." },
};

const growthEdges: Record<number, { edge: string; operationalTarget: string }> = {
  1: { edge: "Tolerating imperfection without immediately correcting it", operationalTarget: "Recognize the internal critic as a protective voice, not objective truth. Practice letting something be 'good enough' without revising it." },
  2: { edge: "Naming and advocating for personal needs without waiting for permission", operationalTarget: "Experiment with receiving care without deflecting or immediately reciprocating. Notice what you need before asking what others need." },
  3: { edge: "Staying present in failure or stillness without pivoting to achievement", operationalTarget: "Practice sharing something genuinely incomplete or inadequate with one trusted person. Sit in the discomfort of not performing." },
  4: { edge: "Moving toward ordinary engagement rather than awaiting perfect emotional conditions", operationalTarget: "Notice when idealization of the absent is protecting you against engaging with what is actually available. Act before the feeling arrives." },
  5: { edge: "Increasing emotional and relational engagement before feeling fully ready", operationalTarget: "Practice being in the room — emotionally and relationally — without the exit route of analysis or withdrawal. Share something before you've fully formulated it." },
  6: { edge: "Accessing inner authority rather than outsourcing guidance", operationalTarget: "Sit with uncertainty for a defined period without seeking reassurance, worst-case planning, or external validation. Trust your own assessment." },
  7: { edge: "Moving toward discomfort rather than generating alternatives to it", operationalTarget: "Practice staying in one thing — including pain or boredom — to completion. Notice the impulse to reframe, plan, or escape, and pause before acting on it." },
  8: { edge: "Tolerating vulnerability without converting it to strength, anger, or control", operationalTarget: "Allow others to be right, or to lead, without experiencing it as defeat. Let someone see you uncertain or soft without armoring up." },
  9: { edge: "Tracking and asserting personal agenda and preference in real time", operationalTarget: "Before asking what others want, identify what you actually want. Practice stating a clear preference in at least one interaction per day." },
};

const wizardPrescriptions: Record<number, { primary: { wizardId: string; label: string; reason: string }; secondary: { wizardId: string; label: string; reason: string } }> = {
  1: {
    primary: { wizardId: "schema-detective", label: "Schema Detective", reason: "to examine the Unrelenting Standards and Punitiveness schemas that fuel your inner critic" },
    secondary: { wizardId: "ifs", label: "IFS", reason: "to work directly with the Inner Critic as a protective part that can be appreciated and softened" },
  },
  2: {
    primary: { wizardId: "relational-blueprint", label: "Relational Blueprint", reason: "to map how your giving patterns shape your closest relationships and what they cost you" },
    secondary: { wizardId: "attachment-assessment", label: "Attachment Assessment", reason: "to explore the attachment dynamics beneath your pattern of making yourself indispensable" },
  },
  3: {
    primary: { wizardId: "kegan", label: "Kegan Stage Assessment", reason: "to explore how much of your identity is embedded in performance and achievement — and what lies beneath it" },
    secondary: { wizardId: "shadow-journaling", label: "Shadow Journaling", reason: "to reconnect with the authentic feelings that get overridden by the drive to succeed" },
  },
  4: {
    primary: { wizardId: "ifs", label: "IFS", reason: "to work with the part that holds the sense of deficiency or being fundamentally flawed" },
    secondary: { wizardId: "contemplative-inquiry", label: "Contemplative Inquiry", reason: "to explore the question of identity and belonging from a contemplative rather than emotional vantage point" },
  },
  5: {
    primary: { wizardId: "relational-pattern-chatbot", label: "Relational Pattern Chatbot", reason: "to explore your relational patterns — especially the withdrawal and self-sufficiency that may cost you connection" },
    secondary: { wizardId: "somatic", label: "Somatic Generator", reason: "to reconnect with bodily experience, which is often the first thing minimized when you retreat into your mind" },
  },
  6: {
    primary: { wizardId: "immunity-to-change", label: "Immunity to Change", reason: "to surface the competing commitment to safety that may be blocking the changes you want to make" },
    secondary: { wizardId: "dbt-coach", label: "DBT Coach", reason: "to build distress tolerance skills that reduce the need for external reassurance" },
  },
  7: {
    primary: { wizardId: "321", label: "3-2-1 Reflection", reason: "to work with the shadow of avoided pain and limitation — the feelings you reflexively move away from" },
    secondary: { wizardId: "memory-reconsolidation", label: "Memory Reconsolidation", reason: "to process specific memories where pain was bypassed rather than metabolized" },
  },
  8: {
    primary: { wizardId: "relational-blueprint", label: "Relational Blueprint", reason: "to examine how your intensity and need for control shape your most important relationships" },
    secondary: { wizardId: "big-mind", label: "Big Mind Process", reason: "to access the vulnerable, tender dimensions of experience that your protective strength normally overrides" },
  },
  9: {
    primary: { wizardId: "so", label: "Subject-Object Move", reason: "to identify where you are embedded in others' agendas — fused with them rather than freely choosing them" },
    secondary: { wizardId: "immunity-to-change", label: "Immunity to Change", reason: "to uncover the hidden commitments that keep you from asserting your own desires and priorities" },
  },
};

// ─── Zod schemas ──────────────────────────────────────────────────────────────

const disambiguationSchema = z.object({ question: z.string() });
const portraitSchema = z.object({
  portrait: z.string(),
  provisionalType: z.number(),
  typingConfidence: z.enum(["high", "medium", "low"]),
});
const recommendationSchema = z.object({ recommendation: z.string() });

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getAxisKey(a: number, b: number): string {
  return [a, b].sort((x, y) => x - y).join('_');
}

function tallySignals(selections: { type: number }[]): [number, number] {
  const counts: Record<number, number> = {};
  for (const s of selections) {
    counts[s.type] = (counts[s.type] || 0) + 1;
  }
  const sorted = Object.entries(counts).sort((a, b) => Number(b[1]) - Number(a[1]));
  const primary = sorted[0] ? Number(sorted[0][0]) : 0;
  const secondary = sorted[1] ? Number(sorted[1][0]) : 0;
  return [primary, secondary];
}

// ─── Initial draft ────────────────────────────────────────────────────────────

const initialDraft: EnneagramCompassDraft = {
  triadSelection: null,
  candidateTypes: [],
  forcedChoiceSelections: [],
  primaryCandidate: 0,
  secondaryCandidate: 0,
  disambiguationQuestion: '',
  disambiguationResponse: '',
  portrait: '',
  provisionalType: 0,
  typingConfidence: 'medium',
  disconfirmationResponse: '',
  practiceRecommendation: '',
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function EnneagramCompassWizard({ isOpen, onClose, userId }: Props) {
  const [step, setStep] = useState<WizardStep>('EPISTEMIC_FRAME');
  const [draft, updateDraft, , clearDraft] = useWizardDraft<EnneagramCompassDraft>(
    'aura-draft-enneagram-compass',
    initialDraft
  );

  // Triad filter state
  const [showTiebreaker, setShowTiebreaker] = useState(false);
  const tiebreakerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Motivation map state
  const [pairIndex, setPairIndex] = useState(0);
  const [pairTransitioning, setPairTransitioning] = useState(false);

  // AI loading states
  const [isGeneratingDisambig, setIsGeneratingDisambig] = useState(false);
  const [isGeneratingPortrait, setIsGeneratingPortrait] = useState(false);
  const [isGeneratingRec, setIsGeneratingRec] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // All hooks before early return
  useEffect(() => {
    return () => {
      if (tiebreakerTimerRef.current) clearTimeout(tiebreakerTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (step === 'TRIAD_FILTER' && !showTiebreaker) {
      tiebreakerTimerRef.current = setTimeout(() => setShowTiebreaker(true), 30000);
      return () => {
        if (tiebreakerTimerRef.current) clearTimeout(tiebreakerTimerRef.current);
      };
    }
  }, [step, showTiebreaker]);

  // Reset pair index when entering motivation map
  useEffect(() => {
    if (step === 'MOTIVATION_MAP') {
      setPairIndex(0);
    }
  }, [step]);

  if (!isOpen) return null;

  const currentStepIndex = STEP_ORDER.indexOf(step);
  const progress = Math.round((currentStepIndex / (STEP_ORDER.length - 1)) * 100);

  const pairs = draft.triadSelection ? motivationPairs[draft.triadSelection] : [];

  // ─── Navigation ─────────────────────────────────────────────────────────────

  const handleBack = () => {
    if (step === 'MOTIVATION_MAP' && pairIndex > 0) {
      setPairIndex(i => i - 1);
      return;
    }
    const idx = STEP_ORDER.indexOf(step);
    if (idx > 0) setStep(STEP_ORDER[idx - 1]);
  };

  const handleTriadSelect = (triad: Triad) => {
    if (tiebreakerTimerRef.current) clearTimeout(tiebreakerTimerRef.current);
    updateDraft({
      triadSelection: triad,
      candidateTypes: triadCandidates[triad],
      forcedChoiceSelections: [],
      primaryCandidate: 0,
      secondaryCandidate: 0,
    });
    setStep('MOTIVATION_MAP');
    setPairIndex(0);
  };

  const handleForcedChoice = async (typeChosen: number) => {
    if (pairTransitioning) return;
    const newSelections = [...draft.forcedChoiceSelections, { pairIndex, type: typeChosen }];
    updateDraft({ forcedChoiceSelections: newSelections });

    if (pairIndex < pairs.length - 1) {
      setPairTransitioning(true);
      setTimeout(() => {
        setPairIndex(i => i + 1);
        setPairTransitioning(false);
      }, 300);
    } else {
      // Final pair — compute candidates and move on
      const [primary, secondary] = tallySignals(newSelections.map(s => ({ type: s.type })));
      updateDraft({ primaryCandidate: primary, secondaryCandidate: secondary, forcedChoiceSelections: newSelections });
      await generateDisambiguationQuestion(primary, secondary);
      setStep('DISAMBIGUATION');
    }
  };

  // ─── AI calls ───────────────────────────────────────────────────────────────

  const generateDisambiguationQuestion = async (primary: number, secondary: number) => {
    setIsGeneratingDisambig(true);
    try {
      const axisKey = getAxisKey(primary, secondary);
      const axisData = disambiguationAxes[axisKey];
      if (!axisData) {
        updateDraft({ disambiguationQuestion: "Describe a recent situation where you felt most challenged — what happened inside you first?" });
        return;
      }
      const prompt = `You are a psychologically trained assistant helping a user explore their motivational patterns. You are holding two hypotheses about the user's core pattern: Type ${primary} and Type ${secondary}.

The distinguishing axis between these two types is: ${axisData.axis}

Your task: Generate exactly ONE open-ended question that targets this axis. The question must:
- Ask about a felt experience, a concrete situation, or an internal reaction — NOT a preference, value, or abstract self-description
- Use plain, conversational language — no Enneagram jargon, no type numbers, no technical psychology terms
- Be specific enough that the two types would answer it differently
- Be no longer than 2 sentences

Probe focus: ${axisData.probeDescription}

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{"question": "your question here"}`;
      const result = await callGrokThenAIJson('EnneagramCompass.disambig', prompt, undefined, disambiguationSchema);
      updateDraft({ disambiguationQuestion: result.question });
    } catch (err) {
      console.error('[EnneagramCompass] Disambiguation question error:', err);
      updateDraft({ disambiguationQuestion: "Describe a recent situation where you felt most challenged — what happened inside you first?" });
    } finally {
      setIsGeneratingDisambig(false);
    }
  };

  const generatePortrait = async () => {
    setIsGeneratingPortrait(true);
    try {
      const prompt = `You are generating a provisional motivational portrait for a user who has completed an Enneagram-informed self-reflection process. Based on the data below, write a personalized portrait of this person's recurring motivational and defensive pattern.

User's triad: ${draft.triadSelection}
Forced-choice signal pattern: ${JSON.stringify(draft.forcedChoiceSelections)}
Provisional type (highest signal): Type ${draft.primaryCandidate}
Secondary candidate: Type ${draft.secondaryCandidate}
AI disambiguation question asked: "${draft.disambiguationQuestion}"
User's free-text response: "${draft.disambiguationResponse}"

RULES — follow these exactly:
1. Write 4 to 6 sentences.
2. Do NOT use Enneagram type numbers or Enneagram jargon.
3. Use the user's own words and phrasing from their free-text response wherever possible. Do not translate their language into clinical or spiritual vocabulary.
4. Frame the portrait as a provisional hypothesis. Use language like "tends to," "often," "the pattern that appears most consistently in your responses."
5. NEVER write "You are a..." as a statement of identity. Always: "The pattern that appears most consistently is..." or "You tend to..."
6. The portrait must be specific enough that a person with a genuinely different motivational pattern would read it and say "that's not me."
7. Based on the alignment between the forced-choice signals and the disambiguation response, assess a typing confidence level: "high" if the disambiguation response clearly confirms the primary candidate, "medium" if it is ambiguous or partially fits both candidates, "low" if the disambiguation response seems to contradict the forced-choice result.

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{"portrait": "4-6 sentence portrait", "provisionalType": 6, "typingConfidence": "medium"}`;
      const result = await callGrokThenAIJson('EnneagramCompass.portrait', prompt, undefined, portraitSchema);
      updateDraft({
        portrait: result.portrait,
        provisionalType: result.provisionalType,
        typingConfidence: result.typingConfidence,
      });
    } catch (err) {
      console.error('[EnneagramCompass] Portrait generation error:', err);
      updateDraft({
        portrait: "The pattern that appears most consistently in your responses suggests a strong pull toward one of several core motivational structures. This portrait is provisional — treat it as a hypothesis to test against your lived experience over time.",
        provisionalType: draft.primaryCandidate,
        typingConfidence: 'low',
      });
    } finally {
      setIsGeneratingPortrait(false);
    }
  };

  const generateRecommendation = async () => {
    setIsGeneratingRec(true);
    try {
      const type = draft.provisionalType || draft.primaryCandidate;
      const growthEdge = growthEdges[type];
      const prescription = wizardPrescriptions[type];
      if (!growthEdge || !prescription) {
        updateDraft({ practiceRecommendation: "Continue exploring the patterns surfaced in this session through sustained practice." });
        return;
      }
      const prompt = `You are writing a brief, personalized practice recommendation for a user who has just completed an Enneagram-informed self-reflection.

Provisional type: ${type}
Growth edge: "${growthEdge.edge}"
Operational target: "${growthEdge.operationalTarget}"
User's disconfirmation response (what they said the portrait missed): "${draft.disconfirmationResponse}"
Primary recommended wizard: ${prescription.primary.wizardId} — ${prescription.primary.reason}
Secondary recommended wizard: ${prescription.secondary.wizardId} — ${prescription.secondary.reason}

Write a single cohesive paragraph (3-5 sentences) that:
1. Names the growth edge in the user's own language where possible
2. Explains why the two recommended practices are the right next step
3. Acknowledges the user's disconfirmation response
4. Does NOT use Enneagram type numbers or jargon
5. Ends with an encouraging but honest sentence about the time and practice required

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{"recommendation": "your paragraph here"}`;
      const result = await callGrokThenAIJson('EnneagramCompass.recommendation', prompt, undefined, recommendationSchema);
      updateDraft({ practiceRecommendation: result.recommendation });
    } catch (err) {
      console.error('[EnneagramCompass] Recommendation error:', err);
      updateDraft({ practiceRecommendation: "The patterns surfaced here point toward two specific practices that will help you work with this material in a sustained way. Begin with whichever feels most accessible, and return to the other within a month." });
    } finally {
      setIsGeneratingRec(false);
    }
  };

  // ─── Completion (Screen 7 mount) ─────────────────────────────────────────────

  const handleCompletion = async () => {
    setIsSaving(true);
    setSaveError('');
    try {
      const type = draft.provisionalType || draft.primaryCandidate;
      const passion = passionDescriptions[type];
      const prescription = wizardPrescriptions[type];
      const confidenceScore = draft.typingConfidence === 'high' ? 0.8 : draft.typingConfidence === 'medium' ? 0.6 : 0.4;

      const sessionId = uuidv4();
      const sessionData: EnneagramCompassSession = {
        id: sessionId,
        date: new Date().toISOString(),
        wizardType: 'Enneagram Compass',
        triadSelection: draft.triadSelection!,
        candidateTypes: draft.candidateTypes,
        forcedChoiceSelections: draft.forcedChoiceSelections,
        primaryCandidate: draft.primaryCandidate,
        secondaryCandidate: draft.secondaryCandidate,
        disambiguationQuestion: draft.disambiguationQuestion,
        disambiguationResponse: draft.disambiguationResponse,
        portrait: draft.portrait,
        provisionalType: type,
        typingConfidence: draft.typingConfidence,
        disconfirmationResponse: draft.disconfirmationResponse,
        practiceRecommendation: draft.practiceRecommendation,
      };

      // Write 1: Integrated insight to Supabase
      if (userId && userId !== 'anonymous') {
        const insightPayload = {
          id: uuidv4(),
          user_id: userId,
          session_id: sessionId,
          mind_tool_type: 'enneagram_compass',
          detected_pattern: `Provisional type ${type} (${draft.triadSelection} triad): ${draft.portrait.substring(0, 200)}`,
          suggested_shadow_work: passion ? `Work with the ${passion.name} passion: ${passion.description}` : '',
          suggested_next_steps: prescription ? [prescription.primary.wizardId, prescription.secondary.wizardId] : [],
          confidence_score: confidenceScore,
          lineage: 'EnneagramCompass v1',
          date_created: new Date().toISOString(),
        };
        await supabase.from('integrated_insights').insert(insightPayload);
      }

      // Write 2: User preferences
      if (userId && userId !== 'anonymous') {
        await updatePreferences({
          enneagramType: type,
          enneagramTriad: draft.triadSelection,
          enneagramPassion: passion?.name,
          enneagramTypingConfidence: draft.typingConfidence,
          enneagramLastUpdated: new Date().toISOString(),
        } as any);
      }

      // Write session
      if (userId && userId !== 'anonymous') {
        await wizardSessionService.saveSession({
          user_id: userId,
          session_id: sessionId,
          type: 'Enneagram Compass',
          content: sessionData,
          created_at: sessionData.date,
        });
      }

      clearDraft();
    } catch (err) {
      console.error('[EnneagramCompass] Save error:', err);
      setSaveError('There was an error saving your session. Your session data is stored locally.');
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Screen renderers ────────────────────────────────────────────────────────

  const renderEpistemicFrame = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <AstralCompassIcon className="w-14 h-14 text-amber-400 mx-auto mb-6 opacity-80" />
        <h2 className="text-3xl font-serif text-amber-100 mb-6">Before We Begin</h2>
      </div>
      <div className="space-y-5 text-stone-300 leading-relaxed">
        <p>
          The Enneagram is a nine-pattern model of human motivation. It maps recurring fears, desires, and emotional habits — not personality traits or behaviors. It is not a diagnosis.
        </p>
        <p>
          A 2020 systematic review of 104 studies found meaningful correlations between Enneagram measures and self-awareness outcomes, alongside mixed support for its structural claims. Academic opinion ranges from cautiously open to skeptical. AOS treats it as one hypothesis-generating lens among many — not as settled science or a permanent verdict about who you are.
        </p>
        <p>
          You will leave this session with a candidate pattern — a working hypothesis to test against your lived experience over time. Recognition in a single session is not transformation. Transformation comes from sustained practice.
        </p>
        <p className="text-stone-400 text-sm">
          You can stop at any point. Choosing not to use the Enneagram will not affect your access to any other AOS practice.
        </p>
      </div>
      <div className="pt-4">
        <button
          onClick={() => setStep('TRIAD_FILTER')}
          className="w-full sm:w-auto px-8 py-3 min-h-[44px] bg-amber-900/40 hover:bg-amber-900/60 border border-amber-500/40 hover:border-amber-400/60 text-amber-100 font-serif text-lg rounded-xl transition-all duration-300"
        >
          I understand — let's begin
        </button>
      </div>
    </div>
  );

  const renderTriadFilter = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <ConsciousNodeIcon className="w-12 h-12 text-amber-400 mx-auto mb-4 opacity-80" />
        <h2 className="text-2xl font-serif text-amber-100 mb-3">The First Question</h2>
        <p className="text-stone-400 max-w-lg mx-auto leading-relaxed">
          When something in your life feels fundamentally wrong or unsafe, what tends to activate first inside you?
        </p>
      </div>

      <div className="space-y-4">
        {[
          {
            triad: 'Gut' as Triad,
            label: 'A Physical Response',
            description: 'A bracing in your body — tension in your belly or chest, an urge to assert yourself or push back. A deep resistance to being controlled or overridden, even when you can\'t fully articulate why.',
          },
          {
            triad: 'Heart' as Triad,
            label: 'An Emotional Response',
            description: 'An immediate sensitivity to how this affects your connection to others, or how others are now seeing you. An urge to manage the relationship, your image, or the emotional temperature in the room.',
          },
          {
            triad: 'Head' as Triad,
            label: 'A Mental Response',
            description: 'A scanning, analyzing, planning activation. An urge to gather more information before acting, or to step back and observe the situation from a safe distance rather than entering it immediately.',
          },
        ].map(({ triad, label, description }) => (
          <button
            key={triad}
            onClick={() => handleTriadSelect(triad)}
            className="w-full text-left p-5 min-h-[44px] rounded-xl border border-stone-800 bg-stone-900/40 hover:bg-amber-950/30 hover:border-amber-500/40 transition-all duration-300 group"
          >
            <div className="font-serif text-amber-200 text-lg mb-2 group-hover:text-amber-100 transition-colors">{label}</div>
            <div className="text-stone-400 text-sm leading-relaxed group-hover:text-stone-300 transition-colors">{description}</div>
          </button>
        ))}
      </div>

      {!showTiebreaker && (
        <button
          onClick={() => setShowTiebreaker(true)}
          className="text-xs text-stone-500 hover:text-stone-400 transition-colors underline underline-offset-2 mt-2"
        >
          I genuinely can't choose
        </button>
      )}

      {showTiebreaker && (
        <div className="mt-6 p-5 bg-stone-900/60 border border-amber-900/40 rounded-xl animate-in fade-in duration-400">
          <p className="text-amber-200/80 font-serif text-base mb-4 leading-relaxed">
            When you imagine being completely at peace — what has disappeared?
          </p>
          <div className="space-y-3">
            {[
              { triad: 'Gut' as Triad, text: 'Conflict has stopped.' },
              { triad: 'Heart' as Triad, text: 'Everyone is okay and genuinely connected to me.' },
              { triad: 'Head' as Triad, text: 'All threats have been identified and accounted for.' },
            ].map(({ triad, text }) => (
              <button
                key={triad}
                onClick={() => handleTriadSelect(triad)}
                className="w-full text-left px-4 py-3 min-h-[44px] rounded-lg border border-stone-800 bg-stone-900/40 hover:bg-amber-950/30 hover:border-amber-500/40 text-stone-300 hover:text-amber-100 text-sm transition-all duration-300"
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderMotivationMap = () => {
    if (!draft.triadSelection || pairs.length === 0) return null;
    const currentPair = pairs[pairIndex];
    if (!currentPair) return null;

    return (
      <div className={`space-y-6 max-w-2xl mx-auto transition-opacity duration-300 ${pairTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        <div className="text-center mb-8">
          <InquiryVortexIcon className="w-12 h-12 text-amber-400 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl font-serif text-amber-100 mb-3">Choose the Closer Truth</h2>
          <p className="text-stone-400 text-sm">Neither may fit perfectly. Choose the one that lands as more honest.</p>
        </div>

        <div className="bg-stone-900/50 border border-amber-900/30 rounded-xl p-5 mb-6">
          <p className="text-stone-300 leading-relaxed font-serif">{currentPair.q}</p>
        </div>

        <div className="space-y-4">
          {currentPair.options.map((opt) => (
            <button
              key={opt.type}
              onClick={() => handleForcedChoice(opt.type)}
              className="w-full text-left p-5 min-h-[44px] rounded-xl border border-stone-800 bg-stone-900/40 hover:bg-amber-950/30 hover:border-amber-500/40 transition-all duration-300 group"
            >
              <p className="text-stone-300 text-sm leading-relaxed group-hover:text-stone-200 transition-colors">{opt.text}</p>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderDisambiguation = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <AstralCompassIcon className="w-12 h-12 text-amber-400 mx-auto mb-4 opacity-80" />
        <h2 className="text-2xl font-serif text-amber-100 mb-3">One More Question</h2>
        <p className="text-stone-400 max-w-lg mx-auto text-sm leading-relaxed">
          Your responses so far point in two directions. This question helps distinguish between them.
        </p>
      </div>

      {isGeneratingDisambig ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-2 border-amber-500/40 border-t-amber-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-stone-500 text-sm">Generating question...</p>
        </div>
      ) : (
        <>
          <div className="bg-amber-950/20 border border-amber-900/40 rounded-xl p-6">
            <p className="text-amber-100 font-serif text-lg leading-relaxed">{draft.disambiguationQuestion}</p>
          </div>

          <div>
            <label className="block text-sm text-stone-400 mb-2">
              Your response <span className="text-stone-600">(minimum 30 characters)</span>
            </label>
            <textarea
              value={draft.disambiguationResponse}
              onChange={e => updateDraft({ disambiguationResponse: e.target.value })}
              className="w-full bg-stone-900/50 border border-stone-800 rounded-xl p-4 text-stone-200 focus:outline-none focus:border-amber-500/50 min-h-[140px] resize-none leading-relaxed"
              placeholder="Take your time. Write in your own words — don't try to answer 'correctly'."
            />
            <div className="text-right text-xs text-stone-600 mt-1">
              {draft.disambiguationResponse.length}/30 min
            </div>
          </div>

          <button
            disabled={draft.disambiguationResponse.trim().length < 30 || isGeneratingPortrait}
            onClick={async () => {
              await generatePortrait();
              setStep('PORTRAIT');
            }}
            className="w-full sm:w-auto px-8 py-3 min-h-[44px] bg-amber-900/40 hover:bg-amber-900/60 border border-amber-500/40 hover:border-amber-400/60 text-amber-100 font-serif rounded-xl transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isGeneratingPortrait ? 'Generating portrait...' : 'Continue'}
          </button>
        </>
      )}
    </div>
  );

  const renderPortrait = () => {
    const type = draft.provisionalType || draft.primaryCandidate;
    const passion = passionDescriptions[type];

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <AstralCompassIcon className="w-12 h-12 text-amber-400 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl font-serif text-amber-100 mb-2">Your Provisional Portrait</h2>
          <p className="text-stone-500 text-xs uppercase tracking-widest">A working hypothesis — not a verdict</p>
        </div>

        {isGeneratingPortrait ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-2 border-amber-500/40 border-t-amber-400 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-stone-500 text-sm">Generating your portrait...</p>
          </div>
        ) : (
          <>
            <div className="bg-stone-900/60 border border-amber-900/40 rounded-xl p-6">
              <p className="text-stone-200 leading-relaxed font-serif text-base">{draft.portrait}</p>
            </div>

            {passion && (
              <div className="bg-stone-950/60 border border-stone-800 rounded-xl p-5">
                <div className="text-xs text-stone-500 uppercase tracking-widest mb-2">Associated pattern: the {passion.name}</div>
                <p className="text-stone-400 text-sm leading-relaxed">{passion.description}</p>
              </div>
            )}

            {/* Safety note */}
            <div className="bg-amber-950/20 border border-amber-900/30 rounded-xl p-4">
              <p className="text-amber-200/70 text-xs leading-relaxed">
                If this exploration touches something that feels too large to hold alone, the IFS wizard offers a more supported container for working with intense emotional material.
              </p>
            </div>

            <div>
              <label className="block text-sm text-stone-400 mb-2">
                What does this portrait miss or get wrong?{' '}
                <span className="text-stone-600">(minimum 20 characters)</span>
              </label>
              <textarea
                value={draft.disconfirmationResponse}
                onChange={e => updateDraft({ disconfirmationResponse: e.target.value })}
                className="w-full bg-stone-900/50 border border-stone-800 rounded-xl p-4 text-stone-200 focus:outline-none focus:border-amber-500/50 min-h-[100px] resize-none leading-relaxed"
                placeholder="Describe what doesn't fit, or what feels misrepresented..."
              />
              <div className="text-right text-xs text-stone-600 mt-1">
                {draft.disconfirmationResponse.length}/20 min
              </div>
            </div>

            <div className="border-t border-stone-800/50 pt-4">
              <p className="text-stone-500 text-xs leading-relaxed italic">
                Recognition is not transformation. This portrait becomes useful through sustained practice — not through a single session of self-reflection.
              </p>
            </div>

            <button
              disabled={draft.disconfirmationResponse.trim().length < 20 || isGeneratingRec}
              onClick={async () => {
                await generateRecommendation();
                setStep('GROWTH_EDGE');
              }}
              className="w-full sm:w-auto px-8 py-3 min-h-[44px] bg-amber-900/40 hover:bg-amber-900/60 border border-amber-500/40 hover:border-amber-400/60 text-amber-100 font-serif rounded-xl transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isGeneratingRec ? 'Generating...' : 'Continue'}
            </button>
          </>
        )}
      </div>
    );
  };

  const renderGrowthEdge = () => {
    const type = draft.provisionalType || draft.primaryCandidate;
    const growthEdge = growthEdges[type];
    const prescription = wizardPrescriptions[type];

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <MerkabaIcon className="w-12 h-12 text-amber-400 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl font-serif text-amber-100 mb-2">Your Growth Edge</h2>
          <p className="text-stone-500 text-xs uppercase tracking-widest">Where sustained practice begins</p>
        </div>

        {growthEdge && (
          <>
            <div className="bg-amber-950/20 border border-amber-900/40 rounded-xl p-5">
              <div className="text-xs text-amber-500/70 uppercase tracking-widest mb-2">Growth edge</div>
              <p className="text-amber-100 font-serif leading-relaxed">{growthEdge.edge}</p>
            </div>
            <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-5">
              <div className="text-xs text-stone-500 uppercase tracking-widest mb-2">Operational target</div>
              <p className="text-stone-300 text-sm leading-relaxed">{growthEdge.operationalTarget}</p>
            </div>
          </>
        )}

        {isGeneratingRec ? (
          <div className="text-center py-8">
            <div className="w-6 h-6 border-2 border-amber-500/40 border-t-amber-400 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-stone-500 text-sm">Generating recommendation...</p>
          </div>
        ) : draft.practiceRecommendation && (
          <div className="bg-stone-900/40 border border-stone-800 rounded-xl p-5">
            <div className="text-xs text-stone-500 uppercase tracking-widest mb-3">Practice recommendation</div>
            <p className="text-stone-300 text-sm leading-relaxed">{draft.practiceRecommendation}</p>
          </div>
        )}

        {prescription && (
          <div className="space-y-3">
            <div className="text-xs text-stone-500 uppercase tracking-widest">Recommended next practices</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[prescription.primary, prescription.secondary].map((p, i) => (
                <div
                  key={p.wizardId}
                  className="p-4 bg-stone-900/40 border border-amber-900/30 rounded-xl"
                >
                  <div className="text-xs text-amber-500/70 uppercase tracking-widest mb-1">
                    {i === 0 ? 'Primary' : 'Secondary'}
                  </div>
                  <div className="text-amber-100 font-serif mb-2">{p.label}</div>
                  <p className="text-stone-400 text-xs leading-relaxed">{p.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-stone-800/50 pt-4">
          <p className="text-stone-500 text-xs leading-relaxed italic">
            Recognition is not transformation. This portrait becomes useful through sustained practice — not through a single session of self-reflection.
          </p>
        </div>

        <button
          onClick={async () => {
            setStep('COMPLETION');
            await handleCompletion();
          }}
          className="w-full sm:w-auto px-8 py-3 min-h-[44px] bg-amber-900/40 hover:bg-amber-900/60 border border-amber-500/40 hover:border-amber-400/60 text-amber-100 font-serif rounded-xl transition-all duration-300"
        >
          Complete Session
        </button>
      </div>
    );
  };

  const renderCompletion = () => {
    const type = draft.provisionalType || draft.primaryCandidate;
    const prescription = wizardPrescriptions[type];

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <AstralCompassIcon className="w-16 h-16 text-amber-400 mx-auto mb-6 opacity-80" />
          <h2 className="text-3xl font-serif text-amber-100 mb-4">Session Complete</h2>
          {isSaving ? (
            <p className="text-stone-400 text-sm">Saving your session...</p>
          ) : saveError ? (
            <p className="text-rose-400 text-sm">{saveError}</p>
          ) : (
            <p className="text-stone-400 leading-relaxed max-w-md mx-auto">
              Your provisional portrait and growth edge have been saved to your insight record.
            </p>
          )}
        </div>

        <div className="bg-stone-900/60 border border-amber-900/40 rounded-xl p-6 text-left">
          <p className="text-stone-300 text-sm leading-relaxed font-serif italic">
            Recognition is not transformation. This portrait becomes useful through sustained practice — not through a single session of self-reflection.
          </p>
        </div>

        {prescription && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-left">
            {[prescription.primary, prescription.secondary].map((p, i) => (
              <button
                key={p.wizardId}
                onClick={onClose}
                className="p-4 bg-stone-900/40 border border-amber-900/30 hover:border-amber-500/40 rounded-xl transition-all duration-300 text-left group"
              >
                <div className="text-xs text-amber-500/70 uppercase tracking-widest mb-1">
                  {i === 0 ? 'Begin here' : 'Then here'}
                </div>
                <div className="text-amber-100 font-serif group-hover:text-amber-50 transition-colors">{p.label}</div>
              </button>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full px-8 py-3 min-h-[44px] bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 rounded-xl transition-all duration-300 mt-4"
        >
          Return to Mind Lab
        </button>
      </div>
    );
  };

  const renderScreen = () => {
    switch (step) {
      case 'EPISTEMIC_FRAME': return renderEpistemicFrame();
      case 'TRIAD_FILTER': return renderTriadFilter();
      case 'MOTIVATION_MAP': return renderMotivationMap();
      case 'DISAMBIGUATION': return renderDisambiguation();
      case 'PORTRAIT': return renderPortrait();
      case 'GROWTH_EDGE': return renderGrowthEdge();
      case 'COMPLETION': return renderCompletion();
    }
  };

  // Hide nav buttons on screens that manage their own navigation
  const selfManaged = ['EPISTEMIC_FRAME', 'TRIAD_FILTER', 'MOTIVATION_MAP', 'DISAMBIGUATION', 'PORTRAIT', 'GROWTH_EDGE', 'COMPLETION'].includes(step);

  const showBack = step !== 'EPISTEMIC_FRAME' && step !== 'COMPLETION';

  return (
    <WizardFrame
      onClose={onClose}
      title="Enneagram Compass"
      accentColor="amber"
      currentStep={currentStepIndex + 1}
      totalSteps={STEP_ORDER.length}
      onNext={() => {}}
      onBack={showBack ? handleBack : () => {}}
      showBackButton={showBack}
      nextButtonDisabled={true}
      nextButtonText=""
    >
      <div className="max-w-2xl mx-auto py-4 px-1">
        {renderScreen()}
      </div>
    </WizardFrame>
  );
}
