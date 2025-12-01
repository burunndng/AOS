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
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current ${className}`}>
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
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current ${className}`}>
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
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current ${className}`}>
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
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current ${className}`}>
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

// Pelvic Rocking: Standing, pelvis tilted, pelvic energy swirling
export const PelvicRockingSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current ${className}`}>
    {/* Head */}
    <circle cx="60" cy="25" r="12" />
    {/* Shoulders */}
    <line x1="60" y1="37" x2="60" y2="55" strokeWidth="10" strokeLinecap="round" />
    {/* Arms at sides */}
    <line x1="45" y1="50" x2="30" y2="90" strokeWidth="6" strokeLinecap="round" />
    <line x1="75" y1="50" x2="90" y2="90" strokeWidth="6" strokeLinecap="round" />
    {/* Torso */}
    <line x1="60" y1="55" x2="60" y2="105" strokeWidth="10" strokeLinecap="round" />
    {/* PELVIS emphasized - tilted */}
    <ellipse cx="60" cy="115" rx="18" ry="12" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="3,3" />
    {/* Legs */}
    <line x1="48" y1="110" x2="42" y2="175" strokeWidth="7" strokeLinecap="round" />
    <line x1="72" y1="110" x2="78" y2="175" strokeWidth="7" strokeLinecap="round" />
    {/* Feet */}
    <ellipse cx="42" cy="178" rx="6" ry="4" />
    <ellipse cx="78" cy="178" rx="6" ry="4" />

    {/* ENERGY: Spiral/swirl in pelvis (sexual/creative energy) */}
    <g opacity="0.5">
      <circle cx="60" cy="115" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2,2" />
      <path d="M 60 105 Q 65 110 65 115 Q 65 120 60 122" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </g>
  </svg>
);

// Connected Breathing: Standing upright, central channel activated
export const ConnectedBreathingSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current ${className}`}>
    {/* Head */}
    <circle cx="60" cy="25" r="12" />
    {/* Shoulders */}
    <line x1="60" y1="37" x2="60" y2="55" strokeWidth="10" strokeLinecap="round" />
    {/* Arms at sides */}
    <line x1="45" y1="50" x2="30" y2="90" strokeWidth="6" strokeLinecap="round" />
    <line x1="75" y1="50" x2="90" y2="90" strokeWidth="6" strokeLinecap="round" />
    {/* Torso */}
    <line x1="60" y1="55" x2="60" y2="110" strokeWidth="10" strokeLinecap="round" />
    {/* Legs straight, grounded */}
    <line x1="48" y1="110" x2="42" y2="175" strokeWidth="7" strokeLinecap="round" />
    <line x1="72" y1="110" x2="78" y2="175" strokeWidth="7" strokeLinecap="round" />
    {/* Feet */}
    <ellipse cx="42" cy="178" rx="6" ry="4" />
    <ellipse cx="78" cy="178" rx="6" ry="4" />

    {/* ENERGY: Central channel (nadi/meridian) activated */}
    <g opacity="0.6">
      <line x1="60" y1="30" x2="60" y2="110" strokeWidth="2" strokeLinecap="round" strokeDasharray="4,2" />
      <circle cx="60" cy="45" r="3" fill="currentColor" opacity="0.7" />
      <circle cx="60" cy="70" r="3" fill="currentColor" opacity="0.7" />
      <circle cx="60" cy="90" r="3" fill="currentColor" opacity="0.7" />
    </g>
  </svg>
);

// Extended Exhalation: Standing upright, relaxed, parasympathetic calm
export const ExtendedExhalationSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current ${className}`}>
    {/* Head */}
    <circle cx="60" cy="25" r="12" />
    {/* Shoulders relaxed */}
    <line x1="60" y1="37" x2="60" y2="55" strokeWidth="10" strokeLinecap="round" />
    {/* Arms relaxed at sides */}
    <line x1="45" y1="50" x2="30" y2="95" strokeWidth="6" strokeLinecap="round" />
    <line x1="75" y1="50" x2="90" y2="95" strokeWidth="6" strokeLinecap="round" />
    {/* Torso - LONG EXHALE (belly soft) */}
    <line x1="60" y1="55" x2="60" y2="115" strokeWidth="10" strokeLinecap="round" />
    {/* Belly emphasized as relaxed */}
    <circle cx="60" cy="90" r="8" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2,2" />
    {/* Legs straight, grounded */}
    <line x1="48" y1="115" x2="42" y2="175" strokeWidth="7" strokeLinecap="round" />
    <line x1="72" y1="115" x2="78" y2="175" strokeWidth="7" strokeLinecap="round" />
    {/* Feet */}
    <ellipse cx="42" cy="178" rx="6" ry="4" />
    <ellipse cx="78" cy="178" rx="6" ry="4" />

    {/* ENERGY: Long exhale releasing, calming waves */}
    <g opacity="0.5">
      <path d="M 50 85 Q 55 80 70 85" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M 45 95 Q 60 88 85 95" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  </svg>
);

// Sound + Movement: Dynamic, expressive, vibrational energy radiating
export const SoundMovementSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current ${className}`}>
    {/* Head thrown back (expression) */}
    <circle cx="60" cy="28" r="12" />
    {/* Mouth open for sound */}
    <ellipse cx="60" cy="35" rx="8" ry="6" fill="currentColor" opacity="0.6" />
    {/* Neck engaged */}
    <line x1="60" y1="40" x2="60" y2="55" strokeWidth="8" strokeLinecap="round" />
    {/* Arms UP and OUT (expressive movement) */}
    <line x1="50" y1="55" x2="20" y2="40" strokeWidth="7" strokeLinecap="round" />
    <line x1="70" y1="55" x2="100" y2="40" strokeWidth="7" strokeLinecap="round" />
    {/* Torso dynamic */}
    <path d="M 60 55 Q 55 85 58 115" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
    {/* Legs in movement/discharge stance */}
    <line x1="48" y1="115" x2="40" y2="175" strokeWidth="7" strokeLinecap="round" />
    <line x1="68" y1="115" x2="80" y2="175" strokeWidth="7" strokeLinecap="round" />
    {/* Feet apart for stability */}
    <ellipse cx="40" cy="178" rx="6" ry="4" />
    <ellipse cx="80" cy="178" rx="6" ry="4" />

    {/* ENERGY: Vibrational waves radiating outward from sound & movement */}
    <g opacity="0.6">
      <circle cx="60" cy="40" r="12" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="60" cy="40" r="18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <path d="M 55 70 Q 45 70 40 75" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M 65 70 Q 75 70 80 75" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </g>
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
