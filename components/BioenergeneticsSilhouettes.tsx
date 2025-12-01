/**
 * SVG Silhouette components for bioenergetics practice poses
 * Simple, clear human shapes showing key body positions
 */

import React from 'react';

interface SilhouetteProps {
  size?: number;
  className?: string;
}

// Standing Meditation: Feet hip-width, knees soft, grounded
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
  </svg>
);

// Heel Drops: On balls of feet, heels up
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
    {/* Feet on balls - heels UP (represented by arched foot) */}
    <path d="M 42 165 Q 45 155 48 165" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    <path d="M 68 165 Q 70 155 72 165" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

// Forward Bend: Bending forward, knees soft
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
  </svg>
);

// The Bow: Arching backward, chest open
export const TheBowSilhouette: React.FC<SilhouetteProps> = ({ size = 120, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 120 180" className={`fill-current ${className}`}>
    {/* Head tilted back */}
    <circle cx="60" cy="30" r="12" />
    {/* Neck */}
    <line x1="60" y1="42" x2="60" y2="50" strokeWidth="8" strokeLinecap="round" />
    {/* Spine ARCHED backward (concave) */}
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
  </svg>
);

// Pelvic Rocking: Standing, pelvis tilted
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
  </svg>
);

// Extended Exhalation: Standing upright, relaxed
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
  </svg>
);

// Sound + Movement: Dynamic, expressive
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
    {/* Sound waves */}
    <path d="M 65 45 Q 70 40 75 45" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" />
    <path d="M 68 50 Q 75 43 82 50" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.4" />
  </svg>
);

// Mapping of practice IDs to silhouette components
export const silhouetteMap: Record<string, React.FC<SilhouetteProps>> = {
  'standing-meditation': StandingMeditationSilhouette,
  'heel-drops': HeelDropsSilhouette,
  'forward-bend': ForwardBendSilhouette,
  'the-bow': TheBowSilhouette,
  'pelvic-rocking': PelvicRockingSilhouette,
  'connected-breathing': StandingMeditationSilhouette, // Same base as standing
  'extended-exhalation': ExtendedExhalationSilhouette,
  'sound-movement': SoundMovementSilhouette,
};

/**
 * Get silhouette component by practice ID
 */
export function getSilhouetteComponent(practiceId: string): React.FC<SilhouetteProps> {
  return silhouetteMap[practiceId] || StandingMeditationSilhouette;
}
