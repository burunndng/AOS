import React from 'react';
import { motion } from 'framer-motion';

interface StateCard {
  title: string;
  subtitle: string;
  text: string;
}

interface StatesProps {
  data: {
    title: string;
    concept: string;
    description: string;
    cards: StateCard[];
  };
}

const stateColors = [
  'from-yellow-100 to-orange-100 border-yellow-300',
  'from-purple-100 to-blue-100 border-purple-300',
  'from-slate-100 to-slate-200 border-slate-400',
  'from-cyan-100 to-teal-100 border-cyan-300'
];

export default function StatesSection({ data }: StatesProps) {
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
            {data.description}
          </p>
        </motion.div>

        {/* States Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {data.cards.map((card, index) => (
            <motion.div
              key={index}
              className={`bg-gradient-to-br ${stateColors[index]} border-2 rounded-lg p-6 cursor-pointer transition-all h-full flex flex-col`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.05, translateY: -10 }}
            >
              <h4 className="text-2xl font-bold text-slate-900 mb-1">
                {card.title}
              </h4>
              <p className="text-sm font-semibold text-slate-700 mb-4">
                {card.subtitle}
              </p>
              <p className="text-slate-700 leading-relaxed flex-grow">
                {card.text}
              </p>
              {/* Indicator dot */}
              <div className="mt-6 flex justify-center">
                <div className="w-2 h-2 rounded-full bg-slate-400"></div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Connection note */}
        <motion.div
          className="mt-12 p-6 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg border border-indigo-200"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <p className="text-slate-700 leading-relaxed">
            <span className="font-bold text-indigo-600">Key Insight:</span> You experience all four states naturally. The gross state dominates your waking life, but you visit subtle states in dreams and creative flow. The goal is not to escape the gross state, but to bring the wisdom of the other states into it.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
