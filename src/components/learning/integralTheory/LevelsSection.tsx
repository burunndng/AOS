import React from 'react';
import { AlertTriangle, ArrowUpCircle } from 'lucide-react';

interface Stage {
  color: string;
  label: string;
  title: string;
  desc: string;
  superpower: string;
  trap: string;
}

interface LevelsProps {
  data: {
    title: string;
    concept: string;
    description: string;
    stages: Stage[];
    callout: {
      title: string;
      text: string;
    };
  };
}

export const LevelsSection: React.FC<LevelsProps> = ({ data }) => (
  <section className="space-y-12">
    <div className="text-center space-y-4">
      <h2 className="text-3xl font-bold text-white flex items-center justify-center gap-3">
        <ArrowUpCircle className="text-indigo-500" />
        {data.title}
      </h2>
      <p className="text-slate-400 max-w-2xl mx-auto">{data.description}</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {data.stages.map((stage, idx) => (
        <div
          key={idx}
          className="group relative overflow-hidden p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all duration-300 hover:-translate-y-1"
        >
          <div className={`absolute top-0 left-0 w-1 h-full ${stage.color} opacity-80`} />

          <div className="pl-4">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-1 rounded bg-slate-800 text-slate-300">
                {stage.label}
              </span>
              {(stage.label === "Yellow" || stage.label === "Turquoise") && (
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">Tier 2</span>
              )}
            </div>

            <h3 className="text-lg font-bold text-white mb-2">{stage.title}</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">{stage.desc}</p>

            <div className="pt-4 border-t border-slate-800 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500 block mb-1">Superpower</span>
                <span className="text-indigo-300 font-medium">{stage.superpower}</span>
              </div>
              <div>
                <span className="text-slate-500 block mb-1">The Trap</span>
                <span className="text-red-300 font-medium">{stage.trap}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>

    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-6 flex items-start gap-4">
      <AlertTriangle className="text-amber-500 shrink-0 mt-1" />
      <div>
        <h4 className="font-bold text-amber-200 mb-1">{data.callout.title}</h4>
        <p className="text-sm text-amber-200/70">{data.callout.text}</p>
      </div>
    </div>
  </section>
);
