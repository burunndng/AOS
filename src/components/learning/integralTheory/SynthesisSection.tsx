import React, { useState } from 'react';
import { motion } from 'framer-motion';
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

export default function SynthesisSection({ data }: SynthesisProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpand = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <section className="py-20 px-6 md:px-12 lg:px-20 bg-white">
      <div className="max-w-6xl mx-auto">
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
            {data.intro}
          </p>
        </motion.div>

        {/* 2x2 Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {data.grid.map((item, index) => (
            <motion.div
              key={index}
              className={`bg-gradient-to-br ${gridColors[index]} ${gridBgHover[index]} border-2 rounded-lg p-6 cursor-pointer transition-all`}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              onClick={() => toggleExpand(index)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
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
                <motion.div
                  className="bg-white bg-opacity-60 border-2 border-dashed border-slate-300 rounded-lg p-4"
                  initial={{ opacity: 0.7 }}
                  whileHover={{ opacity: 1 }}
                >
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-slate-600" />
                    <p className="text-sm font-semibold text-slate-700">
                      {item.micro}
                    </p>
                  </div>
                </motion.div>

                {/* Expand indicator */}
                <motion.div
                  className="mt-4 flex justify-center"
                  animate={{ rotate: expandedIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="text-slate-500 text-xs font-semibold">
                    {expandedIndex === index ? '−' : '+'}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Integration Message */}
        <motion.div
          className="bg-gradient-to-r from-indigo-50 via-slate-50 to-indigo-50 border-2 border-indigo-300 rounded-lg p-8 mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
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
        </motion.div>

        {/* CTA Button */}
        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <motion.button
            className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold py-4 px-8 rounded-lg shadow-lg text-lg"
            whileHover={{ scale: 1.05, shadow: 'lg' }}
            whileTap={{ scale: 0.95 }}
          >
            {data.cta}
          </motion.button>
        </motion.div>

        {/* Footer Note */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <p className="text-slate-600 text-sm">
            Ready to build your Integral Life Practice? Start with any module—they all feed each other.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
