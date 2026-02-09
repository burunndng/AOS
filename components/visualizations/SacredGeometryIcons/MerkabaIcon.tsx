import React from 'react';

interface MerkabaIconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Merkaba Icon
 * Concept: Counter-rotating light vehicle, star tetrahedron projected onto plane
 * Symbolism: The marriage of ascending and descending force — spirit into matter, matter into spirit
 * Usage: Meditation vehicles, dimensional work, field activation, sacred union practices
 */
export default function MerkabaIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: MerkabaIconProps) {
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
      {/* PRIMARY (2px) — Ascending tetrahedron face */}
      <polygon
        points="12,3 20.5,18 3.5,18"
        strokeWidth="2"
      />

      {/* PRIMARY (2px) — Descending tetrahedron face */}
      <polygon
        points="12,21 3.5,6 20.5,6"
        strokeWidth="2"
      />

      {/* SECONDARY (1.5px) — Central axis: the pillar between worlds */}
      <line x1="12" y1="3" x2="12" y2="21" strokeWidth="1.5" opacity="0.7" />

      {/* DATA LINES (1px) — Spin horizon */}
      <ellipse cx="12" cy="12" rx="9.5" ry="2.5" strokeWidth="1" opacity="0.5" />

      {/* DETAILS (0.5px) — Counter-spin horizon */}
      <ellipse cx="12" cy="12" rx="7" ry="1.8" strokeWidth="0.5" opacity="0.3" />

      {/* DETAILS (0.5px) — Field breath markers at cardinal edges */}
      <line x1="12" y1="3" x2="12" y2="1.5" strokeWidth="0.5" opacity="0.4" />
      <line x1="12" y1="21" x2="12" y2="22.5" strokeWidth="0.5" opacity="0.4" />

      {/* FOCAL — Merkaba heart */}
      <circle cx="12" cy="12" r="1.8" fill={color} stroke="none" />

      {/* FOCAL — Apex and nadir anchors */}
      <circle cx="12" cy="3" r="0.8" fill={color} stroke="none" />
      <circle cx="12" cy="21" r="0.8" fill={color} stroke="none" />
    </svg>
  );
}
