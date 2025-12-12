import React from 'react';
import { Activity } from 'lucide-react';

interface Axis {
  label: string;
  desc: string;
}

interface LinesProps {
  data: {
    title: string;
    concept: string;
    description: string;
    axes: Axis[];
    caption: string;
  };
}

export const LinesSection: React.FC<LinesProps> = ({ data }) => {
  const widths = ["w-[85%]", "w-[40%]", "w-[65%]", "w-[50%]", "w-[90%]"];
  const colors = ["bg-blue-500", "bg-pink-500", "bg-emerald-500", "bg-amber-500", "bg-purple-500"];

  return (
    <section className="grid md:grid-cols-2 gap-12 items-center">
      <div className="space-y-6">
        <div className="inline-flex items-center gap-2 text-indigo-400 font-semibold uppercase tracking-wider text-sm">
          <Activity size={16} />
          {data.concept}
        </div>
        <h2 className="text-3xl font-bold text-white">{data.title}</h2>
        <p className="text-slate-400 leading-relaxed">{data.description}</p>
        <p className="text-sm text-slate-500 italic border-l-2 border-slate-700 pl-4">
          {data.caption}
        </p>
      </div>

      <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800">
        <div className="space-y-6">
          {data.axes.map((axis, idx) => (
            <div key={idx} className="group">
              <div className="flex justify-between text-xs mb-2">
                <span className="font-medium text-slate-200">{axis.label}</span>
                <span className="text-slate-500 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity truncate">
                  {axis.desc}
                </span>
              </div>
              <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${colors[idx]} ${widths[idx]} opacity-80 group-hover:opacity-100 transition-all`} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-between text-xs text-slate-600 font-mono uppercase">
          <span>Low</span>
          <span>Medium</span>
          <span>High</span>
        </div>
      </div>
    </section>
  );
};
