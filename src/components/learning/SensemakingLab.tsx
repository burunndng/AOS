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

function safeJsonParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export default function SensemakingLab(props: {
  onLaunchEightZonesWizard?: (opts?: { prefill?: unknown }) => void;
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
        />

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
        />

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
        />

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
