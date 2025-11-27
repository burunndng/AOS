import React, { useState } from 'react';
import { Zap } from 'lucide-react';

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

const gridColors = [
  'from-red-50 to-orange-50 border-red-300',
  'from-blue-50 to-indigo-50 border-blue-300',
  'from-purple-50 to-pink-50 border-purple-300',
  'from-slate-100 to-slate-200 border-slate-400'
];

const gridBgHover = [
  'hover:from-red-100 hover:to-orange-100',
  'hover:from-blue-100 hover:to-indigo-100',
  'hover:from-purple-100 hover:to-pink-100',
  'hover:from-slate-200 hover:to-slate-300'
];

export default function SynthesisSection({ data, onBuildRoutine }: SynthesisProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpand = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <section className="py-20 px-6 md:px-12 lg:px-20 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">
            {data.title}
          </h2>
          <h3 className="text-xl text-indigo-600 font-semibold mb-4">
            {data.concept}
          </h3>
          <p className="text-lg text-slate-700 leading-relaxed">
            {data.intro}
          </p>
        </div>

        {/* 2x2 Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {data.grid.map((item, index) => (
            <div
              key={index}
              className={`bg-gradient-to-br ${gridColors[index]} ${gridBgHover[index]} border-2 rounded-lg p-6 cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95`}
              onClick={() => toggleExpand(index)}
            >
              <div className="h-full flex flex-col">
                {/* Header */}
                <div className="mb-4">
                  <h3 className="text-3xl font-black text-slate-900 mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm font-semibold text-slate-700">
                    {item.subtitle}
                  </p>
                </div>

                {/* Main Content */}
                <p className="text-slate-700 leading-relaxed mb-6 flex-grow">
                  {item.text}
                </p>

                {/* Micro Action Box */}
                <div className="bg-white bg-opacity-60 border-2 border-dashed border-slate-300 rounded-lg p-4 hover:opacity-100 transition-opacity duration-200">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-slate-600" />
                    <p className="text-sm font-semibold text-slate-700">
                      {item.micro}
                    </p>
                  </div>
                </div>

                {/* Expand indicator */}
                <div className={`mt-4 flex justify-center transition-transform duration-300 ${expandedIndex === index ? 'rotate-180' : ''}`}>
                  <div className="text-slate-500 text-xs font-semibold">
                    {expandedIndex === index ? '−' : '+'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Integration Message */}
        <div className="bg-gradient-to-r from-indigo-50 via-slate-50 to-indigo-50 border-2 border-indigo-300 rounded-lg p-8 mb-8">
          <div className="max-w-3xl mx-auto">
            <h4 className="text-xl font-bold text-indigo-900 mb-3">
              The Integral Principle
            </h4>
            <p className="text-slate-700 leading-relaxed mb-4">
              If you exercise your body but ignore your emotions, you're strong but unstable. If you meditate but never face your shadow, you're peaceful but deluded. If you read philosophy but don't move your body, you're knowledgeable but stuck.
            </p>
            <p className="text-slate-700 leading-relaxed font-semibold">
              True growth is balanced growth. Cross-train all four. Leave none behind.
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="flex justify-center">
          <button onClick={onBuildRoutine} className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold py-4 px-8 rounded-lg shadow-lg text-lg transition-all duration-200 hover:scale-105 active:scale-95">
            {data.cta}
          </button>
        </div>

        {/* Footer Note */}
        <div className="mt-12 text-center">
          <p className="text-slate-600 text-sm">
            Ready to build your Integral Life Practice? Start with any module—they all feed each other.
          </p>
        </div>
      </div>
    </section>
  );
}
