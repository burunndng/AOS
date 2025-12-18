import React, { useState } from 'react';
import { Book, Search, X, ExternalLink } from 'lucide-react';
import { colors, spacing } from '../../../design-tokens';

type Framework = {
  id: string;
  name: string;
  author: string;
  color: string;
  colorBg: string;
  colorBorder: string;
  tagline: string;
  coreIdea: string;
  whenToUse: string[];
  keyConcepts: {
    term: string;
    definition: string;
  }[];
  examples: string[];
  resources?: {
    title: string;
    url: string;
  }[];
};

const frameworks: Framework[] = [
  {
    id: 'weick',
    name: "Weick's Sensemaking Theory",
    author: 'Karl Weick',
    color: colors.modules.mind.text,
    colorBg: colors.modules.mind.bg,
    colorBorder: colors.modules.mind.border,
    tagline: 'How we create meaning from ambiguity',
    coreIdea:
      'Sensemaking is the ongoing process through which people work to understand surprising, ambiguous, or confusing events. We create plausible stories that allow us to act, then test those stories against reality.',
    whenToUse: [
      'Facing unexpected disruptions or crises',
      'Navigating ambiguous situations with no clear answer',
      'Making sense of conflicting information',
      'Understanding organizational change or failure',
    ],
    keyConcepts: [
      {
        term: 'Retrospective',
        definition: 'We make sense of what has already happened, not what will happen',
      },
      {
        term: 'Plausibility over Accuracy',
        definition: 'We need a "good enough" story to act, not the perfect explanation',
      },
      {
        term: 'Enacted Environment',
        definition: 'Our actions shape the reality we then try to understand',
      },
      {
        term: 'Social Process',
        definition: 'Meaning is created through conversation and shared understanding',
      },
    ],
    examples: [
      'A team debriefing after a failed product launch to understand what went wrong',
      'Making sense of a sudden health diagnosis by talking to doctors and patients',
      'Understanding why a relationship ended through journaling and reflection',
    ],
  },
  {
    id: 'cynefin',
    name: 'Cynefin Framework',
    author: 'Dave Snowden',
    color: colors.modules.spirit.text,
    colorBg: colors.modules.spirit.bg,
    colorBorder: colors.modules.spirit.border,
    tagline: 'Matching your response to the type of problem',
    coreIdea:
      'Not all problems are the same. Cynefin distinguishes five domains (Clear, Complicated, Complex, Chaotic, Confused) to help you choose the right approach: best practices, expert analysis, experimentation, or rapid action.',
    whenToUse: [
      'Choosing a decision-making strategy',
      'Avoiding "best practice" thinking in novel situations',
      'Leading through crisis or uncertainty',
      'Matching tools to problem complexity',
    ],
    keyConcepts: [
      {
        term: 'Clear (Obvious)',
        definition: 'Known cause-effect. Use best practices. Sense → Categorize → Respond.',
      },
      {
        term: 'Complicated',
        definition: 'Knowable cause-effect. Use expert analysis. Sense → Analyze → Respond.',
      },
      {
        term: 'Complex',
        definition: 'Emergent patterns. Experiment and adapt. Probe → Sense → Respond.',
      },
      {
        term: 'Chaotic',
        definition: 'No patterns. Act fast to stabilize. Act → Sense → Respond.',
      },
    ],
    examples: [
      'Fixing a broken website (Clear) vs designing a new product (Complex)',
      'Following a recipe (Clear) vs creating a new dish (Complex)',
      'Responding to a fire alarm (Chaotic) vs planning a career change (Complicated/Complex)',
    ],
  },
  {
    id: 'argyris',
    name: 'Double-Loop Learning',
    author: 'Chris Argyris',
    color: colors.modules.shadow.text,
    colorBg: colors.modules.shadow.bg,
    colorBorder: colors.modules.shadow.border,
    tagline: 'Learning to question your assumptions',
    coreIdea:
      'Single-loop learning fixes errors without questioning underlying beliefs. Double-loop learning questions the goals, values, and mental models that led to the error. Triple-loop learning questions how we learn.',
    whenToUse: [
      'Stuck in repeating patterns despite trying solutions',
      'Fixing symptoms but not root causes',
      'Organizational culture preventing change',
      'Personal growth plateaus',
    ],
    keyConcepts: [
      {
        term: 'Single-Loop',
        definition: 'Detect and correct errors within existing rules (like a thermostat)',
      },
      {
        term: 'Double-Loop',
        definition: 'Question the rules themselves and change governing variables',
      },
      {
        term: 'Espoused Theory',
        definition: 'What we say we believe and do',
      },
      {
        term: 'Theory-in-Use',
        definition: 'What we actually believe and do (often different from espoused)',
      },
    ],
    examples: [
      'Single-loop: "I need to study harder." Double-loop: "Is memorization the right strategy?"',
      'Single-loop: "We need better marketing." Double-loop: "Is this the right product for this market?"',
      'Single-loop: "I need to communicate better." Double-loop: "Am I trying to control instead of collaborate?"',
    ],
  },
  {
    id: 'schon',
    name: 'Reflective Practice',
    author: 'Donald Schön',
    color: colors.modules.body.text,
    colorBg: colors.modules.body.bg,
    colorBorder: colors.modules.body.border,
    tagline: 'Learning from experience in real-time',
    coreIdea:
      'Professionals learn not just from theory but from reflecting on their practice. Reflection-in-action happens during the work; reflection-on-action happens after. Both turn experience into expertise.',
    whenToUse: [
      'Developing expertise in a skill or craft',
      'Learning from mistakes and successes',
      'Navigating unique situations without clear rules',
      'Teaching others how to learn from experience',
    ],
    keyConcepts: [
      {
        term: 'Reflection-in-Action',
        definition: 'Thinking on your feet while doing the work (improvisation)',
      },
      {
        term: 'Reflection-on-Action',
        definition: 'Thinking back on what you did to learn for next time',
      },
      {
        term: 'Knowing-in-Action',
        definition: 'Tacit knowledge embedded in skillful practice (hard to articulate)',
      },
      {
        term: 'Surprise as Trigger',
        definition: 'Unexpected results prompt reflection and learning',
      },
    ],
    examples: [
      'A therapist noticing mid-session that a technique isn\'t working and pivoting',
      'A chef tasting a dish and adjusting seasoning in real-time',
      'Journaling after a difficult conversation to understand what worked and what didn\'t',
    ],
  },
];

export default function FrameworkEncyclopedia() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const selected = frameworks.find((f) => f.id === selectedId);

  const filteredFrameworks = frameworks.filter((f) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      f.name.toLowerCase().includes(query) ||
      f.author.toLowerCase().includes(query) ||
      f.tagline.toLowerCase().includes(query) ||
      f.coreIdea.toLowerCase().includes(query) ||
      f.whenToUse.some((w) => w.toLowerCase().includes(query))
    );
  });

  return (
    <div
      style={{
        padding: spacing.lg,
        maxWidth: 1400,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: spacing.xl,
      }}
    >
      {/* Header */}
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: spacing.md,
            marginBottom: spacing.sm,
          }}
        >
          <Book size={32} style={{ color: colors.neutral[400] }} />
          <h1
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: colors.neutral[100],
              margin: 0,
            }}
          >
            Framework Encyclopedia
          </h1>
        </div>
        <p
          style={{
            fontSize: 14,
            color: colors.neutral[400],
            margin: 0,
            lineHeight: 1.6,
          }}
        >
          Four research-backed frameworks for turning confusion into clarity. Each offers a different lens for sensemaking.
        </p>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: 500 }}>
        <Search
          size={18}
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
          placeholder="Search frameworks, concepts, use cases..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: `${spacing.md} ${spacing.md} ${spacing.md} 48px`,
            backgroundColor: colors.neutral[800],
            border: `1px solid ${colors.neutral[600]}`,
            borderRadius: 8,
            color: colors.neutral[100],
            fontSize: 14,
            fontFamily: 'inherit',
          }}
        />
        {searchQuery && (
          <X
            size={18}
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

      {/* Framework Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: spacing.lg,
        }}
      >
        {filteredFrameworks.map((framework) => (
          <div
            key={framework.id}
            onClick={() => setSelectedId(framework.id)}
            style={{
              border: `1px solid ${framework.colorBorder}`,
              borderRadius: 12,
              padding: spacing.lg,
              backgroundColor: framework.colorBg,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = `0 8px 24px ${framework.colorBorder}`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: framework.color,
                marginBottom: spacing.xs,
              }}
            >
              {framework.name}
            </div>
            <div
              style={{
                fontSize: 12,
                color: colors.neutral[500],
                marginBottom: spacing.md,
              }}
            >
              {framework.author}
            </div>
            <p
              style={{
                fontSize: 13,
                color: colors.neutral[300],
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {framework.tagline}
            </p>
          </div>
        ))}
      </div>

      {filteredFrameworks.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: spacing.xl,
            color: colors.neutral[500],
          }}
        >
          No frameworks match "{searchQuery}"
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: spacing.lg,
          }}
          onClick={() => setSelectedId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: colors.neutral[900],
              border: `1px solid ${selected.colorBorder}`,
              borderRadius: 16,
              padding: spacing.xl,
              maxWidth: 800,
              maxHeight: '90vh',
              overflowY: 'auto',
              width: '100%',
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: spacing.lg,
              }}
            >
              <div>
                <h2
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    color: selected.color,
                    margin: 0,
                    marginBottom: spacing.xs,
                  }}
                >
                  {selected.name}
                </h2>
                <div style={{ fontSize: 14, color: colors.neutral[400] }}>
                  {selected.author}
                </div>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                type="button"
                style={{
                  padding: spacing.sm,
                  backgroundColor: colors.neutral[800],
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={20} style={{ color: colors.neutral[400] }} />
              </button>
            </div>

            {/* Core Idea */}
            <section style={{ marginBottom: spacing.xl }}>
              <h3
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: colors.neutral[400],
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: spacing.md,
                }}
              >
                Core Idea
              </h3>
              <p
                style={{
                  fontSize: 15,
                  color: colors.neutral[200],
                  lineHeight: 1.7,
                  margin: 0,
                }}
              >
                {selected.coreIdea}
              </p>
            </section>

            {/* When to Use */}
            <section style={{ marginBottom: spacing.xl }}>
              <h3
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: colors.neutral[400],
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: spacing.md,
                }}
              >
                When to Use
              </h3>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: spacing.lg,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: spacing.sm,
                }}
              >
                {selected.whenToUse.map((use, i) => (
                  <li
                    key={i}
                    style={{
                      fontSize: 14,
                      color: colors.neutral[300],
                      lineHeight: 1.6,
                    }}
                  >
                    {use}
                  </li>
                ))}
              </ul>
            </section>

            {/* Key Concepts */}
            <section style={{ marginBottom: spacing.xl }}>
              <h3
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: colors.neutral[400],
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: spacing.md,
                }}
              >
                Key Concepts
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
                {selected.keyConcepts.map((concept, i) => (
                  <div
                    key={i}
                    style={{
                      padding: spacing.md,
                      backgroundColor: selected.colorBg,
                      border: `1px solid ${selected.colorBorder}`,
                      borderRadius: 8,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: selected.color,
                        marginBottom: spacing.xs,
                      }}
                    >
                      {concept.term}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: colors.neutral[300],
                        lineHeight: 1.6,
                      }}
                    >
                      {concept.definition}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Examples */}
            <section>
              <h3
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: colors.neutral[400],
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: spacing.md,
                }}
              >
                Examples in Practice
              </h3>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: spacing.lg,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: spacing.sm,
                }}
              >
                {selected.examples.map((example, i) => (
                  <li
                    key={i}
                    style={{
                      fontSize: 14,
                      color: colors.neutral[300],
                      lineHeight: 1.6,
                    }}
                  >
                    {example}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
