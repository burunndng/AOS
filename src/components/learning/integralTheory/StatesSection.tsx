import React from 'react';
import { Sun, Cloud, Moon, Eye } from 'lucide-react';

interface Card {
  title: string;
  subtitle: string;
  text: string;
}

interface StatesProps {
  data: {
    title: string;
    concept: string;
    description: string;
    cards: Card[];
  };
}

const icons = [Sun, Cloud, Moon, Eye];

export const StatesSection: React.FC<StatesProps> = ({ data }) => (
  <section className="relative">
    <div className="text-center mb-12">
      <h2 className="text-3xl font-bold text-white mb-4">{data.title}</h2>
      <p className="text-slate-400">{data.description}</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {data.cards.map((card, idx) => {
        const Icon = icons[idx];
        return (
          <div key={idx} className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-6 rounded-2xl hover:bg-slate-800/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4">
              <Icon size={24} />
            </div>
            <h3 className="text-base font-bold text-white mb-1">{card.title}</h3>
            <p className="text-[10px] font-semibold text-indigo-300 uppercase tracking-wider mb-3">{card.subtitle}</p>
            <p className="text-xs text-slate-400 leading-relaxed">{card.text}</p>
          </div>
        );
      })}
    </div>
  </section>
);
