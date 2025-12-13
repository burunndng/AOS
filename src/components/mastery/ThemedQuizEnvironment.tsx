import React from 'react';
import { ILPGraphCategory } from '../../../types';

interface ThemedQuizEnvironmentProps {
  category: ILPGraphCategory;
  children: React.ReactNode;
}

interface Particle {
  color: string;
  x: string;
  y: string;
  size: string;
  opacity: number;
}

interface ThemeConfig {
  background: string;
  particles: Particle[];
  glow: string;
  hasNeuralNetwork?: boolean;
  hasStarfield?: boolean;
  hasFog?: boolean;
}

// Module-specific theme configurations
const moduleThemes: Record<ILPGraphCategory, ThemeConfig> = {
  core: {
    background: 'linear-gradient(135deg, #78350F 0%, #1F2937 100%)',
    particles: [
      { color: '#F59E0B', x: '20%', y: '30%', size: '40%', opacity: 0.1 },
      { color: '#FCD34D', x: '80%', y: '70%', size: '50%', opacity: 0.15 },
    ],
    glow: 'rgba(245, 158, 11, 0.15)',
  },
  body: {
    background: 'linear-gradient(135deg, #7F1D1D 0%, #1F2937 100%)',
    particles: [
      { color: '#EF4444', x: '20%', y: '30%', size: '40%', opacity: 0.1 },
      { color: '#FCA5A5', x: '80%', y: '70%', size: '50%', opacity: 0.15 },
    ],
    glow: 'rgba(239, 68, 68, 0.15)',
  },
  mind: {
    background: 'radial-gradient(ellipse at center, #1E3A8A 0%, #0F172A 100%)',
    particles: [
      { color: '#3B82F6', x: '15%', y: '25%', size: '35%', opacity: 0.1 },
      { color: '#93C5FD', x: '85%', y: '75%', size: '45%', opacity: 0.15 },
    ],
    glow: 'rgba(59, 130, 246, 0.15)',
    hasNeuralNetwork: true,
  },
  spirit: {
    background: 'radial-gradient(ellipse at center, #581C87 0%, #0F172A 100%)',
    particles: [
      { color: '#8B5CF6', x: '25%', y: '35%', size: '40%', opacity: 0.12 },
      { color: '#C4B5FD', x: '75%', y: '65%', size: '50%', opacity: 0.18 },
    ],
    glow: 'rgba(139, 92, 246, 0.15)',
    hasStarfield: true,
  },
  shadow: {
    background: 'radial-gradient(ellipse at top, #334155 0%, #0F172A 100%)',
    particles: [
      { color: '#64748B', x: '30%', y: '40%', size: '45%', opacity: 0.08 },
      { color: '#94A3B8', x: '70%', y: '60%', size: '50%', opacity: 0.12 },
    ],
    glow: 'rgba(100, 116, 139, 0.15)',
    hasFog: true,
  },
  'integral-theory': {
    background: 'radial-gradient(ellipse at center, #115E59 0%, #0F172A 100%)',
    particles: [
      { color: '#14B8A6', x: '22%', y: '32%', size: '38%', opacity: 0.1 },
      { color: '#5EEAD4', x: '78%', y: '68%', size: '48%', opacity: 0.15 },
    ],
    glow: 'rgba(20, 184, 166, 0.15)',
  },
};

export const ThemedQuizEnvironment: React.FC<ThemedQuizEnvironmentProps> = ({
  category,
  children,
}) => {
  const theme = moduleThemes[category] || moduleThemes['core'];

  if (!theme) {
    return <div className="relative min-h-screen w-full bg-slate-900">{children}</div>;
  }

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden transition-all duration-1000"
      style={{
        background: theme.background,
      }}
    >
      {/* Background particle effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {theme.particles.map((particle, idx) => (
          <div
            key={idx}
            className="absolute rounded-full blur-3xl"
            style={{
              left: particle.x,
              top: particle.y,
              width: particle.size,
              height: particle.size,
              background: `radial-gradient(circle, ${particle.color} 0%, transparent 70%)`,
              opacity: particle.opacity,
              animation: `float-particle ${8 + idx * 2}s ease-in-out infinite`,
              animationDelay: `${idx * 1.5}s`,
            }}
          />
        ))}
      </div>

      {/* Neural network overlay (Mind module) */}
      {theme.hasNeuralNetwork && (
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <svg className="w-full h-full" viewBox="0 0 800 600">
            {/* Neural nodes */}
            {[
              [100, 100], [300, 150], [500, 100], [700, 150],
              [200, 300], [400, 280], [600, 320],
              [150, 500], [350, 480], [550, 500], [700, 480]
            ].map((pos, i) => (
              <circle
                key={`node-${i}`}
                cx={pos[0]}
                cy={pos[1]}
                r="4"
                fill="#3B82F6"
                opacity="0.6"
              />
            ))}
            {/* Connections */}
            <line x1="100" y1="100" x2="300" y2="150" stroke="#3B82F6" strokeWidth="1" opacity="0.3" />
            <line x1="300" y1="150" x2="500" y2="100" stroke="#3B82F6" strokeWidth="1" opacity="0.3" />
            <line x1="200" y1="300" x2="400" y2="280" stroke="#3B82F6" strokeWidth="1" opacity="0.3" />
            <line x1="400" y1="280" x2="600" y2="320" stroke="#3B82F6" strokeWidth="1" opacity="0.3" />
          </svg>
        </div>
      )}

      {/* Starfield (Spirit module) */}
      {theme.hasStarfield && (
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: 'radial-gradient(white 1px, transparent 1px)',
            backgroundSize: '50px 50px',
            animation: 'starfield-drift 60s linear infinite',
          }}
        />
      )}

      {/* Fog effect (Shadow module) */}
      {theme.hasFog && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, transparent 0%, rgba(100, 116, 139, 0.2) 50%, transparent 100%)',
            animation: 'fog-drift 8s ease-in-out infinite',
          }}
        />
      )}

      {/* Content container */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Global animations */}
      <style>
        {`
          @keyframes float-particle {
            0%, 100% {
              transform: translate(0, 0);
            }
            50% {
              transform: translate(20px, -20px);
            }
          }

          @keyframes starfield-drift {
            from { background-position: 0 0; }
            to { background-position: 50px 50px; }
          }

          @keyframes fog-drift {
            0%, 100% {
              opacity: 0.3;
              transform: translateY(0);
            }
            50% {
              opacity: 0.6;
              transform: translateY(20px);
            }
          }
        `}
      </style>
    </div>
  );
};
