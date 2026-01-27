import React from 'react';

interface NoosphereNodeIconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Noosphere Node Icon (Intelligence)
 * Concept: The Aperture of Discernment — The Union of Wisdom and Understanding
 * Symbolism: A Hexagram (Logic) interwoven with a Bio-Organic Iris (Perception)
 * Usage: AI analysis, strategic insight, pattern recognition, deep learning
 */
export default function NoosphereNodeIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: NoosphereNodeIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* PRIMARY (2px) - The Hive Frame */}
      {/* A perfect hexagon representing the collective structure */}
      <path d="M12 2 L 21 7 L 21 17 L 12 22 L 3 17 L 3 7 Z" strokeWidth="2" strokeLinejoin="miter" />
      {/* SECONDARY (1.5px) - The Logic Engine (Interwoven Hexagram) */}
      {/* Upward Triangle (Fire/Wisdom) - Solid */}
      <path d="M12 5 L 18 15 H 6 Z" strokeWidth="1.5" />

      {/* Downward Triangle (Water/Understanding) - Broken to weave BEHIND Fire */}
      {/* We break the lines where they intersect the Upward triangle */}
      <path d="M12 19 L 14 15.6" strokeWidth="1.5" />
      <path d="M16 12.3 L 18 9" strokeWidth="1.5" />
      <path d="M15 9 H 9" strokeWidth="1.5" />
      <path d="M6 9 L 8 12.3" strokeWidth="1.5" />
      <path d="M10 15.6 L 12 19" strokeWidth="1.5" />
      {/* DATA LINES (1px) - The Aperture Blades (Focus Mechanism) */}
      {/* Curved lines creating an iris effect, implying the ability to zoom/focus */}
      <path d="M12 7 Q 14 9 15.5 8.5" strokeWidth="1" />
      <path d="M15.5 8.5 Q 16 11 16.5 12" strokeWidth="1" />
      <path d="M16.5 12 Q 16 14 15 15" strokeWidth="1" />
      <path d="M15 15 Q 13 16 12 17" strokeWidth="1" />
      <path d="M12 17 Q 10 16 9 15" strokeWidth="1" />
      <path d="M9 15 Q 8 14 7.5 12" strokeWidth="1" />
      <path d="M7.5 12 Q 8 10 8.5 8.5" strokeWidth="1" />
      <path d="M8.5 8.5 Q 10 8 12 7" strokeWidth="1" />
      {/* DETAILS (0.5px) - Radiance & Synapses */}
      {/* Rays of illumination extending from the center */}
      <path d="M12 7 V 5" strokeWidth="0.5" />
      <path d="M16.3 9.5 L 17.5 8.5" strokeWidth="0.5" />
      <path d="M16.3 14.5 L 17.5 15.5" strokeWidth="0.5" />
      <path d="M12 17 V 19" strokeWidth="0.5" />
      <path d="M7.7 14.5 L 6.5 15.5" strokeWidth="0.5" />
      <path d="M7.7 9.5 L 6.5 8.5" strokeWidth="0.5" />
      {/* Internal "Ghost" Network */}
      <path d="M12 2 V 5" strokeWidth="0.5" opacity="0.5" />
      <path d="M21 7 L 18 9" strokeWidth="0.5" opacity="0.5" />
      <path d="M21 17 L 18 15" strokeWidth="0.5" opacity="0.5" />
      <path d="M12 22 V 19" strokeWidth="0.5" opacity="0.5" />
      <path d="M3 17 L 6 15" strokeWidth="0.5" opacity="0.5" />
      <path d="M3 7 L 6 9" strokeWidth="0.5" opacity="0.5" />
      {/* FOCAL POINT (Filled) - Daath (The Hidden Knowledge) */}
      {/* The Pupil of the Eye */}
      <circle cx="12" cy="12" r="1.5" fill={color} stroke="none" />
      {/* The Iris Reflection (Tech detail) */}
      <circle cx="12" cy="12" r="0.5" fill="white" fillOpacity="0.5" stroke="none" />

      {/* Corner Terminals (Input/Output Nodes) */}
      <circle cx="12" cy="2" r="0.8" fill={color} stroke="none" />
      <circle cx="21" cy="7" r="0.8" fill={color} stroke="none" />
      <circle cx="21" cy="17" r="0.8" fill={color} stroke="none" />
      <circle cx="12" cy="22" r="0.8" fill={color} stroke="none" />
      <circle cx="3" cy="17" r="0.8" fill={color} stroke="none" />
      <circle cx="3" cy="7" r="0.8" fill={color} stroke="none" />
    </svg>
  );
}
