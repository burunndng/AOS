import React from 'react';

interface IconProps {
    size?: number;
    className?: string;
    style?: React.CSSProperties;
}

// Vesica Piscis - Home/Dashboard (womb of creation)
export const VesicaPiscisIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <defs>
            <linearGradient id="navGradPurple" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.7" />
            </linearGradient>
        </defs>
        <circle cx="9" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
        <circle cx="15" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
    </svg>
);

// Squared Circle - Practice Hub (materializing spirit)
export const SquaredCircleIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <rect x="5" y="5" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
    </svg>
);

// Metatron's Cube simplified - Tools
export const MetatronsCubeIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <line x1="12" y1="2" x2="12" y2="22" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="3" y1="7" x2="21" y2="17" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="21" y1="7" x2="3" y2="17" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
    </svg>
);

// Eye of Horus - Insights (illuminated seeing)
export const EyeOfHorusIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <ellipse cx="12" cy="11" rx="9" ry="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="11" r="2.5" fill="currentColor" opacity="0.8" />
        <path d="M12 16 L12 21 M12 21 L9 19" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M3 11 Q1 14 3 16" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
    </svg>
);

// Tree of Life simplified - Learn Hub
export const TreeOfLifeIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <circle cx="12" cy="3" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="7" cy="8" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="17" cy="8" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="12" cy="12" r="2" fill="currentColor" opacity="0.6" />
        <circle cx="7" cy="16" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="17" cy="16" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="12" cy="21" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <line x1="12" y1="5" x2="12" y2="10" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="12" y1="14" x2="12" y2="19" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="9" y1="8" x2="10" y2="11" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="15" y1="8" x2="14" y2="11" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
    </svg>
);

// Labyrinth spiral - The Journey
export const LabyrinthIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <path
            d="M12 21 C6 21 2 16 2 12 C2 6 8 3 12 3 C17 3 20 7 20 12 C20 15 18 17 15 17 C11 17 9 14 9 12 C9 9 11 8 12 8 C14 8 15 10 15 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
);

// Octagram (8-pointed star) - Quiz
export const OctagramIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <polygon
            points="12,1 14,9 22,9 16,14 18,22 12,17 6,22 8,14 2,9 10,9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
        />
    </svg>
);

// Celtic Triquetra - Daily Tracker
export const TriquetraIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <path
            d="M12 4 Q18 8 12 14 Q6 8 12 4 M12 14 Q6 20 12 20 Q18 20 12 14 M12 14 Q18 8 18 14 Q18 20 12 14 M12 14 Q6 8 6 14 Q6 20 12 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="2" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
);

// Solar Wheel - Streaks
export const SolarWheelIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <line x1="12" y1="3" x2="12" y2="9" stroke="currentColor" strokeWidth="1" />
        <line x1="12" y1="15" x2="12" y2="21" stroke="currentColor" strokeWidth="1" />
        <line x1="3" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="1" />
        <line x1="15" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="1" />
        <line x1="5.6" y1="5.6" x2="9.2" y2="9.2" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
        <line x1="14.8" y1="14.8" x2="18.4" y2="18.4" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
        <line x1="18.4" y1="5.6" x2="14.8" y2="9.2" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
        <line x1="9.2" y1="14.8" x2="5.6" y2="18.4" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
    </svg>
);

// Compass Rose - Browse Practices
export const CompassRoseIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <polygon points="12,2 14,10 12,8 10,10" fill="currentColor" opacity="0.8" />
        <polygon points="12,22 14,14 12,16 10,14" fill="none" stroke="currentColor" strokeWidth="1" />
        <polygon points="2,12 10,14 8,12 10,10" fill="none" stroke="currentColor" strokeWidth="1" />
        <polygon points="22,12 14,14 16,12 14,10" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="12" cy="12" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
);

// Icosahedron (Air element) - Mind Tools
export const IcosahedronIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <polygon points="12,2 22,8 22,16 12,22 2,16 2,8" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <line x1="12" y1="2" x2="12" y2="22" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
        <line x1="2" y1="8" x2="22" y2="16" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
        <line x1="22" y1="8" x2="2" y2="16" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
    </svg>
);

// Tetrahedron (Fire) - Body Tools  
export const TetrahedronIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <polygon points="12,2 22,20 2,20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="12" y1="2" x2="12" y2="20" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="2" y1="20" x2="17" y2="11" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="22" y1="20" x2="7" y2="11" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
    </svg>
);

// Merkaba - Spirit Tools
export const MerkabaNavIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <polygon points="12,2 22,18 2,18" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <polygon points="12,22 2,6 22,6" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.6" />
        <circle cx="12" cy="12" r="2" fill="currentColor" opacity="0.5" />
    </svg>
);

// Torus/Ouroboros - Shadow Tools
export const TorusIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <ellipse cx="12" cy="12" rx="9" ry="5" fill="none" stroke="currentColor" strokeWidth="1.2" transform="rotate(0 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="5" fill="none" stroke="currentColor" strokeWidth="1.2" transform="rotate(60 12 12)" opacity="0.6" />
        <ellipse cx="12" cy="12" rx="9" ry="5" fill="none" stroke="currentColor" strokeWidth="1.2" transform="rotate(120 12 12)" opacity="0.4" />
        <circle cx="12" cy="12" r="2" fill="currentColor" opacity="0.6" />
    </svg>
);

// Pentacle - Sensemaking Lab
export const PentacleIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
        <polygon
            points="12,2 14.5,9 22,9 16,14 18.5,22 12,17 5.5,22 8,14 2,9 9.5,9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
        />
    </svg>
);

// Quaternity (4 circles) - AQAL Report
export const QuaternityIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="16" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="8" cy="16" r="5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="16" cy="16" r="5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
);

// Ankh - Insight Journal
export const AnkhIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <ellipse cx="12" cy="7" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <line x1="12" y1="12" x2="12" y2="22" stroke="currentColor" strokeWidth="1.5" />
        <line x1="6" y1="16" x2="18" y2="16" stroke="currentColor" strokeWidth="1.5" />
    </svg>
);

// Endless Knot - Framework Encyclopedia
export const EndlessKnotIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <path
            d="M6,6 L12,3 L18,6 L18,12 L21,12 L18,18 L12,21 L6,18 L3,12 L6,12 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
        />
        <path
            d="M9,9 L15,9 L15,15 L9,15 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.6"
        />
    </svg>
);

// Hendecagram (11-star) - Integral Theory
export const HendecagramIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <polygon
            points="12,1 13.8,8.5 21,6 16,11 22,14 14.5,14.5 15,22 12,16 9,22 9.5,14.5 2,14 8,11 3,6 10.2,8.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
        />
    </svg>
);

// Four-fold Mandala - AQAL Explorer
export const MandalaIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
        <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <line x1="12" y1="2" x2="12" y2="22" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <circle cx="12" cy="6" r="2" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="12" cy="18" r="2" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="6" cy="12" r="2" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="18" cy="12" r="2" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
);

// Seed of Life - Library
export const SeedOfLifeIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="12" cy="6" r="4" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <circle cx="17" cy="9" r="4" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <circle cx="17" cy="15" r="4" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <circle cx="12" cy="18" r="4" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <circle cx="7" cy="15" r="4" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <circle cx="7" cy="9" r="4" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
    </svg>
);

// Flower of Life - Outro/Globe
export const FlowerOfLifeIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.3" />
        <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="12" cy="7" r="3" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
        <circle cx="16.3" cy="9.5" r="3" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
        <circle cx="16.3" cy="14.5" r="3" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
        <circle cx="12" cy="17" r="3" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
        <circle cx="7.7" cy="14.5" r="3" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
        <circle cx="7.7" cy="9.5" r="3" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
    </svg>
);

// History scroll - Integral History
export const ScrollIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <path d="M6 3 Q2 3 2 6 L2 18 Q2 21 6 21" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 3 L18 3 Q22 3 22 6 L22 15 Q22 18 18 18 L9 18" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 21 L6 18 Q6 15 9 15 L9 18 Q9 21 6 21" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <line x1="8" y1="8" x2="18" y2="8" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
    </svg>
);

// Network nodes - Metamodern Bridge
export const NetworkNodesIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.6" />
        <circle cx="5" cy="5" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="19" cy="5" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="5" cy="19" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="19" cy="19" r="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <line x1="7" y1="6" x2="10" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.6" />
        <line x1="17" y1="6" x2="14" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.6" />
        <line x1="7" y1="18" x2="10" y2="14" stroke="currentColor" strokeWidth="1" opacity="0.6" />
        <line x1="17" y1="18" x2="14" y2="14" stroke="currentColor" strokeWidth="1" opacity="0.6" />
    </svg>
);

// Sprout/Growth spiral - Practice Ecology
export const GrowthSpiralIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <path
            d="M12 22 C12 22 12 14 12 14 Q8 10 12 6 Q16 2 20 6 Q24 10 20 14 Q16 18 12 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
        />
        <circle cx="12" cy="6" r="2" fill="currentColor" opacity="0.6" />
        <path d="M9 18 Q6 16 4 18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <path d="M15 18 Q18 16 20 18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
);

// Document with seal - Print Report
export const SealedDocumentIcon: React.FC<IconProps> = ({ size = 24, className = '', style }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
        <rect x="4" y="2" width="16" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <line x1="8" y1="7" x2="16" y2="7" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <line x1="8" y1="10" x2="14" y2="10" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        <circle cx="12" cy="16" r="3" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <polygon points="12,14 13,15.5 12,15 11,15.5" fill="currentColor" opacity="0.8" />
    </svg>
);
