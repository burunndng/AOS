import React from 'react';

interface RecursionWellIconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * RecursionWell Icon
 * Concept: Infinite self-reference, consciousness examining itself
 * Symbolism: The well with no bottom — each level contains another
 * Technique: Golden ratio scaling, rotational descent, perspective depth
 */
export default function RecursionWellIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: RecursionWellIconProps) {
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
      {/* PRIMARY (2px) - The rim */}
      <rect x="4" y="4" width="16" height="16" strokeWidth="2" />

      {/* Perspective lines */}
      <path d="M4 4L7 7 M20 4L17 7 M20 20L17 17 M4 20L7 17" strokeWidth="1" />

      {/* Descent levels with rotation */}
      <g transform="rotate(12 12 12)">
        <rect x="7" y="7" width="10" height="10" strokeWidth="1.5" />
      </g>
      <g transform="rotate(24 12 12)">
        <rect x="9" y="9" width="6" height="6" strokeWidth="1" opacity="0.8" />
      </g>
      <g transform="rotate(36 12 12)">
        <rect x="10" y="10" width="4" height="4" strokeWidth="0.5" opacity="0.5" />
      </g>
      <g transform="rotate(48 12 12)">
        <rect x="10.75" y="10.75" width="2.5" height="2.5" strokeWidth="0.5" opacity="0.3" />
      </g>

      {/* The void center - infinitesimal point */}
      <circle cx="12" cy="12" r="0.6" fill={color} />
    </svg>
  );
}
