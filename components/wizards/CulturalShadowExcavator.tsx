import React, { useState, useEffect, memo } from 'react';
import { WizardFrame } from '../shared/WizardFrame';
import { callGrokThenAIJson } from '../../services/ai/aiCore';
import { generateInsightFromSession } from '../../services/insightGenerator';
import { culturalShadowSchema, type CulturalShadowAnalysis } from '../../services/ai/wizardSchemas';
import { practices } from '../../constants';
import { CulturalShadowSession } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSaveSession: (session: CulturalShadowSession) => void;
  draft?: CulturalShadowSession | null;
  insightContext?: any;
  markInsightAsAddressed: (insightId: string, toolType: string, sessionId: string) => void;
  userId: string;
}

const STEPS = [
  'Introduction',
  'Lineage',
  'Beliefs',
  'Collective Shadow',
  'Personal Intersection',
  'Analysis',
  'Results',
  'Complete'
];

const newSession = (): CulturalShadowSession => ({
  id: crypto.randomUUID(),
  date: new Date().toISOString(),
  lineageNotes: '',
  inheritedBeliefsNotes: '',
  collectiveShadowNotes: '',
  personalShadowNotes: '',
  currentStep: 0,
});

const CulturalShadowExcavator = memo(({
  isOpen,
  onClose,
  onSaveSession,
  draft,
  insightContext,
  markInsightAsAddressed,
  userId
}: Props) => {
  const [session, setSession] = useState<CulturalShadowSession>(() => draft ?? newSession());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (draft) setSession(draft);
  }, [draft]);

  if (!isOpen) return null;

  const buildPrompt = (): string => {
    return `You are a depth psychologist and cultural analyst specializing in collective shadow work.

Cultural Lineage Notes:
${session.lineageNotes}

Inherited Beliefs:
${session.inheritedBeliefsNotes}

Collective Shadow Reflections:
${session.collectiveShadowNotes}

Personal-Cultural Shadow Intersection:
${session.personalShadowNotes}

Analyze this user's relationship to their cultural conditioning:
1. What are the dominant narratives their culture tells about success, worth, relationships, emotions, the body?
2. What patterns do they scapegoat or blame on "outsiders"?
3. What collective defenses (denial, projection, dissociation) does their culture employ?
4. How does the user's personal shadow align with and echo their culture's shadow?
5. What altitude/worldview (Spiral Dynamics) estimate fits them?
6. What specific liberation moves could help them transcend this conditioning?

Output ONLY valid JSON (2 objects):
{
  "collectiveShadowThemes": ["theme 1", "theme 2"],
  "personalAlignment": "description of how user mirrors cultural shadow",
  "inheritedBeliefs": ["belief 1", "belief 2"],
  "altitudeEstimate": "amber|orange|green|teal|turquoise",
  "liberationMoves": [{"pattern": "scarcity identity", "practice": "Golden Shadow on abundance"}],
  "recommendedWizard": "321|golden-shadow|kegan|contemplative-inquiry"
}`;
  };

  const handleAnalyze = async () => {
    if (!session.lineageNotes.trim() && !session.inheritedBeliefsNotes.trim() && !session.collectiveShadowNotes.trim() && !session.personalShadowNotes.trim()) {
      setError('Please fill in at least one section');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await callGrokThenAIJson(buildPrompt(), culturalShadowSchema);
      setSession(s => ({
        ...s,
        shadowAnalysis: result,
        currentStep: 7
      }));
    } catch (e: any) {
      setError(e.message || 'Analysis failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    onSaveSession(session);
    if (insightContext) {
      markInsightAsAddressed(insightContext.id, 'Cultural Shadow Excavator', session.id);
    }
    await generateInsightFromSession({
      wizardType: 'Cultural Shadow Excavator',
      sessionId: session.id,
      sessionName: 'Cultural Shadow Excavator',
      sessionReport: JSON.stringify({
        shadowAnalysis: session.shadowAnalysis,
      }),
      sessionSummary: session.shadowAnalysis?.personalAlignment ?? 'Cultural shadow excavated',
      userId,
      availablePractices: Object.values(practices).flatMap(category =>
        Array.isArray(category) ? category.map(p => ({ id: p.id, name: p.name })) : []
      ),
    });
    onClose();
  };

  return (
    <WizardFrame
      title="Cultural Shadow Excavator"
      steps={STEPS}
      currentStep={session.currentStep}
      onClose={onClose}
      onNext={() => {
        if (session.currentStep === 5) {
          handleAnalyze();
        } else {
          setSession(s => ({ ...s, currentStep: Math.min(s.currentStep + 1, STEPS.length - 1) }));
        }
      }}
      onBack={() => setSession(s => ({ ...s, currentStep: Math.max(s.currentStep - 1, 0) }))}
      isLoading={isLoading}
    >
      {error && (
        <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded text-purple-800 text-sm">
          {error}
        </div>
      )}

      {/* Step 0: Intro */}
      {session.currentStep === 0 && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-6">
            <h3 className="text-lg font-serif font-bold text-purple-900 mb-3">Lower-Left (LL) Quadrant: Cultural Shadow Excavation</h3>
            <p className="text-purple-800 mb-3">Cultural shadow is the hardest to see because it feels like <em>reality</em>, not a perspective. It's the conditioning you absorbed without choosing it.</p>
            <p className="text-purple-800 mb-3"><strong>What you'll excavate:</strong></p>
            <ul className="text-purple-800 space-y-1 ml-4 list-disc mb-3">
              <li>Inherited beliefs from your lineage (culture, class, religion, history)</li>
              <li>What your culture represses (collective shadow)</li>
              <li>How your personal shadow mirrors your culture's shadow</li>
              <li>Your altitude/worldview (Spiral Dynamics)</li>
              <li>Specific moves to transcend cultural conditioning</li>
            </ul>
            <p className="text-purple-700 text-sm italic mb-2">⚠️ Safety note: This work can surface discomfort, grief, or anger as you recognize patterns you've been carrying.</p>
          </div>
        </div>
      )}

      {/* Step 1: Lineage */}
      {session.currentStep === 1 && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Cultural Lineage</h4>
            <p className="text-sm text-slate-600 mb-3">Map your lineages: country/region of origin, class background, religion, generational trauma, immigrant experience, minority/majority status.</p>
            <textarea
              value={session.lineageNotes}
              onChange={(e) => setSession(s => ({ ...s, lineageNotes: e.target.value }))}
              placeholder="E.g., 'Irish Catholic, working class, 2nd generation immigrant. Grandparents' poverty shaped parents' scarcity mindset. Protestant majority environment → subtle othering.'"
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              rows={4}
            />
          </div>
        </div>
      )}

      {/* Step 2: Inherited Beliefs */}
      {session.currentStep === 2 && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Inherited Beliefs</h4>
            <p className="text-sm text-slate-600 mb-3">Complete each: "My culture taught me that [topic] is..."</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Success & Worth</label>
                <textarea
                  value={session.inheritedBeliefsNotes.split('|||')[0] || ''}
                  onChange={(e) => {
                    const parts = session.inheritedBeliefsNotes.split('|||');
                    parts[0] = e.target.value;
                    setSession(s => ({ ...s, inheritedBeliefsNotes: parts.join('|||') }));
                  }}
                  placeholder="...financial security, hard work, status symbols..."
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
                  rows={2}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Emotions & The Body</label>
                <textarea
                  value={session.inheritedBeliefsNotes.split('|||')[1] || ''}
                  onChange={(e) => {
                    const parts = session.inheritedBeliefsNotes.split('|||');
                    parts[1] = e.target.value;
                    setSession(s => ({ ...s, inheritedBeliefsNotes: parts.join('|||') }));
                  }}
                  placeholder="...weakness, shameful, repressed, strong/stoic..."
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
                  rows={2}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Relationships & Family</label>
                <textarea
                  value={session.inheritedBeliefsNotes.split('|||')[2] || ''}
                  onChange={(e) => {
                    const parts = session.inheritedBeliefsNotes.split('|||');
                    parts[2] = e.target.value;
                    setSession(s => ({ ...s, inheritedBeliefsNotes: parts.join('|||') }));
                  }}
                  placeholder="...duty, loyalty, sacrifice, obligation..."
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
                  rows={2}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Collective Shadow */}
      {session.currentStep === 3 && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Collective Shadow</h4>
            <p className="text-sm text-slate-600 mb-3">What does your culture struggle to see about itself? What does it project outward? Who/what does it scapegoat?</p>
            <textarea
              value={session.collectiveShadowNotes}
              onChange={(e) => setSession(s => ({ ...s, collectiveShadowNotes: e.target.value }))}
              placeholder="E.g., 'My culture celebrates individual achievement but can't admit systemic privilege. Scapegoats: lazy outsiders, entitled youth, immigrants. Collective defense: bootstrap myth (if you fail, it's your fault).'"
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              rows={4}
            />
          </div>
        </div>
      )}

      {/* Step 4: Personal Intersection */}
      {session.currentStep === 4 && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Personal-Cultural Intersection</h4>
            <p className="text-sm text-slate-600 mb-3">Where do you notice these cultural patterns operating in yourself? Where are you living inherited patterns as if they were your own?</p>
            <textarea
              value={session.personalShadowNotes}
              onChange={(e) => setSession(s => ({ ...s, personalShadowNotes: e.target.value }))}
              placeholder="E.g., 'I blame people for their poverty. I feel guilt about my emotions. I make sacrifices out of loyalty instead of love. I internalized the scarcity mindset despite material abundance.'"
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              rows={4}
            />
          </div>
        </div>
      )}

      {/* Step 5: Analysis Loading */}
      {session.currentStep === 5 && (
        <div className="text-center py-8">
          <p className="text-slate-700 mb-4">Excavating cultural shadow...</p>
          <div className="animate-spin h-8 w-8 border-4 border-purple-300 border-t-purple-600 rounded-full mx-auto"></div>
        </div>
      )}

      {/* Step 6: Analysis Results */}
      {session.currentStep === 7 && session.shadowAnalysis && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
            <h4 className="font-semibold text-purple-900 mb-2">Collective Shadow Themes</h4>
            <ul className="text-purple-800 space-y-1 ml-3 list-disc">
              {session.shadowAnalysis.collectiveShadowThemes.map((theme, idx) => (
                <li key={idx}>{theme}</li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-2">Your Personal Alignment</h4>
            <p className="text-slate-800 text-sm">{session.shadowAnalysis.personalAlignment}</p>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Worldview (Altitude)</h4>
            <p className="text-blue-800 capitalize font-bold text-lg">{session.shadowAnalysis.altitudeEstimate}</p>
            <p className="text-blue-700 text-xs mt-1">Spiral Dynamics stage: Your current meaning-making altitude</p>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 rounded-lg p-4">
            <h4 className="font-semibold text-orange-900 mb-2">Liberation Moves</h4>
            <div className="space-y-2">
              {session.shadowAnalysis.liberationMoves.map((move, idx) => (
                <div key={idx} className="bg-white border border-orange-100 rounded p-2">
                  <p className="text-xs font-semibold text-orange-800">{move.pattern}</p>
                  <p className="text-sm text-orange-900">{move.practice}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm text-purple-800"><strong>Recommended next step:</strong> {
              session.shadowAnalysis.recommendedWizard === '321' ? '3-2-1 Process' :
              session.shadowAnalysis.recommendedWizard === 'golden-shadow' ? 'Golden Shadow Reclamation' :
              session.shadowAnalysis.recommendedWizard === 'kegan' ? 'Kegan Assessment' :
              'Contemplative Inquiry'
            } to deepen this work.</p>
          </div>
        </div>
      )}

      {/* Step 8: Complete */}
      {session.currentStep === 8 && (
        <div className="text-center py-8 space-y-4">
          <div className="text-4xl">🔍</div>
          <p className="text-lg font-serif font-bold text-purple-900">Cultural shadow excavated</p>
          <p className="text-slate-700">You've named the conditioning you inherited. Seeing it clearly is the first step to transcending it. The next work is integrating these shadow materials into a more whole, liberated self.</p>
          <button
            onClick={handleComplete}
            className="mt-6 px-6 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700"
          >
            Save & Complete
          </button>
        </div>
      )}
    </WizardFrame>
  );
});

CulturalShadowExcavator.displayName = 'CulturalShadowExcavator';
export default CulturalShadowExcavator;
