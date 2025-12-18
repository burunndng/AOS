import React, { useState, useEffect } from 'react';
import { Book, Compass, Target, Zap, ChevronRight, Lightbulb, Eye, RefreshCw } from 'lucide-react';

// Sensemaking Lab: Didactic learning environment for sensemaking frameworks
// Unlike wizards (which are action-oriented tools), this is an educational space
// that teaches concepts, provides frameworks, and offers practice exercises.

type LabSection = 'overview' | 'frameworks' | 'practice' | 'patterns' | 'wizards';
type Framework = 'cynefin' | 'ooda' | 'weick' | 'kolb';

interface PracticeState {
  scenario: string;
  userResponse: string;
  framework: Framework;
  completed: boolean;
}

const PRACTICE_KEY = 'aura-sensemaking-practice';
import React, { useEffect, useMemo, useState } from 'react';
import { Lightbulb, Trash2, Upload, Brain, Loader, Search, X } from 'lucide-react';
import { getIntelligentGuidance } from '../../../services/intelligenceHub';
import type { IntelligenceContext } from '../../../types';
import { colors, spacing } from '../../../design-tokens';

// NOTE: This is intentionally self-contained and uses localStorage keys:
// - aura-sensemaking-lab-draft
// - aura-sensemaking-lab-sessions
// - aura-sensemaking-lab-insights (cached AI insights)

export type SensemakingLabDraft = {
  rawQuestion: string;
  focalQuestion: string;
  whatChanged: string;
  nextAction: string;
  falsifier: string;
  updatedAt: number;
};

export type SensemakingLabSession = {
  id: string;
  createdAt: number;
  draft: SensemakingLabDraft;
};

export type SensemakingLabInsight = {
  focalQuestion: string;
  guidance: string;
  confidence: number;
  cachedAt: number;
};

const DRAFT_KEY = 'aura-sensemaking-lab-draft';
const SESSIONS_KEY = 'aura-sensemaking-lab-sessions';
const INSIGHTS_KEY = 'aura-sensemaking-lab-insights';
const INSIGHT_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

function safeJsonParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export default function SensemakingLab(props: {
function nowId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const emptyDraft = (): SensemakingLabDraft => ({
  rawQuestion: '',
  focalQuestion: '',
  whatChanged: '',
  nextAction: '',
  falsifier: '',
  updatedAt: Date.now(),
});

/**
 * Sensemaking Lab Enhanced
 * - Question Refinery
 *   - rawQuestion (textarea)
 *   - focalQuestion (input) defaults to rawQuestion until user edits it
 * - AI Insights via Intelligence Hub
 * - Integration Note fields: whatChanged, nextAction, falsifier
 * - localStorage persistence
 * - Lens Picker: Eight Zones, IFS, 3-2-1, Perspective Shifter wizards
 * - Enhanced session management with view/delete capabilities
 */
export default function SensemakingLab(props: {
  // We keep props optional/minimal so the component is easy to wire into existing tab router.
  // If the host has wizard launchers, pass them in; otherwise we fall back to custom events.
  onLaunchEightZonesWizard?: (opts?: { prefill?: unknown }) => void;
  onLaunchIFSWizard?: () => void;
  onLaunchThreeTwoOneWizard?: () => void;
  onLaunchPerspectiveShifterWizard?: () => void;
}) {
  const [activeSection, setActiveSection] = useState<LabSection>('overview');
  const [activeFramework, setActiveFramework] = useState<Framework>('cynefin');
  const [practiceState, setPracticeState] = useState<PracticeState>(() => {
    const saved = safeJsonParse<PracticeState>(localStorage.getItem(PRACTICE_KEY));
    return saved ?? {
      scenario: '',
      userResponse: '',
      framework: 'cynefin',
      completed: false,
    };
  });

  const [hasEditedFocal, setHasEditedFocal] = useState(false);
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);
  const [aiInsight, setAiInsight] = useState<SensemakingLabInsight | null>(null);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [draft, setDraft] = useState<SensemakingLabDraft>(() => {
    const saved = safeJsonParse<SensemakingLabDraft>(localStorage.getItem(DRAFT_KEY));
    return saved ?? emptyDraft();
  });

  const [sessions, setSessions] = useState<SensemakingLabSession[]>(() => {
    const saved = safeJsonParse<SensemakingLabSession[]>(localStorage.getItem(SESSIONS_KEY)) ?? [];
    return saved.sort((a, b) => b.createdAt - a.createdAt);
  });

  // Persist draft
  useEffect(() => {
    localStorage.setItem(PRACTICE_KEY, JSON.stringify(practiceState));
  }, [practiceState]);

  const resetPractice = () => {
    setPracticeState({
      scenario: '',
      userResponse: '',
      framework: 'cynefin',
      completed: false,
    });
  };

  return (
    <div style={{
      padding: 20,
      maxWidth: 1200,
      margin: '0 auto',
      minHeight: '100vh',
      background: 'linear-gradient(to bottom, #0a0f1e, #1a1f2e)'
    }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{
          fontSize: 28,
          fontWeight: 700,
          marginBottom: 8,
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          gap: 12
        }}>
          <Book size={32} color="#4ade80" />
          Sensemaking Lab
        </h1>
        <p style={{ fontSize: 14, opacity: 0.7, color: '#cbd5e1' }}>
          Learn the frameworks and practices that help you make sense of complex situations
        </p>
      </div>

      {/* Navigation */}
      <div style={{
        display: 'flex',
        gap: 8,
        marginBottom: 24,
        flexWrap: 'wrap',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        paddingBottom: 12
      }}>
        {[
          { id: 'overview', label: 'Overview', icon: Compass },
          { id: 'frameworks', label: 'Frameworks', icon: Target },
          { id: 'practice', label: 'Practice', icon: Zap },
          { id: 'patterns', label: 'Patterns', icon: Eye },
          { id: 'wizards', label: 'Apply', icon: ChevronRight },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id as LabSection)}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: activeSection === id ? '2px solid #4ade80' : '1px solid rgba(255,255,255,0.2)',
              background: activeSection === id ? 'rgba(74, 222, 128, 0.1)' : 'rgba(255,255,255,0.05)',
              color: activeSection === id ? '#4ade80' : '#cbd5e1',
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: activeSection === id ? 600 : 400,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.2s'
            }}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {/* Content Sections */}
      {activeSection === 'overview' && <OverviewSection />}
      {activeSection === 'frameworks' && (
        <FrameworksSection
          activeFramework={activeFramework}
          setActiveFramework={setActiveFramework}
        />
      )}
      {activeSection === 'practice' && (
        <PracticeSection
          practiceState={practiceState}
          setPracticeState={setPracticeState}
          resetPractice={resetPractice}
        />
      )}
      {activeSection === 'patterns' && <PatternsSection />}
      {activeSection === 'wizards' && (
        <WizardsSection onLaunchEightZonesWizard={props.onLaunchEightZonesWizard} />
      )}
    </div>
  );
}

function OverviewSection() {
  return (
    <div style={{ color: '#e2e8f0' }}>
      <SectionCard title="What is Sensemaking?">
        <p style={{ marginBottom: 12, lineHeight: 1.6 }}>
          Sensemaking is the process by which we give meaning to experience. When faced with ambiguity,
          uncertainty, or complexity, sensemaking helps us:
        </p>
        <ul style={{ marginLeft: 20, marginBottom: 12, lineHeight: 1.8 }}>
          <li>Notice patterns and anomalies</li>
          <li>Frame questions effectively</li>
          <li>Test assumptions and hypotheses</li>
          <li>Update our understanding based on new information</li>
          <li>Make better decisions in uncertain contexts</li>
        </ul>
      </SectionCard>

      <SectionCard title="Why Learn Sensemaking?">
        <p style={{ marginBottom: 12, lineHeight: 1.6 }}>
          In complex adaptive systems (organizations, relationships, personal growth), simple cause-and-effect
          thinking often fails. Sensemaking frameworks help you:
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
          <FeatureBox icon="🎯" title="Better Questions" description="Frame problems in ways that reveal solutions" />
          <FeatureBox icon="🔍" title="Pattern Recognition" description="See what others miss in complex situations" />
          <FeatureBox icon="🧭" title="Navigate Uncertainty" description="Act confidently when answers aren't clear" />
          <FeatureBox icon="💡" title="Faster Learning" description="Update beliefs based on evidence, not ego" />
        </div>
      </SectionCard>

      <SectionCard title="Lab vs Wizards">
        <div style={{
          background: 'rgba(74, 222, 128, 0.1)',
          border: '1px solid rgba(74, 222, 128, 0.3)',
          borderRadius: 8,
          padding: 16,
          marginBottom: 12
        }}>
          <strong style={{ color: '#4ade80' }}>🧪 Sensemaking Lab</strong>
          <p style={{ marginTop: 8, opacity: 0.9, fontSize: 14 }}>
            Educational space for learning frameworks, practicing techniques, and understanding concepts.
            No LLM calls. Self-paced exploration.
          </p>
        </div>
        <div style={{
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: 8,
          padding: 16
        }}>
          <strong style={{ color: '#3b82f6' }}>⚡ Wizards</strong>
          <p style={{ marginTop: 8, opacity: 0.9, fontSize: 14 }}>
            Action-oriented tools that guide you through specific processes. Use LLMs to generate insights.
            Complete sessions to apply frameworks to real situations.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}

function FrameworksSection({
  activeFramework,
  setActiveFramework
}: {
  activeFramework: Framework;
  setActiveFramework: (f: Framework) => void;
}) {
  const frameworks = [
    { id: 'cynefin', name: 'Cynefin Framework', author: 'Dave Snowden' },
    { id: 'ooda', name: 'OODA Loop', author: 'John Boyd' },
    { id: 'weick', name: 'Weick\'s Sensemaking', author: 'Karl Weick' },
    { id: 'kolb', name: 'Learning Cycle', author: 'David Kolb' },
  ];

  return (
    <div style={{ color: '#e2e8f0' }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {frameworks.map(f => (
          <button
            key={f.id}
            onClick={() => setActiveFramework(f.id as Framework)}
            style={{
              padding: '10px 16px',
              borderRadius: 8,
              border: activeFramework === f.id ? '2px solid #4ade80' : '1px solid rgba(255,255,255,0.2)',
              background: activeFramework === f.id ? 'rgba(74, 222, 128, 0.15)' : 'rgba(255,255,255,0.05)',
              color: activeFramework === f.id ? '#4ade80' : '#cbd5e1',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: activeFramework === f.id ? 600 : 400,
            }}
          >
            <div>{f.name}</div>
            <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>{f.author}</div>
          </button>
        ))}
      </div>

      {activeFramework === 'cynefin' && <CynefinFramework />}
      {activeFramework === 'ooda' && <OODAFramework />}
      {activeFramework === 'weick' && <WeickFramework />}
      {activeFramework === 'kolb' && <KolbFramework />}
    </div>
  );
}

function CynefinFramework() {
  return (
    <SectionCard title="Cynefin Framework">
      <p style={{ marginBottom: 16, lineHeight: 1.6 }}>
        A decision-making framework that helps you categorize situations based on their complexity
        and choose appropriate responses.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12, marginBottom: 20 }}>
        <DomainCard
          title="Clear (Obvious)"
          color="#4ade80"
          pattern="Sense → Categorize → Respond"
          description="Best practices apply. The relationship between cause and effect is obvious to everyone."
          example="Following a recipe, standard procedures"
        />
        <DomainCard
          title="Complicated"
          color="#3b82f6"
          pattern="Sense → Analyze → Respond"
          description="Requires expertise. Multiple right answers exist. Analysis reveals cause and effect."
          example="Diagnosing car problems, architectural design"
        />
        <DomainCard
          title="Complex"
          color="#f59e0b"
          pattern="Probe → Sense → Respond"
          description="Emergent patterns. Cause and effect only visible in retrospect. Requires experimentation."
          example="Organizational culture, market dynamics"
        />
        <DomainCard
          title="Chaotic"
          color="#ef4444"
          pattern="Act → Sense → Respond"
          description="No clear cause-effect. Requires immediate action to establish order, then assess."
          example="Crisis management, emergencies"
        />
      </div>

      <div style={{
        background: 'rgba(139, 92, 246, 0.1)',
        border: '1px solid rgba(139, 92, 246, 0.3)',
        borderRadius: 8,
        padding: 14
      }}>
        <strong style={{ color: '#8b5cf6' }}>Key Insight:</strong>
        <p style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
          Most mistakes happen when we treat complex situations as merely complicated
          (seeking expert analysis instead of running safe-to-fail experiments) or when we apply
          best practices to situations that require expertise.
        </p>
      </div>
    </SectionCard>
  );
}

function OODAFramework() {
  return (
    <SectionCard title="OODA Loop (Observe-Orient-Decide-Act)">
      <p style={{ marginBottom: 16, lineHeight: 1.6 }}>
        A decision cycle developed for combat operations, now used in business and personal development.
        The goal is to cycle faster than your competition or environment.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
        <PhaseCard
          number="1"
          title="Observe"
          color="#4ade80"
          description="Gather data from the environment. What's actually happening right now?"
          questions={['What am I sensing?', 'What data is available?', 'What might I be missing?']}
        />
        <PhaseCard
          number="2"
          title="Orient"
          color="#3b82f6"
          description="Synthesize data into information. This is where your mental models, biases, and experience shape interpretation."
          questions={['What does this mean?', 'What patterns do I recognize?', 'What assumptions am I making?']}
        />
        <PhaseCard
          number="3"
          title="Decide"
          color="#f59e0b"
          description="Choose a course of action based on your orientation."
          questions={['What are my options?', 'What action makes most sense?', 'What are the risks?']}
        />
        <PhaseCard
          number="4"
          title="Act"
          color="#ef4444"
          description="Implement your decision. This creates new data to observe."
          questions={['What am I doing?', 'How is it working?', 'What feedback am I getting?']}
        />
      </div>

      <div style={{
        background: 'rgba(139, 92, 246, 0.1)',
        border: '1px solid rgba(139, 92, 246, 0.3)',
        borderRadius: 8,
        padding: 14
      }}>
        <strong style={{ color: '#8b5cf6' }}>Key Insight:</strong>
        <p style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
          The "Orient" phase is the most critical. Your mental models, biases, and assumptions
          determine how you interpret data. Faster, more accurate orientation leads to better decisions.
          Most people rush to "Decide" without proper orientation.
        </p>
      </div>
    </SectionCard>
  );
}

function WeickFramework() {
  return (
    <SectionCard title="Weick's Sensemaking Process">
      <p style={{ marginBottom: 16, lineHeight: 1.6 }}>
        Karl Weick's theory focuses on how people create meaning in organizations and ambiguous situations.
        Sensemaking is ongoing, social, and retrospective.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12, marginBottom: 20 }}>
        <PropertyCard
          title="Retrospective"
          icon="⏪"
          description="We can only make sense of things after they've happened. Understanding is always looking backward."
        />
        <PropertyCard
          title="Social"
          icon="👥"
          description="Sensemaking happens through conversation and shared narratives, not in isolation."
        />
        <PropertyCard
          title="Ongoing"
          icon="🔄"
          description="It never stops. We're always updating our understanding as new information arrives."
        />
        <PropertyCard
          title="Identity-Based"
          icon="🎭"
          description="Who we think we are shapes how we interpret events. Identity drives interpretation."
        />
        <PropertyCard
          title="Focused on Cues"
          icon="🔍"
          description="We extract a few cues from the environment and build stories around them."
        />
        <PropertyCard
          title="Plausible > Accurate"
          icon="✓"
          description="We seek plausible stories that enable action, not necessarily perfect accuracy."
        />
      </div>

      <div style={{
        background: 'rgba(139, 92, 246, 0.1)',
        border: '1px solid rgba(139, 92, 246, 0.3)',
        borderRadius: 8,
        padding: 14
      }}>
        <strong style={{ color: '#8b5cf6' }}>Key Insight:</strong>
        <p style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
          People need plausibility more than accuracy to move forward. A "good enough" story
          that enables coordinated action beats a perfect analysis that arrives too late.
        </p>
      </div>
    </SectionCard>
  );
}

function KolbFramework() {
  return (
    <SectionCard title="Kolb's Experiential Learning Cycle">
      <p style={{ marginBottom: 16, lineHeight: 1.6 }}>
        A model for how we learn from experience. Effective sensemaking requires moving through all
        four stages cyclically.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 20 }}>
        <LearningStageCard
          stage="Concrete Experience"
          icon="🎯"
          color="#4ade80"
          description="Having the experience. Doing something."
          example="Running an experiment, trying a new approach"
        />
        <LearningStageCard
          stage="Reflective Observation"
          icon="🤔"
          color="#3b82f6"
          description="Reviewing and reflecting on the experience."
          example="Journaling, debriefing, asking 'what happened?'"
        />
        <LearningStageCard
          stage="Abstract Conceptualization"
          icon="💭"
          color="#f59e0b"
          description="Making sense, forming theories and concepts."
          example="Identifying patterns, creating frameworks"
        />
        <LearningStageCard
          stage="Active Experimentation"
          icon="🔬"
          color="#ef4444"
          description="Testing implications in new situations."
          example="Applying insights, running new experiments"
        />
      </div>

      <div style={{
        background: 'rgba(139, 92, 246, 0.1)',
        border: '1px solid rgba(139, 92, 246, 0.3)',
        borderRadius: 8,
        padding: 14
      }}>
        <strong style={{ color: '#8b5cf6' }}>Key Insight:</strong>
        <p style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
          Many people get stuck at one stage. Some only "do" without reflecting. Others reflect
          endlessly without testing. Effective learners consciously move through all four stages.
        </p>
      </div>
    </SectionCard>
  );
}

function PracticeSection({
  practiceState,
  setPracticeState,
  resetPractice
}: {
  practiceState: PracticeState;
  setPracticeState: (state: PracticeState) => void;
  resetPractice: () => void;
}) {
  const scenarios = {
    cynefin: {
      title: 'Categorize This Situation',
      prompt: 'Your team is launching a new product in a market you\'ve never entered before. Customer behavior is unpredictable, and early tests show contradictory signals. Which Cynefin domain is this?',
      hint: 'Think about cause-effect relationships and predictability',
    },
    ooda: {
      title: 'OODA Loop Application',
      prompt: 'You notice your productivity has dropped this week. Walk through one OODA cycle to address this. What would you do at each phase?',
      hint: 'Observe the data, orient around causes, decide on action, act',
    },
    weick: {
      title: 'Retrospective Sensemaking',
      prompt: 'Think of a recent surprise or unexpected event. How did you make sense of it after the fact? What cues did you focus on? What story did you tell yourself?',
      hint: 'Consider identity, social factors, and plausibility',
    },
    kolb: {
      title: 'Complete the Learning Cycle',
      prompt: 'You tried a new approach to a difficult conversation and it didn\'t go well. Complete the learning cycle: What happened? What patterns did you notice? What might work better? How will you test it?',
      hint: 'Move through all four stages systematically',
    },
  };

  const currentScenario = scenarios[practiceState.framework];

  return (
    <div style={{ color: '#e2e8f0' }}>
      <SectionCard title="Practice Sandbox">
        <p style={{ marginBottom: 16, lineHeight: 1.6 }}>
          Apply sensemaking frameworks to practice scenarios. This is a self-guided exercise
          to help you internalize the concepts.
        </p>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 13, marginBottom: 8, opacity: 0.8 }}>
            Choose Framework:
          </label>
          <select
            value={practiceState.framework}
            onChange={(e) => setPracticeState({ ...practiceState, framework: e.target.value as Framework, userResponse: '' })}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.05)',
              color: '#e2e8f0',
              fontSize: 14
            }}
          >
            <option value="cynefin">Cynefin Framework</option>
            <option value="ooda">OODA Loop</option>
            <option value="weick">Weick's Sensemaking</option>
            <option value="kolb">Kolb's Learning Cycle</option>
          </select>
        </div>

        <div style={{
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: 8,
          padding: 16,
          marginBottom: 16
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: '#3b82f6' }}>
            {currentScenario.title}
          </h3>
          <p style={{ marginBottom: 12, lineHeight: 1.6 }}>{currentScenario.prompt}</p>
          <div style={{ fontSize: 12, opacity: 0.7, fontStyle: 'italic' }}>
            💡 Hint: {currentScenario.hint}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 13, marginBottom: 8, opacity: 0.8 }}>
            Your Response:
          </label>
          <textarea
            value={practiceState.userResponse}
            onChange={(e) => setPracticeState({ ...practiceState, userResponse: e.target.value })}
            placeholder="Type your thinking here... there are no wrong answers, this is practice"
            rows={8}
            style={{
              width: '100%',
              padding: 12,
              borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.05)',
              color: '#e2e8f0',
              fontSize: 14,
              resize: 'vertical',
              fontFamily: 'inherit',
              lineHeight: 1.6
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => setPracticeState({ ...practiceState, completed: true })}
            disabled={!practiceState.userResponse.trim()}
            style={{
              padding: '10px 20px',
              borderRadius: 6,
              border: 'none',
              background: practiceState.userResponse.trim() ? '#4ade80' : 'rgba(255,255,255,0.1)',
              color: practiceState.userResponse.trim() ? '#000' : 'rgba(255,255,255,0.3)',
              cursor: practiceState.userResponse.trim() ? 'pointer' : 'not-allowed',
              fontSize: 14,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <Lightbulb size={16} />
            Mark Complete
          </button>
          <button
            onClick={resetPractice}
            style={{
              padding: '10px 20px',
              borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.05)',
              color: '#cbd5e1',
              cursor: 'pointer',
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <RefreshCw size={16} />
            Reset
  // Load cached AI insight on mount
  useEffect(() => {
    const cached = safeJsonParse<SensemakingLabInsight>(localStorage.getItem(INSIGHTS_KEY));
    if (cached && cached.focalQuestion === draft.focalQuestion) {
      const age = Date.now() - cached.cachedAt;
      if (age < INSIGHT_CACHE_DURATION) {
        setAiInsight(cached);
      }
    }
  }, [draft.focalQuestion]);

  // Keep focalQuestion defaulting to rawQuestion until user edits focalQuestion manually.
  useEffect(() => {
    if (!hasEditedFocal) {
      setDraft((d) => ({ ...d, focalQuestion: d.rawQuestion, updatedAt: Date.now() }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.rawQuestion]);

  const update = (patch: Partial<SensemakingLabDraft>) => {
    setDraft((d) => ({ ...d, ...patch, updatedAt: Date.now() }));
  };

  const resetDraft = () => {
    setHasEditedFocal(false);
    setAiInsight(null);
    setInsightError(null);
    setDraft(emptyDraft());
  };

  const isValidSession = () => {
    return draft.focalQuestion.trim().length > 0 || draft.rawQuestion.trim().length > 0;
  };

  const saveSession = () => {
    if (!isValidSession()) {
      alert('Please enter at least a question before saving.');
      return;
    }
    
    const next: SensemakingLabSession = {
      id: nowId(),
      createdAt: Date.now(),
      draft,
    };
    const updated = [next, ...sessions];
    setSessions(updated);
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
    
    // Reset draft after saving
    resetDraft();
  };

  const deleteSession = (id: string) => {
    if (!confirm('Delete this session?')) return;
    const updated = sessions.filter((s) => s.id !== id);
    setSessions(updated);
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
  };

  const loadSession = (session: SensemakingLabSession) => {
    setDraft({ ...session.draft, updatedAt: Date.now() });
    setHasEditedFocal(true);
    setExpandedSessionId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getAiInsight = async () => {
    if (!draft.focalQuestion.trim()) {
      setInsightError('Please enter a focal question first.');
      return;
    }

    setIsLoadingInsight(true);
    setInsightError(null);

    try {
      // Build minimal context for Intelligence Hub
      const context: IntelligenceContext = {
        currentPracticeStack: [],
        practiceNotes: {},
        completionHistory: [],
        wizardSessions: [],
        integratedInsights: [],
        pendingPatterns: [],
        primaryChallenges: [draft.focalQuestion],
      };

      const guidance = await getIntelligentGuidance(context);
      
      const insight: SensemakingLabInsight = {
        focalQuestion: draft.focalQuestion,
        guidance: guidance.synthesis || guidance.primaryFocus || 'No specific guidance available.',
        confidence: 0.5, // Default medium confidence for question-only context
        cachedAt: Date.now(),
      };

      setAiInsight(insight);
      localStorage.setItem(INSIGHTS_KEY, JSON.stringify(insight));
    } catch (error) {
      setInsightError(error instanceof Error ? error.message : 'Failed to get AI insight');
    } finally {
      setIsLoadingInsight(false);
    }
  };

  const launchEightZones = () => {
    if (props.onLaunchEightZonesWizard) {
      props.onLaunchEightZonesWizard({ prefill: undefined });
      return;
    }
    window.dispatchEvent(
      new CustomEvent('aura:launch-eight-zones-wizard', {
        detail: { prefill: undefined },
      })
    );
  };

  const launchIFS = () => {
    if (props.onLaunchIFSWizard) {
      props.onLaunchIFSWizard();
      return;
    }
    window.dispatchEvent(new CustomEvent('aura:launch-ifs-wizard'));
  };

  const launchThreeTwoOne = () => {
    if (props.onLaunchThreeTwoOneWizard) {
      props.onLaunchThreeTwoOneWizard();
      return;
    }
    window.dispatchEvent(new CustomEvent('aura:launch-321-wizard'));
  };

  const launchPerspectiveShifter = () => {
    if (props.onLaunchPerspectiveShifterWizard) {
      props.onLaunchPerspectiveShifterWizard();
      return;
    }
    window.dispatchEvent(new CustomEvent('aura:launch-perspective-shifter-wizard'));
  };

  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sessions;
    const query = searchQuery.toLowerCase();
    return sessions.filter(
      (s) =>
        s.draft.focalQuestion.toLowerCase().includes(query) ||
        s.draft.rawQuestion.toLowerCase().includes(query) ||
        s.draft.whatChanged.toLowerCase().includes(query)
    );
  }, [sessions, searchQuery]);

  const charCount = (text: string, max: number) => {
    const len = text.length;
    const color = len > max * 0.9 ? '#f59e0b' : len > max * 0.7 ? '#3b82f6' : '#64748b';
    return (
      <span style={{ fontSize: 11, color, marginLeft: 8 }}>
        {len} / {max}
      </span>
    );
  };

  return (
    <div style={{ 
      padding: spacing.lg, 
      display: 'flex', 
      flexDirection: 'column', 
      gap: spacing.lg,
      maxWidth: 1200,
      margin: '0 auto'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.md }}>
        <div>
          <div style={{ fontSize: 24, fontWeight: 700, color: colors.neutral[100] }}>
            Sensemaking Lab
          </div>
          <div style={{ fontSize: 14, color: colors.neutral[400], marginTop: 4 }}>
            Transform confusion into clarity through structured inquiry
          </div>
        </div>
        <div style={{ display: 'flex', gap: spacing.sm }}>
          <button 
            onClick={saveSession} 
            type="button"
            disabled={!isValidSession()}
            style={{
              padding: `${spacing.sm} ${spacing.md}`,
              backgroundColor: colors.modules.mind.primary,
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontWeight: 600,
              cursor: isValidSession() ? 'pointer' : 'not-allowed',
              opacity: isValidSession() ? 1 : 0.5,
            }}
          >
            Save session
          </button>
          <button 
            onClick={resetDraft} 
            type="button"
            style={{
              padding: `${spacing.sm} ${spacing.md}`,
              backgroundColor: colors.neutral[700],
              color: colors.neutral[100],
              border: 'none',
              borderRadius: 8,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reset draft
          </button>
        </div>

        {practiceState.completed && (
          <div style={{
            marginTop: 16,
            background: 'rgba(74, 222, 128, 0.1)',
            border: '1px solid rgba(74, 222, 128, 0.3)',
            borderRadius: 8,
            padding: 16
          }}>
            <strong style={{ color: '#4ade80' }}>✓ Practice Complete</strong>
            <p style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
              Saved to localStorage. The key to mastery is repeated practice. Try another framework
              or apply these concepts to your current challenges.
            </p>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function PatternsSection() {
  return (
    <div style={{ color: '#e2e8f0' }}>
      <SectionCard title="Common Sensemaking Patterns">
        <p style={{ marginBottom: 16, lineHeight: 1.6 }}>
          Recurring patterns that help or hinder sensemaking in complex situations.
        </p>

        <PatternCard
          type="helpful"
          title="Start with Questions, Not Answers"
          description="Good sensemaking begins with good questions. Frame the problem space before seeking solutions."
          example="Instead of 'How do I fix this?' try 'What's actually happening here?'"
      {/* Educational Introduction */}
      <section style={{ 
        border: `1px solid ${colors.modules.mind.border}`, 
        borderRadius: 12, 
        padding: spacing.lg,
        backgroundColor: colors.modules.mind.bg,
      }}>
        <div style={{ fontWeight: 700, marginBottom: spacing.md, fontSize: 18, color: colors.neutral[100], display: 'flex', alignItems: 'center', gap: spacing.sm }}>
          <Brain size={20} style={{ color: colors.modules.mind.text }} />
          What is Sensemaking?
        </div>
        <div style={{ fontSize: 14, color: colors.neutral[300], lineHeight: 1.7, marginBottom: spacing.md }}>
          <strong style={{ color: colors.modules.mind.text }}>Sensemaking</strong> is the deliberate process of turning ambiguity into actionable understanding. Unlike passive thinking, sensemaking is <em>active inquiry</em>—it transforms messy, confusing situations into clear questions and testable insights.
        </div>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: spacing.md,
          marginTop: spacing.md,
        }}>
          <div style={{ 
            padding: spacing.md, 
            backgroundColor: colors.neutral[900],
            borderRadius: 8,
            border: `1px solid ${colors.neutral[700]}`,
          }}>
            <div style={{ fontWeight: 600, color: colors.neutral[100], marginBottom: 6, fontSize: 13 }}>
              When to Use It
            </div>
            <ul style={{ fontSize: 13, color: colors.neutral[400], margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
              <li>Facing a complex decision</li>
              <li>Feeling stuck or confused</li>
              <li>Multiple perspectives conflict</li>
              <li>Need to clarify what matters</li>
            </ul>
          </div>
          <div style={{ 
            padding: spacing.md, 
            backgroundColor: colors.neutral[900],
            borderRadius: 8,
            border: `1px solid ${colors.neutral[700]}`,
          }}>
            <div style={{ fontWeight: 600, color: colors.neutral[100], marginBottom: 6, fontSize: 13 }}>
              The Process
            </div>
            <ol style={{ fontSize: 13, color: colors.neutral[400], margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
              <li>Express the messy question</li>
              <li>Refine to a focal inquiry</li>
              <li>Explore through multiple lenses</li>
              <li>Integrate insights into action</li>
            </ol>
          </div>
          <div style={{ 
            padding: spacing.md, 
            backgroundColor: colors.neutral[900],
            borderRadius: 8,
            border: `1px solid ${colors.neutral[700]}`,
          }}>
            <div style={{ fontWeight: 600, color: colors.neutral[100], marginBottom: 6, fontSize: 13 }}>
              Example Questions
            </div>
            <ul style={{ fontSize: 13, color: colors.neutral[400], margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
              <li>"Why do I feel resistance?"</li>
              <li>"What's really at stake here?"</li>
              <li>"Which perspective am I missing?"</li>
              <li>"What would disprove this?"</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Question Refinery */}
      <section style={{ 
        border: `1px solid ${colors.neutral[700]}`, 
        borderRadius: 12, 
        padding: spacing.lg,
        backgroundColor: colors.neutral[900],
      }}>
        <div style={{ fontWeight: 700, marginBottom: spacing.sm, fontSize: 18, color: colors.neutral[100] }}>
          Step 1: Question Refinery
        </div>
        <div style={{ 
          fontSize: 13, 
          color: colors.neutral[500], 
          marginBottom: spacing.md,
          padding: spacing.sm,
          backgroundColor: colors.neutral[800],
          borderRadius: 6,
          borderLeft: `3px solid ${colors.modules.mind.border}`,
        }}>
          <strong>💡 Tip:</strong> Start messy. Your first attempt doesn't need to be perfect—that's what refinement is for. Good questions emerge through iteration.
        </div>

        <label style={{ 
          display: 'block', 
          fontSize: 13, 
          color: colors.neutral[400], 
          marginBottom: spacing.sm,
          fontWeight: 500,
        }}>
          Raw question <span style={{ color: colors.neutral[600] }}>(the messy version)</span>
        </label>
        <textarea
          value={draft.rawQuestion}
          onChange={(e) => update({ rawQuestion: e.target.value })}
          placeholder="Example: 'I feel stuck in my career but don't know if I should stay or leave...'"
          maxLength={500}
          rows={4}
          style={{ 
            width: '100%', 
            resize: 'vertical',
            padding: spacing.md,
            backgroundColor: colors.neutral[800],
            border: `1px solid ${colors.neutral[600]}`,
            borderRadius: 8,
            color: colors.neutral[100],
            fontFamily: 'inherit',
          }}
        />
        {charCount(draft.rawQuestion, 500)}

        <PatternCard
          type="helpful"
          title="Multiple Perspectives"
          description="Seek diverse viewpoints. The same data looks different from different vantage points."
          example="Talk to people with different roles, backgrounds, or stakes in the outcome."
        />

        <PatternCard
          type="harmful"
          title="Premature Convergence"
          description="Settling on an explanation too quickly, before exploring alternatives."
          example="'It must be X' without considering Y and Z possibilities."
        <div style={{ height: spacing.lg }} />

        <label style={{ 
          display: 'block', 
          fontSize: 13, 
          color: colors.neutral[400], 
          marginBottom: spacing.sm,
          fontWeight: 500,
        }}>
          Focal question <span style={{ color: colors.neutral[600] }}>(what you actually want to answer)</span>
        </label>
        <input
          value={draft.focalQuestion}
          onChange={(e) => {
            setHasEditedFocal(true);
            update({ focalQuestion: e.target.value });
          }}
          placeholder="Example: 'What criteria would help me decide between staying and leaving?'"
          maxLength={200}
          style={{ 
            width: '100%',
            padding: spacing.md,
            backgroundColor: colors.neutral[800],
            border: `1px solid ${colors.neutral[600]}`,
            borderRadius: 8,
            color: colors.neutral[100],
            fontFamily: 'inherit',
          }}
        />
        {charCount(draft.focalQuestion, 200)}
        <div style={{ 
          marginTop: spacing.sm, 
          fontSize: 12, 
          color: colors.neutral[500],
          padding: spacing.sm,
          backgroundColor: colors.neutral[800],
          borderRadius: 6,
          borderLeft: `3px solid ${colors.modules.mind.border}`,
        }}>
          <strong>💡 Refinement Tip:</strong> A good focal question is specific, answerable, and opens inquiry rather than demanding a yes/no. Try asking "What...?" or "How...?" instead of "Should I...?"
        </div>

        {/* AI Insight Button */}
        {draft.focalQuestion.trim() && (
          <div style={{ marginTop: spacing.lg }}>
            <button
              onClick={getAiInsight}
              disabled={isLoadingInsight}
              type="button"
              style={{
                padding: `${spacing.md} ${spacing.lg}`,
                backgroundColor: colors.modules.mind.bg,
                border: `1px solid ${colors.modules.mind.border}`,
                color: colors.modules.mind.text,
                borderRadius: 8,
                fontWeight: 600,
                cursor: isLoadingInsight ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: spacing.sm,
              }}
            >
              {isLoadingInsight ? (
                <>
                  <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain size={16} />
                  Get AI Insights
                </>
              )}
            </button>
            {insightError && (
              <div style={{ 
                marginTop: spacing.sm, 
                padding: spacing.md,
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: 8,
                color: '#fca5a5',
                fontSize: 13,
              }}>
                {insightError}
              </div>
            )}
            {aiInsight && aiInsight.focalQuestion === draft.focalQuestion && (
              <div style={{
                marginTop: spacing.md,
                padding: spacing.lg,
                backgroundColor: colors.modules.mind.bg,
                border: `1px solid ${colors.modules.mind.border}`,
                borderRadius: 8,
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: spacing.sm,
                  marginBottom: spacing.md,
                }}>
                  <Lightbulb size={18} style={{ color: colors.modules.mind.text }} />
                  <span style={{ fontWeight: 600, color: colors.neutral[100] }}>
                    AI Insight
                  </span>
                  <span style={{ 
                    fontSize: 11,
                    padding: '2px 8px',
                    backgroundColor: aiInsight.confidence > 0.7 
                      ? 'rgba(16, 185, 129, 0.2)' 
                      : 'rgba(245, 158, 11, 0.2)',
                    color: aiInsight.confidence > 0.7 ? '#6ee7b7' : '#fbbf24',
                    borderRadius: 4,
                  }}>
                    {Math.round(aiInsight.confidence * 100)}% confidence
                  </span>
                </div>
                <div style={{ color: colors.neutral[300], lineHeight: 1.6 }}>
                  {aiInsight.guidance}
                </div>
                <div style={{ 
                  marginTop: spacing.sm, 
                  fontSize: 11, 
                  color: colors.neutral[500],
                }}>
                  Cached {Math.round((Date.now() - aiInsight.cachedAt) / 1000 / 60)} minutes ago
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Integration Note */}
      <section style={{ 
        border: `1px solid ${colors.neutral[700]}`, 
        borderRadius: 12, 
        padding: spacing.lg,
        backgroundColor: colors.neutral[900],
      }}>
        <div style={{ fontWeight: 700, marginBottom: spacing.sm, fontSize: 18, color: colors.neutral[100] }}>
          Step 2: Integration Note
        </div>
        <div style={{ 
          fontSize: 13, 
          color: colors.neutral[500], 
          marginBottom: spacing.md,
          padding: spacing.sm,
          backgroundColor: colors.neutral[800],
          borderRadius: 6,
          borderLeft: `3px solid ${colors.modules.mind.border}`,
        }}>
          <strong>📝 Purpose:</strong> Sensemaking isn't complete until it changes how you act. These fields help you integrate insights into your life by tracking shifts, next steps, and reality checks.
        </div>

        <label style={{ display: 'block', fontSize: 13, color: colors.neutral[400], marginBottom: spacing.sm, fontWeight: 500 }}>
          What changed? <span style={{ color: colors.neutral[600] }}>(new perspectives, shifts in understanding)</span>
        </label>
        <textarea
          value={draft.whatChanged}
          onChange={(e) => update({ whatChanged: e.target.value })}
          placeholder="Example: 'I realized I'm not stuck in my career—I'm stuck in a binary. There are more options than just stay/leave.'"
          maxLength={500}
          rows={3}
          style={{ 
            width: '100%', 
            resize: 'vertical',
            padding: spacing.md,
            backgroundColor: colors.neutral[800],
            border: `1px solid ${colors.neutral[600]}`,
            borderRadius: 8,
            color: colors.neutral[100],
            fontFamily: 'inherit',
          }}
        />
        {charCount(draft.whatChanged, 500)}

        <PatternCard
          type="helpful"
          title="Safe-to-Fail Experiments"
          description="In complex domains, run small experiments to probe the system rather than analyze it to death."
          example="Try three different approaches at small scale, learn fast, scale what works."
        />

        <PatternCard
          type="harmful"
          title="Confirmation Bias"
          description="Seeking evidence that confirms existing beliefs while ignoring contradictory data."
          example="Only noticing examples that support your initial hypothesis."
        <div style={{ height: spacing.md }} />

        <label style={{ display: 'block', fontSize: 13, color: colors.neutral[400], marginBottom: spacing.sm, fontWeight: 500 }}>
          Next action <span style={{ color: colors.neutral[600] }}>(concrete step you can take)</span>
        </label>
        <textarea
          value={draft.nextAction}
          onChange={(e) => update({ nextAction: e.target.value })}
          placeholder="Example: 'Interview 3 people who changed careers in their 40s to understand what worked for them.'"
          maxLength={300}
          rows={2}
          style={{ 
            width: '100%', 
            resize: 'vertical',
            padding: spacing.md,
            backgroundColor: colors.neutral[800],
            border: `1px solid ${colors.neutral[600]}`,
            borderRadius: 8,
            color: colors.neutral[100],
            fontFamily: 'inherit',
          }}
        />
        {charCount(draft.nextAction, 300)}

        <PatternCard
          type="helpful"
          title="Falsification Thinking"
          description="Actively look for evidence that would prove your theory wrong."
          example="'What would have to be true for my current thinking to be completely wrong?'"
        />

        <PatternCard
          type="helpful"
          title="Articulate Assumptions"
          description="Make your hidden assumptions explicit so they can be examined."
          example="'I'm assuming that... but what if that's not true?'"
        />

        <PatternCard
          type="harmful"
          title="Analysis Paralysis"
          description="Getting stuck in endless analysis without acting, especially in complex domains where action generates new data."
          example="Waiting for perfect information that will never arrive."
        />
      </SectionCard>
    </div>
  );
}

function WizardsSection({ onLaunchEightZonesWizard }: { onLaunchEightZonesWizard?: (opts?: { prefill?: unknown }) => void }) {
  const wizardLinks = [
    {
      name: 'Eight Zones',
      description: 'Apply multiple lenses to a question. Uses Cynefin-adjacent thinking by exploring different domains (individual, collective, interior, exterior).',
      frameworks: ['Cynefin', 'Systems Thinking'],
      action: () => {
        if (onLaunchEightZonesWizard) {
          onLaunchEightZonesWizard();
        } else {
          window.dispatchEvent(new CustomEvent('aura:launch-eight-zones-wizard'));
        }
      }
    },
    {
      name: 'Bias Detective',
      description: 'Examine decisions for cognitive biases. Applies OODA loop thinking to decision-making.',
      frameworks: ['OODA', 'Critical Thinking'],
      action: null
    },
    {
      name: 'Polarity Mapper',
      description: 'Map tensions between opposing values. Uses systems thinking to understand paradoxes.',
      frameworks: ['Systems Thinking', 'Polarity Management'],
      action: null
    },
    {
      name: 'Shadow Journaling',
      description: 'Explore hidden assumptions and blind spots. Applies Weick\'s identity-based sensemaking.',
      frameworks: ['Weick', 'Self-Awareness'],
      action: null
    },
  ];

  return (
    <div style={{ color: '#e2e8f0' }}>
      <SectionCard title="Apply Frameworks with Wizards">
        <p style={{ marginBottom: 16, lineHeight: 1.6 }}>
          Once you understand the frameworks, use wizards to apply them to real situations.
          Wizards provide LLM-powered guidance and save your work.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {wizardLinks.map(wizard => (
            <div
              key={wizard.name}
              style={{
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 10,
                padding: 16,
                background: 'rgba(255,255,255,0.03)',
                transition: 'all 0.2s',
                cursor: wizard.action ? 'pointer' : 'default',
                opacity: wizard.action ? 1 : 0.6
              }}
              onClick={wizard.action || undefined}
              onMouseEnter={(e) => {
                if (wizard.action) {
                  e.currentTarget.style.background = 'rgba(74, 222, 128, 0.1)';
                  e.currentTarget.style.borderColor = '#4ade80';
                }
              }}
              onMouseLeave={(e) => {
                if (wizard.action) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                }
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: '#fff' }}>{wizard.name}</h3>
                {wizard.action && <ChevronRight size={20} color="#4ade80" />}
                {!wizard.action && <span style={{ fontSize: 12, opacity: 0.5 }}>(Coming Soon)</span>}
        <div style={{ height: spacing.md }} />

        <label style={{ display: 'block', fontSize: 13, color: colors.neutral[400], marginBottom: spacing.sm, fontWeight: 500 }}>
          Falsifier <span style={{ color: colors.neutral[600] }}>(what would prove this wrong?)</span>
        </label>
        <div style={{ 
          fontSize: 12, 
          color: colors.neutral[500], 
          marginBottom: spacing.sm,
          padding: spacing.sm,
          backgroundColor: colors.neutral[800],
          borderRadius: 6,
          borderLeft: `3px solid ${colors.modules.mind.border}`,
        }}>
          <strong>🔬 Science Tip:</strong> Karl Popper taught us that the best way to test an idea is to ask: "What evidence would prove me wrong?" This prevents confirmation bias and keeps you honest.
        </div>
        <textarea
          value={draft.falsifier}
          onChange={(e) => update({ falsifier: e.target.value })}
          placeholder="Example: 'If I talk to 5 career changers and they all say they regret it, that would challenge my assumption that change is good.'"
          maxLength={300}
          rows={2}
          style={{ 
            width: '100%', 
            resize: 'vertical',
            padding: spacing.md,
            backgroundColor: colors.neutral[800],
            border: `1px solid ${colors.neutral[600]}`,
            borderRadius: 8,
            color: colors.neutral[100],
            fontFamily: 'inherit',
          }}
        />
        {charCount(draft.falsifier, 300)}
      </section>

      {/* Lens Picker */}
      <section style={{ 
        border: `1px solid ${colors.neutral[700]}`, 
        borderRadius: 12, 
        padding: spacing.lg,
        backgroundColor: colors.neutral[900],
      }}>
        <div style={{ fontWeight: 700, marginBottom: spacing.sm, fontSize: 18, color: colors.neutral[100] }}>
          Step 3: Lens Picker
        </div>
        <div style={{ 
          fontSize: 13, 
          color: colors.neutral[500], 
          marginBottom: spacing.md,
          padding: spacing.sm,
          backgroundColor: colors.neutral[800],
          borderRadius: 6,
          borderLeft: `3px solid ${colors.modules.mind.border}`,
        }}>
          <strong>🔍 Why Multiple Lenses?</strong> Complex questions require multiple perspectives. Each lens below reveals different aspects of your situation. Use 2-3 lenses to get a more complete picture—like viewing a sculpture from different angles.
        </div>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: spacing.md,
        }}>
          {/* Eight Zones */}
          <div
            role="button"
            tabIndex={0}
            onClick={launchEightZones}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') launchEightZones();
            }}
            style={{
              border: `1px solid ${colors.neutral[600]}`,
              borderRadius: 10,
              padding: spacing.md,
              cursor: 'pointer',
              backgroundColor: colors.neutral[800],
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = colors.modules.mind.border;
              e.currentTarget.style.backgroundColor = colors.modules.mind.bg;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = colors.neutral[600];
              e.currentTarget.style.backgroundColor = colors.neutral[800];
            }}
          >
            <div style={{ fontWeight: 600, color: colors.neutral[100], marginBottom: 4 }}>
              Eight Zones (AQAL)
            </div>
            <div style={{ fontSize: 12, color: colors.neutral[400], lineHeight: 1.5 }}>
              Multi-perspective analysis across interior/exterior and individual/collective dimensions
            </div>
            <div style={{ 
              fontSize: 11, 
              color: colors.modules.mind.text, 
              marginTop: spacing.sm,
              fontStyle: 'italic',
            }}>
              Best for: Seeing blind spots, complex situations
            </div>
          </div>

          {/* IFS */}
          <div
            role="button"
            tabIndex={0}
            onClick={launchIFS}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') launchIFS();
            }}
            style={{
              border: `1px solid ${colors.neutral[600]}`,
              borderRadius: 10,
              padding: spacing.md,
              cursor: 'pointer',
              backgroundColor: colors.neutral[800],
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = colors.modules.shadow.border;
              e.currentTarget.style.backgroundColor = colors.modules.shadow.bg;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = colors.neutral[600];
              e.currentTarget.style.backgroundColor = colors.neutral[800];
            }}
          >
            <div style={{ fontWeight: 600, color: colors.neutral[100], marginBottom: 4 }}>
              Internal Family Systems
            </div>
            <div style={{ fontSize: 12, color: colors.neutral[400], lineHeight: 1.5 }}>
              Dialogue with internal parts (the voices in your head aren't enemies—they're protectors)
            </div>
            <div style={{ 
              fontSize: 11, 
              color: colors.modules.shadow.text, 
              marginTop: spacing.sm,
              fontStyle: 'italic',
            }}>
              Best for: Inner conflict, self-sabotage
            </div>
          </div>

          {/* 3-2-1 */}
          <div
            role="button"
            tabIndex={0}
            onClick={launchThreeTwoOne}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') launchThreeTwoOne();
            }}
            style={{
              border: `1px solid ${colors.neutral[600]}`,
              borderRadius: 10,
              padding: spacing.md,
              cursor: 'pointer',
              backgroundColor: colors.neutral[800],
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = colors.modules.shadow.border;
              e.currentTarget.style.backgroundColor = colors.modules.shadow.bg;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = colors.neutral[600];
              e.currentTarget.style.backgroundColor = colors.neutral[800];
            }}
          >
            <div style={{ fontWeight: 600, color: colors.neutral[100], marginBottom: 4 }}>
              3-2-1 Shadow Process
            </div>
            <div style={{ fontSize: 12, color: colors.neutral[400], lineHeight: 1.5 }}>
              Face it, talk to it, become it—integrate what you've been avoiding or projecting
            </div>
            <div style={{ 
              fontSize: 11, 
              color: colors.modules.shadow.text, 
              marginTop: spacing.sm,
              fontStyle: 'italic',
            }}>
              Best for: Strong reactions, triggers, projections
            </div>
          </div>

          {/* Perspective Shifter */}
          <div
            role="button"
            tabIndex={0}
            onClick={launchPerspectiveShifter}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') launchPerspectiveShifter();
            }}
            style={{
              border: `1px solid ${colors.neutral[600]}`,
              borderRadius: 10,
              padding: spacing.md,
              cursor: 'pointer',
              backgroundColor: colors.neutral[800],
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = colors.modules.mind.border;
              e.currentTarget.style.backgroundColor = colors.modules.mind.bg;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = colors.neutral[600];
              e.currentTarget.style.backgroundColor = colors.neutral[800];
            }}
          >
            <div style={{ fontWeight: 600, color: colors.neutral[100], marginBottom: 4 }}>
              Perspective Shifter
            </div>
            <div style={{ fontSize: 12, color: colors.neutral[400], lineHeight: 1.5 }}>
              View your situation from multiple angles (stakeholders, time horizons, value systems)
            </div>
            <div style={{ 
              fontSize: 11, 
              color: colors.modules.mind.text, 
              marginTop: spacing.sm,
              fontStyle: 'italic',
            }}>
              Best for: Decisions, conflicts, stuck thinking
            </div>
          </div>
        </div>
      </section>

      {/* Recent sessions */}
      <section style={{ 
        border: `1px solid ${colors.neutral[700]}`, 
        borderRadius: 12, 
        padding: spacing.lg,
        backgroundColor: colors.neutral[900],
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          marginBottom: spacing.md,
          flexWrap: 'wrap',
          gap: spacing.sm,
        }}>
          <div style={{ fontWeight: 700, fontSize: 18, color: colors.neutral[100] }}>
            Saved Sessions ({sessions.length})
          </div>
          {sessions.length > 0 && (
            <div style={{ position: 'relative', flex: '1 1 auto', maxWidth: 300 }}>
              <Search 
                size={16} 
                style={{ 
                  position: 'absolute', 
                  left: spacing.md, 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: colors.neutral[500],
                }} 
              />
              <input
                type="text"
                placeholder="Search sessions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: `${spacing.sm} ${spacing.sm} ${spacing.sm} 36px`,
                  backgroundColor: colors.neutral[800],
                  border: `1px solid ${colors.neutral[600]}`,
                  borderRadius: 8,
                  color: colors.neutral[100],
                  fontSize: 13,
                }}
              />
              {searchQuery && (
                <X
                  size={16}
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: spacing.md,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: colors.neutral[500],
                    cursor: 'pointer',
                  }}
                />
              )}
            </div>
          )}
        </div>

        {filteredSessions.length === 0 ? (
          <div style={{ fontSize: 13, color: colors.neutral[500], textAlign: 'center', padding: spacing.xl }}>
            {searchQuery ? 'No sessions match your search.' : 'No saved sessions yet.'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
            {filteredSessions.map((s) => (
              <div
                key={s.id}
                style={{
                  border: `1px solid ${colors.neutral[700]}`,
                  borderRadius: 10,
                  padding: spacing.md,
                  backgroundColor: colors.neutral[800],
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: spacing.md,
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: colors.neutral[500], marginBottom: 4 }}>
                      {new Date(s.createdAt).toLocaleString()}
                    </div>
                    <div 
                      style={{ 
                        fontWeight: 600, 
                        color: colors.neutral[100],
                        cursor: 'pointer',
                      }}
                      onClick={() => setExpandedSessionId(expandedSessionId === s.id ? null : s.id)}
                    >
                      {s.draft.focalQuestion || s.draft.rawQuestion || 'Untitled'}
                    </div>
                    
                    {expandedSessionId === s.id && (
                      <div style={{ 
                        marginTop: spacing.md,
                        padding: spacing.md,
                        backgroundColor: colors.neutral[900],
                        borderRadius: 8,
                        fontSize: 13,
                        color: colors.neutral[300],
                      }}>
                        {s.draft.rawQuestion && s.draft.rawQuestion !== s.draft.focalQuestion && (
                          <div style={{ marginBottom: spacing.sm }}>
                            <div style={{ color: colors.neutral[500], fontSize: 11, marginBottom: 2 }}>
                              Raw question:
                            </div>
                            <div>{s.draft.rawQuestion}</div>
                          </div>
                        )}
                        {s.draft.whatChanged && (
                          <div style={{ marginBottom: spacing.sm }}>
                            <div style={{ color: colors.neutral[500], fontSize: 11, marginBottom: 2 }}>
                              What changed:
                            </div>
                            <div>{s.draft.whatChanged}</div>
                          </div>
                        )}
                        {s.draft.nextAction && (
                          <div style={{ marginBottom: spacing.sm }}>
                            <div style={{ color: colors.neutral[500], fontSize: 11, marginBottom: 2 }}>
                              Next action:
                            </div>
                            <div>{s.draft.nextAction}</div>
                          </div>
                        )}
                        {s.draft.falsifier && (
                          <div>
                            <div style={{ color: colors.neutral[500], fontSize: 11, marginBottom: 2 }}>
                              Falsifier:
                            </div>
                            <div>{s.draft.falsifier}</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', gap: spacing.sm }}>
                    <button
                      onClick={() => loadSession(s)}
                      type="button"
                      title="Load this session into draft"
                      style={{
                        padding: spacing.sm,
                        backgroundColor: colors.modules.mind.bg,
                        border: `1px solid ${colors.modules.mind.border}`,
                        borderRadius: 6,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Upload size={16} style={{ color: colors.modules.mind.text }} />
                    </button>
                    <button
                      onClick={() => deleteSession(s.id)}
                      type="button"
                      title="Delete this session"
                      style={{
                        padding: spacing.sm,
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: 6,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Trash2 size={16} style={{ color: '#fca5a5' }} />
                    </button>
                  </div>
                </div>
              </div>
              <p style={{ fontSize: 14, marginBottom: 10, lineHeight: 1.5, opacity: 0.9 }}>
                {wizard.description}
              </p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {wizard.frameworks.map(fw => (
                  <span
                    key={fw}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 4,
                      background: 'rgba(59, 130, 246, 0.2)',
                      border: '1px solid rgba(59, 130, 246, 0.4)',
                      fontSize: 11,
                      color: '#93c5fd',
                      fontWeight: 500
                    }}
                  >
                    {fw}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

// UI Components
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 12,
      padding: 20,
      marginBottom: 20
    }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16, color: '#fff' }}>{title}</h2>
      {children}
    </div>
  );
}

function FeatureBox({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div style={{
      padding: 14,
      borderRadius: 8,
      background: 'rgba(255,255,255,0.05)',
      border: '1px solid rgba(255,255,255,0.1)'
    }}>
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 13, opacity: 0.8, lineHeight: 1.4 }}>{description}</div>
    </div>
  );
}

function DomainCard({ title, color, pattern, description, example }: {
  title: string;
  color: string;
  pattern: string;
  description: string;
  example: string;
}) {
  return (
    <div style={{
      padding: 14,
      borderRadius: 8,
      background: 'rgba(255,255,255,0.03)',
      border: `2px solid ${color}`,
    }}>
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, color }}>{title}</div>
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, opacity: 0.9, fontFamily: 'monospace' }}>
        {pattern}
      </div>
      <div style={{ fontSize: 13, marginBottom: 10, lineHeight: 1.5, opacity: 0.9 }}>{description}</div>
      <div style={{ fontSize: 12, opacity: 0.7, fontStyle: 'italic' }}>
        Ex: {example}
      </div>
    </div>
  );
}

function PhaseCard({ number, title, color, description, questions }: {
  number: string;
  title: string;
  color: string;
  description: string;
  questions: string[];
}) {
  return (
    <div style={{
      padding: 14,
      borderRadius: 8,
      background: 'rgba(255,255,255,0.03)',
      border: `2px solid ${color}`,
      display: 'flex',
      gap: 12
    }}>
      <div style={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: color,
        color: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: 16,
        flexShrink: 0
      }}>
        {number}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6, color }}>{title}</div>
        <div style={{ fontSize: 13, marginBottom: 10, lineHeight: 1.5, opacity: 0.9 }}>{description}</div>
        <div style={{ fontSize: 12, opacity: 0.7 }}>
          {questions.map((q, i) => (
            <div key={i} style={{ marginBottom: 4 }}>• {q}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PropertyCard({ title, icon, description }: { title: string; icon: string; description: string }) {
  return (
    <div style={{
      padding: 14,
      borderRadius: 8,
      background: 'rgba(255,255,255,0.05)',
      border: '1px solid rgba(255,255,255,0.1)'
    }}>
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13, opacity: 0.8, lineHeight: 1.4 }}>{description}</div>
    </div>
  );
}

function LearningStageCard({ stage, icon, color, description, example }: {
  stage: string;
  icon: string;
  color: string;
  description: string;
  example: string;
}) {
  return (
    <div style={{
      padding: 14,
      borderRadius: 8,
      background: 'rgba(255,255,255,0.03)',
      border: `2px solid ${color}`
    }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6, color }}>{stage}</div>
      <div style={{ fontSize: 13, marginBottom: 8, lineHeight: 1.4, opacity: 0.9 }}>{description}</div>
      <div style={{ fontSize: 12, opacity: 0.7, fontStyle: 'italic' }}>
        {example}
      </div>
    </div>
  );
}

function PatternCard({ type, title, description, example }: {
  type: 'helpful' | 'harmful';
  title: string;
  description: string;
  example: string;
}) {
  const color = type === 'helpful' ? '#4ade80' : '#ef4444';
  const bgColor = type === 'helpful' ? 'rgba(74, 222, 128, 0.1)' : 'rgba(239, 68, 68, 0.1)';
  const borderColor = type === 'helpful' ? 'rgba(74, 222, 128, 0.3)' : 'rgba(239, 68, 68, 0.3)';
  const icon = type === 'helpful' ? '✓' : '✗';

  return (
    <div style={{
      padding: 14,
      borderRadius: 8,
      background: bgColor,
      border: `1px solid ${borderColor}`,
      marginBottom: 12
    }}>
      <div style={{ display: 'flex', alignItems: 'start', gap: 10 }}>
        <div style={{
          width: 24,
          height: 24,
          borderRadius: '50%',
          background: color,
          color: '#000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: 14,
          flexShrink: 0
        }}>
          {icon}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6, color }}>{title}</div>
          <div style={{ fontSize: 13, marginBottom: 8, lineHeight: 1.5, opacity: 0.9 }}>{description}</div>
          <div style={{ fontSize: 12, opacity: 0.75, fontStyle: 'italic' }}>
            Example: {example}
          </div>
        </div>
      </div>
    </div>
  );
}
