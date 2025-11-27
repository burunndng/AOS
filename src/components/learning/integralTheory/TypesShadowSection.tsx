import React, { useState } from 'react';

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

export default function TypesShadowSection({ data }: TypesShadowProps) {
  const [typeMode, setTypeMode] = useState<'agency' | 'communion'>('agency');

  return (
    <section className="py-20 px-6 md:px-12 lg:px-20 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-5xl mx-auto space-y-16">
        {/* Section Header */}
        <div>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">
            {data.title}
          </h2>
          <h3 className="text-xl text-indigo-600 font-semibold mb-4">
            {data.concept}
          </h3>
        </div>

        {/* Types Section */}
        <div className="bg-white border-2 border-slate-200 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-slate-900 mb-6">The Two Types</h3>

          {/* Toggle Buttons */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setTypeMode('agency')}
              className={`flex-1 py-3 px-6 rounded-lg font-bold transition-all duration-200 ${
                typeMode === 'agency'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:scale-105'
              }`}
            >
              Agency
            </button>
            <button
              onClick={() => setTypeMode('communion')}
              className={`flex-1 py-3 px-6 rounded-lg font-bold transition-all duration-200 ${
                typeMode === 'communion'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:scale-105'
              }`}
            >
              Communion
            </button>
          </div>

          {/* Content */}
          <div key={typeMode} className="space-y-6">
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-8 rounded-lg border-2 border-indigo-200">
              <p className="text-xl text-slate-900 leading-relaxed">
                {typeMode === 'agency'
                  ? data.types.agency
                  : data.types.communion}
              </p>
            </div>

            <div className="p-6 bg-slate-100 rounded-lg">
              <p className="text-slate-700 italic">
                {data.types.lesson}
              </p>
            </div>

            {/* Type descriptions */}
            {typeMode === 'agency' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-300">
                  <h4 className="font-bold text-slate-900 mb-2">When Healthy:</h4>
                  <p className="text-sm text-slate-700">Leadership, autonomy, clear boundaries, taking action toward your goals.</p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg border border-red-300">
                  <h4 className="font-bold text-slate-900 mb-2">Shadow Risk:</h4>
                  <p className="text-sm text-slate-700">Domination, isolation, disconnection from impact on others.</p>
                </div>
              </div>
            )}

            {typeMode === 'communion' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div className="p-4 bg-green-50 rounded-lg border border-green-300">
                  <h4 className="font-bold text-slate-900 mb-2">When Healthy:</h4>
                  <p className="text-sm text-slate-700">Empathy, belonging, contribution to the whole, shared purpose.</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-300">
                  <h4 className="font-bold text-slate-900 mb-2">Shadow Risk:</h4>
                  <p className="text-sm text-slate-700">Self-abandonment, enmeshment, lost sense of self.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Shadow Work Section */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-slate-900 mb-4">
            Shadow Work: The 3-2-1 Process
          </h3>

          <p className="text-lg text-slate-700 mb-8 leading-relaxed">
            {data.shadow.intro}
          </p>

          {/* Shadow Process Steps */}
          <div className="space-y-6">
            {data.shadow.process.map((item, index) => (
              <div
                key={index}
                className="flex gap-6"
              >
                {/* Number Circle */}
                <div className="flex-shrink-0 w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                  {index + 1}
                </div>

                {/* Content */}
                <div className="flex-1 py-2">
                  <h4 className="text-xl font-bold text-slate-900 mb-2">
                    {item.step}
                  </h4>
                  <p className="text-slate-700 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Insight */}
          <div className="mt-8 pt-8 border-t-2 border-purple-300">
            <p className="text-slate-700 italic">
              <span className="font-bold text-purple-700">Core Truth:</span> The parts you disown still run your life from the shadows. Owning them gives you choice.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
