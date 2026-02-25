import React, { useState, Suspense, lazy } from 'react';
import { BarChart3, Zap } from 'lucide-react';
import { colors, spacing } from '../../../theme';
import { getIconComponent } from '../../../.claude/lib/iconMap';
import AethonBloomIcon from '../../../components/visualizations/SacredGeometryIcons/AethonBloomIcon';

// Lazy load heavy components
const FrameworkEncyclopedia = lazy(() => import('./FrameworkEncyclopedia'));
const PatternLibrary = lazy(() => import('./sensemaking/PatternLibrary'));
const SensemakingLabLegacy = lazy(() => import('./SensemakingLabLegacy'));

type TabKey = 'overview' | 'patterns' | 'frameworks' | 'lab' | 'progress';

interface SensemakingLabProps {
  onLaunchEightZonesWizard?: () => void;
}

interface Tab {
  key: TabKey;
  label: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const tabs: Tab[] = [
  {
    key: 'overview',
    label: 'Overview',
    icon: React.createElement(getIconComponent('InquiryVortex') || 'div', { size: 20 }),
    color: '#3b82f6',
    description: 'Introduction to sensemaking',
  },
  {
    key: 'patterns',
    label: 'Patterns',
    icon: React.createElement(getIconComponent('PatternMandala') || 'div', { size: 20 }),
    color: '#a855f7',
    description: 'Common stuck-points',
  },
  {
    key: 'frameworks',
    label: 'Frameworks',
    icon: React.createElement(getIconComponent('StructuralLattice') || 'div', { size: 20 }),
    color: '#10b981',
    description: 'Research-backed approaches',
  },
  {
    key: 'lab',
    label: 'Practice Lab',
    icon: React.createElement(getIconComponent('TransformativeArc') || 'div', { size: 20 }),
    color: '#f59e0b',
    description: 'Work through questions',
  },
  {
    key: 'progress',
    label: 'Progress',
    icon: React.createElement(getIconComponent('EvolutionaryUnfolding') || 'div', { size: 20 }),
    color: '#ec4899',
    description: 'Track your growth',
  },
];

export default function SensemakingLab({ onLaunchEightZonesWizard }: SensemakingLabProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  return (
    <div
      style={{
        minHeight: '100dvh',
        position: 'relative',
        background: 'linear-gradient(180deg, rgba(10, 10, 15, 1) 0%, rgba(15, 15, 20, 1) 100%)',
      }}
    >
      {/* Ambient Background Effects */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div
          style={{
            position: 'absolute',
            top: '15%',
            left: '10%',
            width: 500,
            height: 500,
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)',
            filter: 'blur(80px)',
            animation: 'float 12s ease-in-out infinite',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '50%',
            right: '15%',
            width: 450,
            height: 450,
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.06) 0%, transparent 70%)',
            filter: 'blur(80px)',
            animation: 'float 15s ease-in-out infinite',
            animationDelay: '-5s',
          }}
        />
      </div>

      {/* Main Content */}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1400, margin: '0 auto', padding: spacing.xl }}>
        {/* Header */}
        <div
          style={{
            marginBottom: spacing.xl,
            padding: spacing.xl,
            background: 'rgba(20, 20, 25, 0.6)',
            backdropFilter: 'blur(20px)',
            borderRadius: 24,
            border: '1px solid rgba(64, 64, 64, 0.3)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* AethonBloom - decorative background element */}
          <div style={{
            position: 'absolute',
            right: '-60px',
            top: '50%',
            transform: 'translateY(-50%)',
            opacity: 0.06,
            pointerEvents: 'none',
          }}>
            <AethonBloomIcon size={280} color="#a855f7" />
          </div>

          <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.lg, marginBottom: spacing.md }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(168, 85, 247, 0.2))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                boxShadow: '0 0 24px rgba(59, 130, 246, 0.2)',
                color: '#3b82f6',
              }}
            >
              {React.createElement(getIconComponent('ConsciousNode') || 'div', { size: 32 })}
            </div>
            <div>
              <h1
                style={{
                  fontSize: 42,
                  fontWeight: 700,
                  fontFamily: "'Cormorant Garamond', serif",
                  background: 'linear-gradient(135deg, #3b82f6, #a855f7, #ec4899)',
                  backgroundSize: '200% 200%',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  margin: 0,
                  letterSpacing: '-0.02em',
                  animation: 'gradientShift 8s ease infinite',
                }}
              >
                Sensemaking Lab
              </h1>
              <p style={{ fontSize: 16, color: colors.neutral[400], margin: 0, marginTop: 8, letterSpacing: '0.02em' }}>
                Transform confusion into clarity through structured inquiry and research-backed frameworks
              </p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div
            style={{
              display: 'flex',
              gap: spacing.sm,
              overflowX: 'auto',
              padding: spacing.sm,
              background: 'rgba(15, 15, 20, 0.6)',
              borderRadius: 16,
              border: '1px solid rgba(64, 64, 64, 0.3)',
            }}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    padding: `${spacing.md} ${spacing.lg}`,
                    background: isActive ? `linear-gradient(135deg, ${tab.color}20, ${tab.color}10)` : 'transparent',
                    border: `1px solid ${isActive ? tab.color : 'transparent'}`,
                    borderRadius: 12,
                    color: isActive ? colors.neutral[100] : colors.neutral[400],
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: spacing.sm,
                    fontSize: 14,
                    fontWeight: 600,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    whiteSpace: 'nowrap',
                    boxShadow: isActive ? `0 4px 20px ${tab.color}30` : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(45, 45, 45, 0.6)';
                      e.currentTarget.style.borderColor = 'rgba(64, 64, 64, 0.5)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.borderColor = 'transparent';
                    }
                  }}
                >
                  <span style={{ color: tab.color }}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
          </div>{/* End z-index wrapper */}
        </div>

        {/* Tab Content */}
        <div
          style={{
            padding: spacing.xl,
            background: 'rgba(20, 20, 25, 0.4)',
            backdropFilter: 'blur(16px)',
            borderRadius: 24,
            border: '1px solid rgba(64, 64, 64, 0.3)',
            minHeight: 600,
          }}
        >
          <Suspense
            fallback={
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400, color: colors.neutral[400] }}>
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      border: `3px solid ${colors.neutral[700]}`,
                      borderTopColor: '#3b82f6',
                      borderRadius: '50%',
                      margin: '0 auto',
                      marginBottom: spacing.lg,
                      animation: 'spin 1s linear infinite',
                    }}
                  />
                  <div style={{ fontSize: 15, color: colors.neutral[500] }}>Loading...</div>
                </div>
              </div>
            }
          >
            {activeTab === 'overview' && <OverviewSection />}
            {activeTab === 'patterns' && <PatternLibrary />}
            {activeTab === 'frameworks' && <FrameworkEncyclopedia />}
            {activeTab === 'lab' && <SensemakingLabLegacy />}
            {activeTab === 'progress' && <ProgressSection />}
          </Suspense>
        </div>
      </div>

      {/* CSS Animations */}
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px) translateX(0px); }
            33% { transform: translateY(-20px) translateX(10px); }
            66% { transform: translateY(10px) translateX(-10px); }
          }
          @keyframes gradientShift {
            0%, 100% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}

function OverviewSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.xl }}>
      {/* Hero */}
      <div
        style={{
          padding: spacing.xl,
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(168, 85, 247, 0.1))',
          borderRadius: 20,
          border: '1px solid rgba(59, 130, 246, 0.2)',
        }}
      >
        <h2 style={{ fontSize: 32, fontWeight: 700, color: colors.neutral[100], margin: 0, marginBottom: spacing.md }}>
          What is Sensemaking?
        </h2>
        <p style={{ fontSize: 16, color: colors.neutral[300], lineHeight: 1.8, margin: 0 }}>
          <strong style={{ color: '#3b82f6' }}>Sensemaking</strong> is the deliberate process of turning ambiguity into
          actionable understanding. Unlike passive thinking, sensemaking is <em>active inquiry</em>—it transforms messy,
          confusing situations into clear questions and testable insights.
        </p>
      </div>

      {/* Feature Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: spacing.lg }}>
        <FeatureCard
          icon={React.createElement(getIconComponent('PatternMandala') || 'div', { size: 24, style: { color: '#a855f7' } })}
          title="Recognize Patterns"
          description="Identify common stuck-points like binary thinking, blind spots, or inner conflict"
          color="#a855f7"
        />
        <FeatureCard
          icon={React.createElement(getIconComponent('StructuralLattice') || 'div', { size: 24, style: { color: '#10b981' } })}
          title="Learn Frameworks"
          description="Explore 17 research-backed frameworks from Weick, Cynefin, Systems Thinking, and more"
          color="#10b981"
        />
        <FeatureCard
          icon={React.createElement(getIconComponent('TransformativeArc') || 'div', { size: 24, style: { color: '#f59e0b' } })}
          title="Practice & Integrate"
          description="Work through your questions with AI insights, save sessions, and track progress"
          color="#f59e0b"
        />
      </div>

      {/* Quick Start */}
      <div
        style={{
          padding: spacing.xl,
          background: 'rgba(30, 30, 35, 0.6)',
          borderRadius: 16,
          border: '1px solid rgba(64, 64, 64, 0.3)',
        }}
      >
        <h3 style={{ fontSize: 20, fontWeight: 700, color: colors.neutral[100], margin: 0, marginBottom: spacing.lg }}>
          Quick Start Guide
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
          <Step number={1} text="Start with Patterns to identify what you're experiencing" />
          <Step number={2} text="Explore Frameworks to learn which approaches can help" />
          <Step number={3} text="Use the Practice Lab to work through your specific question" />
          <Step number={4} text="Track your Progress to see how your sensemaking skills develop" />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }: { icon: React.ReactNode; title: string; description: string; color: string }) {
  return (
    <div
      style={{
        padding: spacing.xl,
        background: `linear-gradient(145deg, ${color}08, rgba(20, 20, 25, 0.8))`,
        border: `1px solid ${color}30`,
        borderRadius: 16,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.borderColor = `${color}60`;
        e.currentTarget.style.boxShadow = `0 12px 32px ${color}20`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = `${color}30`;
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ marginBottom: spacing.md }}>{icon}</div>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.neutral[100], margin: 0, marginBottom: spacing.sm }}>{title}</h3>
      <p style={{ fontSize: 14, color: colors.neutral[400], lineHeight: 1.6, margin: 0 }}>{description}</p>
    </div>
  );
}

function Step({ number, text }: { number: number; text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #3b82f6, #a855f7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
          fontWeight: 700,
          color: colors.neutral[100],
          flexShrink: 0,
        }}
      >
        {number}
      </div>
      <div style={{ fontSize: 15, color: colors.neutral[300], lineHeight: 1.6 }}>{text}</div>
    </div>
  );
}

function ProgressSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.xl }}>
      <div
        style={{
          padding: spacing.xl,
          background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(245, 158, 11, 0.1))',
          borderRadius: 20,
          border: '1px solid rgba(236, 72, 153, 0.2)',
          textAlign: 'center',
        }}
      >
        <BarChart3 size={48} style={{ color: '#ec4899', marginBottom: spacing.lg }} />
        <h2 style={{ fontSize: 28, fontWeight: 700, color: colors.neutral[100], margin: 0, marginBottom: spacing.md }}>
          Progress Dashboard
        </h2>
        <p style={{ fontSize: 16, color: colors.neutral[400], margin: 0, lineHeight: 1.6 }}>
          Track your sensemaking journey, skill development, and pattern recognition over time
        </p>
        <div style={{ marginTop: spacing.xl, fontSize: 14, color: colors.neutral[500], fontStyle: 'italic' }}>
          Coming soon: Detailed metrics, visualizations, and insights about your growth
        </div>
      </div>
    </div>
  );
}
