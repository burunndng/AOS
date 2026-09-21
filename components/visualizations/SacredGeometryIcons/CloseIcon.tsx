import React from 'react';

interface CloseIconProps {
  className?: string;
  size?: number;
}

/**
 * Sacred Geometry Close Icon
 * Two crossed lines at 45° angles forming an X
 * Stroke-based construction following sacred geometry pattern
 */
export default function CloseIcon({ className = "w-5 h-5", size = 20 }: CloseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-labelledby="close-icon-title"
      role="img"
    >
      <title id="close-icon-title">Close</title>
      <desc>Two crossed lines forming an X symbol for closing or dismissing</desc>
      <line
        x1="5"
        y1="5"
        x2="15"
        y2="15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="15"
        y1="5"
        x2="5"
        y2="15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
