import React from 'react';
import { Compass } from 'lucide-react';

interface HeroProps {
  data: {
    title: string;
    subtitle: string;
    body: string;
  };
}

export const HeroSection: React.FC<HeroProps> = ({ data }) => (
  <div className="relative text-center py-20 overflow-hidden rounded-3xl bg-gradient-to-b from-indigo-900/20 to-slate-950 border border-indigo-500/10">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl -z-10" />

    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium mb-8">
      <Compass size={16} />
      <span>{data.subtitle}</span>
    </div>

    <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-slate-400">
      {data.title}
    </h1>

    <p className="max-w-2xl mx-auto text-lg text-slate-400 leading-relaxed mb-10">
      {data.body}
    </p>

    <div className="flex justify-center gap-4 text-sm font-semibold text-slate-500 uppercase tracking-widest">
      <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500"/> Body</span>
      <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"/> Mind</span>
      <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-purple-500"/> Spirit</span>
      <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"/> Shadow</span>
    </div>
  </div>
);
