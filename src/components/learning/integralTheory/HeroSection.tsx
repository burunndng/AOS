import React from 'react';

interface HeroProps {
  data: {
    title: string;
    subtitle: string;
    body: string;
  };
}

export default function HeroSection({ data }: HeroProps) {
  return (
    <section className="py-20 px-6 md:px-12 lg:px-20 bg-gradient-to-b from-indigo-50 to-slate-50">
      <div className="max-w-4xl mx-auto">
        {/* SVG Placeholder for Human Map */}
        <div className="flex justify-center mb-12">
          <svg
            width="200"
            height="200"
            viewBox="0 0 200 200"
            className="text-indigo-400"
          >
            {/* Head */}
            <circle cx="100" cy="50" r="25" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="2" />
            {/* Body */}
            <rect x="85" y="80" width="30" height="40" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="2" />
            {/* Arms */}
            <line x1="85" y1="90" x2="50" y2="90" stroke="currentColor" strokeWidth="2" opacity="0.5" />
            <line x1="115" y1="90" x2="150" y2="90" stroke="currentColor" strokeWidth="2" opacity="0.5" />
            {/* Legs */}
            <line x1="90" y1="120" x2="85" y2="160" stroke="currentColor" strokeWidth="2" opacity="0.5" />
            <line x1="110" y1="120" x2="115" y2="160" stroke="currentColor" strokeWidth="2" opacity="0.5" />
            {/* Heart */}
            <circle cx="100" cy="100" r="8" fill="currentColor" opacity="0.6" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-6xl font-bold text-center text-slate-900 mb-4">
          {data.title}
        </h1>

        {/* Subtitle */}
        <h2 className="text-2xl md:text-3xl font-semibold text-center text-indigo-600 mb-8">
          {data.subtitle}
        </h2>

        {/* Body */}
        <p className="text-lg text-slate-700 text-center leading-relaxed max-w-3xl mx-auto">
          {data.body}
        </p>
      </div>
    </section>
  );
}
