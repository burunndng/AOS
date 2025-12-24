import React from 'react';
import type { MetamodernFramework } from './bridgeData';

interface FrameworkCardsProps {
  frameworks: MetamodernFramework[];
}

export const FrameworkCards: React.FC<FrameworkCardsProps> = ({ frameworks }) => {
  return (
    <div className="space-y-4">
      {frameworks.map(framework => (
        <div
          key={framework.id}
          className={`rounded-xl bg-gradient-to-br ${framework.gradient} border-2 border-slate-700/50 p-6`}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">
                {framework.icon} {framework.name}
              </h3>
              <div className="text-sm text-slate-400 mb-2">{framework.author}</div>
              <div className={`text-lg font-medium ${framework.color} italic`}>
                {framework.tagline}
              </div>
            </div>
          </div>

          <p className="text-slate-300 mb-4">{framework.shortDescription}</p>

          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="bg-slate-950/50 rounded-lg p-4">
              <div className="font-semibold text-green-300 mb-2">✓ Core Moves:</div>
              <ul className="space-y-1 text-slate-300">
                {framework.pillars.map((pillar, index) => (
                  <li key={index}>• {pillar}</li>
                ))}
              </ul>
            </div>
            <div className="bg-slate-950/50 rounded-lg p-4">
              <div className="font-semibold text-rose-300 mb-2">⚠ Watch For:</div>
              <ul className="space-y-1 text-slate-300">
                {framework.tensions.map((tension, index) => (
                  <li key={index}>• {tension}</li>
                ))}
              </ul>
            </div>
            <div className="bg-slate-950/50 rounded-lg p-4">
              <div className="font-semibold text-cyan-300 mb-2">🔧 Bridge Moves:</div>
              <ul className="space-y-1 text-slate-300">
                {framework.bridgeMoves.map((move, index) => (
                  <li key={index}>• {move}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
