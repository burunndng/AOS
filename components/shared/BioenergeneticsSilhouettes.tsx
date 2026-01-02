/**
 * SVG Silhouette components for bioenergetics practice poses
 * Simple, clear human shapes showing key body positions
 */

import React from 'react';

interface SilhouetteProps {
  size?: number;
  className?: string;
}

// Standing Meditation: Feet hip-width, knees soft, grounded, earth energy rising
export const StandingMeditationSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current animate-breathe ${className}`}>
    {/* Head */}
    <circle cx="60" cy="25" r="12" />
    {/* Neck/shoulders */}
    <line x1="60" y1="37" x2="60" y2="55" strokeWidth="8" strokeLinecap="round" />
    {/* Arms at sides */}
    <line x1="45" y1="50" x2="30" y2="90" strokeWidth="6" strokeLinecap="round" />
    <line x1="75" y1="50" x2="90" y2="90" strokeWidth="6" strokeLinecap="round" />
    {/* Torso */}
    <line x1="60" y1="55" x2="60" y2="110" strokeWidth="10" strokeLinecap="round" />
    {/* Legs hip-width apart */}
    <line x1="48" y1="110" x2="42" y2="175" strokeWidth="7" strokeLinecap="round" />
    <line x1="72" y1="110" x2="78" y2="175" strokeWidth="7" strokeLinecap="round" />
    {/* Feet */}
    <ellipse cx="42" cy="178" rx="6" ry="4" />
    <ellipse cx="78" cy="178" rx="6" ry="4" />

    {/* ENERGY: Earth energy rising (grounding) */}
    <g opacity="0.6">
      <path d="M 42 180 Q 45 160 48 140" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3,2" />
      <path d="M 78 180 Q 75 160 72 140" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3,2" />
    </g>
  </svg>
);

// Heel Drops: On balls of feet, heels up, discharge energy downward
export const HeelDropsSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current animate-bounce ${className}`}>
    {/* Head */}
    <circle cx="60" cy="25" r="12" />
    {/* Shoulders/upper body */}
    <line x1="60" y1="37" x2="60" y2="60" strokeWidth="10" strokeLinecap="round" />
    {/* Arms raised slightly for balance */}
    <line x1="45" y1="50" x2="25" y2="65" strokeWidth="6" strokeLinecap="round" />
    <line x1="75" y1="50" x2="95" y2="65" strokeWidth="6" strokeLinecap="round" />
    {/* Torso */}
    <line x1="60" y1="60" x2="60" y2="115" strokeWidth="10" strokeLinecap="round" />
    {/* Legs engaged */}
    <line x1="50" y1="115" x2="48" y2="165" strokeWidth="7" strokeLinecap="round" />
    <line x1="70" y1="115" x2="72" y2="165" strokeWidth="7" strokeLinecap="round" />
    {/* Feet on balls - heels UP */}
    <path d="M 42 165 Q 45 155 48 165" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    <path d="M 68 165 Q 70 155 72 165" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />

    {/* ENERGY: Impact/discharge downward */}
    <g opacity="0.6">
      <line x1="48" y1="170" x2="45" y2="180" strokeWidth="2" strokeLinecap="round" />
      <line x1="52" y1="170" x2="50" y2="180" strokeWidth="2" strokeLinecap="round" />
      <line x1="72" y1="170" x2="70" y2="180" strokeWidth="2" strokeLinecap="round" />
      <line x1="68" y1="170" x2="65" y2="180" strokeWidth="2" strokeLinecap="round" />
    </g>
  </svg>
);

// Forward Bend: Bending forward, knees soft, energy releasing downward
export const ForwardBendSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current animate-bounce ${className}`}>
    {/* Head hanging down */}
    <circle cx="60" cy="85" r="10" />
    {/* Neck */}
    <line x1="60" y1="95" x2="60" y2="108" strokeWidth="8" strokeLinecap="round" />
    {/* Spine curved forward */}
    <path d="M 60 108 Q 65 130 60 155" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
    {/* Arms hanging down */}
    <line x1="50" y1="115" x2="35" y2="150" strokeWidth="6" strokeLinecap="round" />
    <line x1="70" y1="115" x2="85" y2="150" strokeWidth="6" strokeLinecap="round" />
    {/* Legs with soft knees */}
    <line x1="48" y1="155" x2="45" y2="178" strokeWidth="7" strokeLinecap="round" />
    <line x1="72" y1="155" x2="75" y2="178" strokeWidth="7" strokeLinecap="round" />
    {/* Feet */}
    <ellipse cx="45" cy="180" rx="6" ry="4" />
    <ellipse cx="75" cy="180" rx="6" ry="4" />

    {/* ENERGY: Release flowing down spine and out */}
    <g opacity="0.5">
      <path d="M 60 130 Q 55 145 52 160" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2,2" />
      <path d="M 60 130 Q 65 145 68 160" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2,2" />
    </g>
  </svg>
);

// The Bow: Arching backward, chest open, energy expanding outward
export const TheBowSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current animate-pulse-expand ${className}`}>
    {/* Head tilted back */}
    <circle cx="60" cy="30" r="12" />
    {/* Neck */}
    <line x1="60" y1="42" x2="60" y2="50" strokeWidth="8" strokeLinecap="round" />
    {/* Spine ARCHED backward */}
    <path d="M 60 50 Q 50 80 60 115" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
    {/* Fists on lower back */}
    <circle cx="45" cy="95" r="5" />
    <circle cx="75" cy="95" r="5" />
    {/* Elbows pushed back */}
    <line x1="45" y1="100" x2="30" y2="85" strokeWidth="6" strokeLinecap="round" />
    <line x1="75" y1="100" x2="90" y2="85" strokeWidth="6" strokeLinecap="round" />
    {/* Chest OPEN/extended */}
    <ellipse cx="60" cy="70" rx="20" ry="15" fill="none" stroke="currentColor" strokeWidth="2" />
    {/* Legs with soft knees, hips forward */}
    <line x1="48" y1="115" x2="45" y2="175" strokeWidth="7" strokeLinecap="round" />
    <line x1="72" y1="115" x2="75" y2="175" strokeWidth="7" strokeLinecap="round" />
    {/* Feet */}
    <ellipse cx="45" cy="178" rx="6" ry="4" />
    <ellipse cx="75" cy="178" rx="6" ry="4" />

    {/* ENERGY: Expansion from chest outward & upward */}
    <g opacity="0.6">
      <path d="M 50 70 L 35 60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M 70 70 L 85 60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M 50 70 L 40 80" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M 70 70 L 80 80" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </g>
  </svg>
);

// Connected Breathing: Abstract central channel with chakra energy centers
export const ConnectedBreathingSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current animate-breathe ${className}`}>
    {/* Central nadi/channel */}
    <line x1="60" y1="10" x2="60" y2="170" strokeWidth="3" strokeLinecap="round" opacity="0.6" />

    {/* 7 Chakra points */}
    <circle cx="60" cy="20" r="6" opacity="0.8" /> {/* Crown */}
    <circle cx="60" cy="40" r="7" opacity="0.8" /> {/* Third Eye */}
    <circle cx="60" cy="60" r="7" opacity="0.8" /> {/* Throat */}
    <circle cx="60" cy="80" r="8" opacity="0.9" /> {/* Heart */}
    <circle cx="60" cy="105" r="7" opacity="0.8" /> {/* Solar Plexus */}
    <circle cx="60" cy="130" r="7" opacity="0.8" /> {/* Sacral */}
    <circle cx="60" cy="155" r="6" opacity="0.8" /> {/* Root */}

    {/* Energy spirals around channel */}
    <path d="M 50 40 Q 45 50 50 60 Q 55 70 50 80" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
    <path d="M 70 50 Q 75 60 70 70 Q 65 80 70 90" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
    <path d="M 55 110 Q 50 120 55 130" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
    <path d="M 65 110 Q 70 120 65 130" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
  </svg>
);

// Extended Exhalation: Abstract calm, flowing, parasympathetic waves
export const ExtendedExhalationSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current animate-breathe ${className}`}>
    {/* Concentric calming waves (like ripples) */}
    <circle cx="60" cy="60" r="15" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.8" />
    <circle cx="60" cy="60" r="25" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
    <circle cx="60" cy="60" r="35" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />

    {/* Flowing breath curves (exhale patterns) */}
    <path d="M 20 80 Q 40 75 60 80 Q 80 85 100 80" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
    <path d="M 15 110 Q 40 105 60 110 Q 80 115 105 110" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" />
    <path d="M 25 140 Q 45 135 60 140 Q 75 145 95 140" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />

    {/* Belly/core symbol */}
    <ellipse cx="60" cy="70" rx="12" ry="15" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" strokeDasharray="3,3" />
  </svg>
);

// Sound + Movement: Abstract vibration and sound waves radiating
export const SoundMovementSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current animate-vibrate ${className}`}>
    {/* Source point (mouth/throat) */}
    <circle cx="60" cy="30" r="5" fill="currentColor" opacity="0.8" />

    {/* Concentric sound waves expanding outward */}
    <circle cx="60" cy="30" r="12" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
    <circle cx="60" cy="30" r="22" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
    <circle cx="60" cy="30" r="32" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />

    {/* Frequency/vibration lines radiating downward */}
    <path d="M 50 50 L 48 80" stroke="currentColor" strokeWidth="2" opacity="0.7" strokeDasharray="2,2" />
    <path d="M 60 48 L 60 85" stroke="currentColor" strokeWidth="2.5" opacity="0.8" strokeDasharray="2,2" />
    <path d="M 70 50 L 72 80" stroke="currentColor" strokeWidth="2" opacity="0.7" strokeDasharray="2,2" />

    {/* Body grounding (legs) */}
    <line x1="55" y1="90" x2="50" y2="160" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
    <line x1="65" y1="90" x2="70" y2="160" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
  </svg>
);

// Pelvic Rocking: Abstract pelvic energy and creative/sexual chakra
export const PelvicRockingSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current animate-bounce ${className}`}>
    {/* Pelvic bone structure (abstract) */}
    <ellipse cx="60" cy="70" rx="30" ry="20" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" />

    {/* Sacral chakra center */}
    <circle cx="60" cy="70" r="12" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.8" />
    <circle cx="60" cy="70" r="6" fill="currentColor" opacity="0.6" />

    {/* Spiral/creative energy swirling */}
    <path d="M 60 60 Q 68 65 70 75 Q 68 85 60 88 Q 52 85 50 75 Q 52 65 60 60" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />

    {/* Movement indicators (rocking motion) */}
    <path d="M 45 90 Q 60 95 75 90" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" strokeDasharray="3,2" />
    <path d="M 40 110 Q 60 115 80 110" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" strokeDasharray="3,2" />

    {/* Grounding legs */}
    <line x1="50" y1="100" x2="45" y2="160" strokeWidth="5" strokeLinecap="round" opacity="0.4" />
    <line x1="70" y1="100" x2="75" y2="160" strokeWidth="5" strokeLinecap="round" opacity="0.4" />
  </svg>
);

// Mapping of practice IDs to silhouette components
export const silhouetteMap: Record<string, React.FC<SilhouetteProps>> = {
  'standing-meditation': StandingMeditationSilhouette,
  'heel-drops': HeelDropsSilhouette,
  'forward-bend': ForwardBendSilhouette,
  'the-bow': TheBowSilhouette,
  'pelvic-rocking': PelvicRockingSilhouette,
  'connected-breathing': ConnectedBreathingSilhouette,
  'extended-exhalation': ExtendedExhalationSilhouette,
  'sound-movement': SoundMovementSilhouette,
};

/**
 * Get silhouette component by practice ID
 */
export function getSilhouetteComponent(practiceId: string): React.FC<SilhouetteProps> {
  return silhouetteMap[practiceId] || StandingMeditationSilhouette;
}
