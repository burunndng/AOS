import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface Stage {
  color: string;
  label: string;
  title: string;
  desc: string;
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

export default function LevelsSection({ data }: LevelsProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const toggleExpand = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <section className="py-20 px-6 md:px-12 lg:px-20 bg-white">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">
            {data.title}
          </h2>
          <h3 className="text-xl text-indigo-600 font-semibold mb-4">
            {data.concept}
          </h3>
          <p className="text-lg text-slate-700 leading-relaxed">
            {data.description}
          </p>
        </motion.div>

        {/* Stages List */}
        <div className="space-y-4 mb-12">
          {data.stages.map((stage, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              <button
                onClick={() => toggleExpand(index)}
                className={`w-full p-4 rounded-lg border-2 transition-all ${
                  expandedIndex === index
                    ? 'border-indigo-400 bg-indigo-50'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full ${stage.color} flex items-center justify-center text-white font-bold text-lg`}>
                    {stage.label}
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className="text-lg font-bold text-slate-900">
                      {stage.title}
                    </h4>
                    <p className="text-sm text-slate-600">
                      {stage.desc.split('.')[0]}.
                    </p>
                  </div>
                  <motion.div
                    animate={{ rotate: expandedIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronDown className="w-5 h-5 text-slate-500" />
                  </motion.div>
                </div>
              </button>

              {/* Expanded Content */}
              <AnimatePresence>
                {expandedIndex === index && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-gradient-to-br from-indigo-50 to-slate-50 p-6 rounded-b-lg border-2 border-t-0 border-indigo-200 space-y-3">
                      <div>
                        <p className="text-slate-700 leading-relaxed">
                          {stage.desc}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-indigo-200">
                        <p className="text-sm text-slate-600">
                          <span className="font-semibold text-slate-700">Trap:</span> {stage.trap}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Callout Box */}
        <motion.div
          className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-lg p-8"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <h4 className="text-xl font-bold text-amber-900 mb-3">
            {data.callout.title}
          </h4>
          <p className="text-amber-900 leading-relaxed">
            {data.callout.text}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
