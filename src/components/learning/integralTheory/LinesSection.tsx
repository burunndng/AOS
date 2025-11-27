import React, { useState } from 'react';
import { motion } from 'framer-motion';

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

export default function LinesSection({ data }: LinesProps) {
  // Sample values for the psychograph (0-100 scale)
  const [values] = useState([65, 55, 70, 60, 75]);

  // SVG Radar Chart
  const RadarChart = () => {
    const size = 300;
    const center = size / 2;
    const numAxes = data.axes.length;
    const angleSlice = (Math.PI * 2) / numAxes;
    const radius = 80;

    const getPoint = (index: number, value: number) => {
      const angle = angleSlice * index - Math.PI / 2;
      const r = (radius * value) / 100;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return { x, y };
    };

    const points = values.map((v, i) => getPoint(i, v)).map(p => `${p.x},${p.y}`).join(' ');

    const gridPoints = [20, 40, 60, 80, 100].map(val => {
      const pts = data.axes.map((_, i) => getPoint(i, val)).map(p => `${p.x},${p.y}`).join(' ');
      return pts;
    });

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
        {/* Grid circles */}
        {gridPoints.map((pts, idx) => (
          <polyline
            key={`grid-${idx}`}
            points={pts}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        ))}

        {/* Axes */}
        {data.axes.map((_, i) => {
          const point = getPoint(i, 100);
          return (
            <line
              key={`axis-${i}`}
              x1={center}
              y1={center}
              x2={point.x}
              y2={point.y}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          );
        })}

        {/* Data polygon */}
        <polyline
          points={points}
          fill="#4f46e5"
          fillOpacity="0.3"
          stroke="#4f46e5"
          strokeWidth="2"
        />

        {/* Data points */}
        {values.map((_, i) => {
          const point = getPoint(i, values[i]);
          return (
            <circle
              key={`point-${i}`}
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#4f46e5"
            />
          );
        })}

        {/* Axis labels */}
        {data.axes.map((axis, i) => {
          const point = getPoint(i, 115);
          return (
            <text
              key={`label-${i}`}
              x={point.x}
              y={point.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="12"
              fontWeight="600"
              fill="#334155"
            >
              {axis.label}
            </text>
          );
        })}
      </svg>
    );
  };

  return (
    <section className="py-20 px-6 md:px-12 lg:px-20 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-5xl mx-auto">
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

        {/* Radar Chart */}
        <motion.div
          className="mb-12 bg-white p-8 rounded-lg shadow-sm border border-slate-200"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <RadarChart />
        </motion.div>

        {/* Axes Descriptions */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {data.axes.map((axis, index) => (
            <motion.div
              key={index}
              className="p-4 bg-indigo-50 rounded-lg border border-indigo-200"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              <h4 className="font-bold text-slate-900 mb-2">{axis.label}</h4>
              <p className="text-sm text-slate-700">{axis.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Caption */}
        <motion.p
          className="text-center text-lg text-slate-700 italic px-4 py-6 bg-slate-100 rounded-lg"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {data.caption}
        </motion.p>
      </div>
    </section>
  );
}
