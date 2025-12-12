import React from 'react';
import { Users, Ghost } from 'lucide-react';

interface ShadowProcess {
  step: string;
  desc: string;
}

interface TypesData {
  agency: string;
  communion: string;
  lesson: string;
}

interface TypesShadowProps {
  data: {
    title: string;
    concept: string;
    types: TypesData;
    shadow: {
      intro: string;
      process: ShadowProcess[];
    };
  };
}

export const TypesShadowSection: React.FC<TypesShadowProps> = ({ data }) => (
  <section className="grid lg:grid-cols-2 gap-8">
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-3xl border border-slate-700/50">
      <div className="flex items-center gap-3 mb-6">
        <Users className="text-teal-400" />
        <h3 className="text-2xl font-bold text-white">Types</h3>
      </div>

      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-slate-950/50 border-l-4 border-blue-500">
          <h4 className="font-bold text-blue-400 mb-2 text-sm">Agency</h4>
          <p className="text-slate-300 text-xs leading-relaxed">"{data.types.agency}"</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-950/50 border-l-4 border-pink-500">
          <h4 className="font-bold text-pink-400 mb-2 text-sm">Communion</h4>
          <p className="text-slate-300 text-xs leading-relaxed">"{data.types.communion}"</p>
        </div>
      </div>
      <p className="mt-6 text-sm text-slate-500 italic text-center">{data.types.lesson}</p>
    </div>

    <div className="bg-slate-950 p-8 rounded-3xl border border-slate-800 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-900/10 rounded-full blur-3xl -z-10" />

      <div className="flex items-center gap-3 mb-6">
        <Ghost className="text-purple-400" />
        <h3 className="text-2xl font-bold text-white">The Shadow</h3>
      </div>

      <p className="text-slate-400 text-xs leading-relaxed mb-6">{data.shadow.intro}</p>

      <div className="space-y-3">
        {data.shadow.process.map((step, idx) => (
          <div key={idx} className="flex items-center gap-4 group">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400 group-hover:bg-purple-500 group-hover:text-white transition-colors">
              {idx + 1}
            </div>
            <div className="flex-1 p-2 rounded-lg border border-slate-800 bg-slate-900/50 group-hover:border-purple-500/30 transition-colors">
              <span className="text-xs font-medium text-slate-200 block">{step.step.split(". ")[1]}</span>
              <span className="text-[10px] text-slate-500 block leading-tight">{step.desc}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);
