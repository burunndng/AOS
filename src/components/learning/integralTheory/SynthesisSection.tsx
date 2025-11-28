import React from 'react';
import { Dumbbell, Brain, Heart, Sparkles, ArrowRight } from 'lucide-react';

interface GridItem {
  title: string;
  subtitle: string;
  text: string;
  micro: string;
}

interface SynthesisProps {
  data: {
    title: string;
    concept: string;
    intro: string;
    grid: GridItem[];
    cta: string;
  };
  onBuildRoutine?: () => void;
}

const icons = [Dumbbell, Brain, Heart, Sparkles];

export const SynthesisSection: React.FC<SynthesisProps> = ({ data, onBuildRoutine }) => (
  <section className="py-12 border-t border-slate-800">
    <div className="text-center mb-12">
      <h2 className="text-4xl font-bold text-white mb-4">{data.title}</h2>
      <p className="text-slate-400 max-w-2xl mx-auto">{data.intro}</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
      {data.grid.map((item, idx) => {
        const Icon = icons[idx];
        return (
          <div key={idx} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 hover:border-indigo-500/50 transition-all group">
            <div className="mb-4 text-slate-500 group-hover:text-indigo-400 transition-colors">
              <Icon size={28} />
            </div>
            <h3 className="text-base font-bold text-white mb-1">{item.title}</h3>
            <p className="text-[10px] text-indigo-400 uppercase tracking-wider mb-3">{item.subtitle}</p>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">{item.text}</p>

            <div className="bg-slate-950 rounded-lg p-2 border border-slate-800">
              <span className="text-[9px] text-slate-600 uppercase block mb-0.5 tracking-wide">Micro-Practice</span>
              <span className="text-xs text-slate-200 font-medium leading-tight">{item.micro}</span>
            </div>
          </div>
        );
      })}
    </div>

    <div className="flex justify-center">
      <button onClick={onBuildRoutine} className="group bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-full font-bold text-lg transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20">
        {data.cta}
        <ArrowRight className="group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  </section>
);
