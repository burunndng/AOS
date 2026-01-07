import React, { useId } from 'react';

interface IconProps {
    size?: number | string;
    className?: string;
    strokeWidth?: number;
    style?: React.CSSProperties;
}

// The Wrapper: Uses currentColor for reliable rendering across all contexts.
// The gradient is applied via CSS filter for glow effect when active.
const SacredIconWrapper: React.FC<IconProps & { children: React.ReactNode }> = ({
    size = 24,
    className = "",
    strokeWidth = 1.5,
    style,
    children
}) => {
    // Generate unique ID to avoid collisions when multiple icons render
    const uniqueId = useId();
    const gradientId = `sacred-grad-${uniqueId}`;

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            style={style}
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <defs>
                {/* Unique gradient ID per instance to avoid collisions */}
                <linearGradient id={gradientId} x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#c084fc" /> {/* Purple-400 - brighter for visibility */}
                    <stop offset="100%" stopColor="#fbbf24" /> {/* Amber-400 - brighter */}
                </linearGradient>
            </defs>
            {children}
        </svg>
    );
};

// --- 5 PRIMARY MOBILE NAV ICONS ---

export const VesicaPiscisIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="9" cy="12" r="7" />
        <circle cx="15" cy="12" r="7" />
        <circle cx="12" cy="12" r="2" opacity="0.5" />
    </SacredIconWrapper>
);

export const SquaredCircleIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="12" r="8" />
        <rect x="5" y="5" width="14" height="14" rx="1" opacity="0.6" />
        <path d="M12 4V20 M4 12H20" opacity="0.3" />
    </SacredIconWrapper>
);

export const MetatronsCubeIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z" />
        <path d="M12 22V12 M20.66 7L12 12 M3.34 7L12 12" opacity="0.7" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="12" cy="2" r="1" />
        <circle cx="20.66" cy="7" r="1" />
        <circle cx="20.66" cy="17" r="1" />
        <circle cx="12" cy="22" r="1" />
        <circle cx="3.34" cy="17" r="1" />
        <circle cx="3.34" cy="7" r="1" />
    </SacredIconWrapper>
);

export const EyeOfHorusIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M2 12C2 12 6 5 12 5C18 5 22 12 22 12C22 12 18 19 12 19C6 19 2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 19V22 M12 22L16 22" />
        <path d="M22 12C20 12 18 14 16 16" opacity="0.6" />
    </SacredIconWrapper>
);

export const TreeOfLifeIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="3" r="1.5" />
        <circle cx="12" cy="21" r="1.5" />
        <circle cx="12" cy="12" r="1.5" />
        <circle cx="7" cy="7" r="1.5" />
        <circle cx="17" cy="7" r="1.5" />
        <circle cx="7" cy="17" r="1.5" />
        <circle cx="17" cy="17" r="1.5" />
        <path d="M12 4.5V20" opacity="0.5" />
        <path d="M7 8.5V15.5" opacity="0.5" />
        <path d="M17 8.5V15.5" opacity="0.5" />
        <path d="M7 7H17 M7 17H17" opacity="0.5" />
    </SacredIconWrapper>
);

// --- SIDEBAR / GROUP ICONS ---

export const LabyrinthIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 21 C6 21 2 16 2 12 C2 6 8 3 12 3 C17 3 20 7 20 12 C20 15 18 17 15 17 C11 17 9 14 9 12 C9 9 11 8 12 8 C14 8 15 10 15 12" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </SacredIconWrapper>
);

export const SolarWheelIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3V9 M12 15V21 M3 12H9 M15 12H21" />
        <path d="M5.6 5.6L9.2 9.2 M14.8 14.8L18.4 18.4" opacity="0.6" />
        <path d="M18.4 5.6L14.8 9.2 M9.2 14.8L5.6 18.4" opacity="0.6" />
    </SacredIconWrapper>
);

export const OctagramIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 2L14.5 9.5H22L16 14.5L18.5 22L12 17L5.5 22L8 14.5L2 9.5H9.5L12 2Z" />
        <circle cx="12" cy="12" r="2" />
    </SacredIconWrapper>
);

export const TriquetraIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 4C14 8 20 9 20 14C20 19 15 20 12 17C9 20 4 19 4 14C4 9 10 8 12 4Z" />
        <circle cx="12" cy="12.5" r="6" opacity="0.5" />
    </SacredIconWrapper>
);

export const CompassRoseIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z" />
        <circle cx="12" cy="12" r="2" />
    </SacredIconWrapper>
);

export const IcosahedronIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 2L4 7V17L12 22L20 17V7L12 2Z" />
        <path d="M4 7L20 7L12 22L4 7Z" opacity="0.7" />
        <path d="M12 2V22" opacity="0.4" />
    </SacredIconWrapper>
);

export const TetrahedronIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 2L3 20H21L12 2Z" />
        <path d="M12 2L12 14L3 20" opacity="0.6" />
        <path d="M12 14L21 20" opacity="0.6" />
    </SacredIconWrapper>
);

export const MerkabaNavIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 2L3 16H21L12 2Z" />
        <path d="M12 22L21 8H3L12 22Z" opacity="0.7" />
    </SacredIconWrapper>
);

export const TorusIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <ellipse cx="12" cy="12" rx="10" ry="5" />
        <ellipse cx="12" cy="12" rx="5" ry="10" />
        <circle cx="12" cy="12" r="3" />
    </SacredIconWrapper>
);

export const PentacleIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 3L15 11H21L16 15L18 21L12 17L6 21L8 15L3 11H9L12 3Z" />
    </SacredIconWrapper>
);

export const QuaternityIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3V21 M3 12H21" />
        <rect x="7.5" y="7.5" width="9" height="9" transform="rotate(45 12 12)" opacity="0.6" />
    </SacredIconWrapper>
);

export const AnkhIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 10C15 10 17 8 17 5C17 2 12 2 12 2C12 2 7 2 7 5C7 8 9 10 12 10Z" />
        <path d="M12 10V22" />
        <path d="M6 14H18" />
    </SacredIconWrapper>
);

export const EndlessKnotIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 4V20 M16 4V20 M4 8H20 M4 16H20" opacity="0.5" />
        <path d="M8 8H16V16H8V8Z" />
    </SacredIconWrapper>
);

export const HendecagramIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2V6 M12 18V22 M2 12H6 M18 12H22" />
        <path d="M5 5L8 8 M16 16L19 19 M5 19L8 16 M16 8L19 5" />
    </SacredIconWrapper>
);

export const MandalaIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="12" r="9" opacity="0.3" />
        <circle cx="12" cy="12" r="5" />
        <path d="M12 2V22 M2 12H22" opacity="0.5" />
        <circle cx="12" cy="7" r="2" />
        <circle cx="12" cy="17" r="2" />
        <circle cx="7" cy="12" r="2" />
        <circle cx="17" cy="12" r="2" />
    </SacredIconWrapper>
);

export const SeedOfLifeIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 6A4 4 0 0 1 12 18A4 4 0 0 1 12 6" opacity="0.6" />
        <path d="M6 9A4 4 0 0 1 18 9" opacity="0.6" />
        <path d="M6 15A4 4 0 0 1 18 15" opacity="0.6" />
    </SacredIconWrapper>
);

export const FlowerOfLifeIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2C17 2 22 12 22 12C22 12 17 22 12 22C7 22 2 12 2 12C2 12 7 2 12 2Z" />
        <path d="M12 2V22" opacity="0.5" />
        <path d="M2 12H22" opacity="0.5" />
        <circle cx="12" cy="12" r="3" />
    </SacredIconWrapper>
);

export const NetworkNodesIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <circle cx="12" cy="12" r="3" opacity="0.5" />
        <circle cx="5" cy="5" r="2" />
        <circle cx="19" cy="5" r="2" />
        <circle cx="5" cy="19" r="2" />
        <circle cx="19" cy="19" r="2" />
        <line x1="7" y1="6" x2="10" y2="10" opacity="0.5" />
        <line x1="17" y1="6" x2="14" y2="10" opacity="0.5" />
        <line x1="7" y1="18" x2="10" y2="14" opacity="0.5" />
        <line x1="17" y1="18" x2="14" y2="14" opacity="0.5" />
    </SacredIconWrapper>
);

export const ScrollIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M6 3 Q2 3 2 6 L2 18 Q2 21 6 21" />
        <path d="M6 3 L18 3 Q22 3 22 6 L22 15 Q22 18 18 18 L9 18" />
        <path d="M6 21 L6 18 Q6 15 9 15 L9 18 Q9 21 6 21" />
        <line x1="8" y1="8" x2="18" y2="8" opacity="0.5" />
        <line x1="8" y1="12" x2="16" y2="12" opacity="0.5" />
    </SacredIconWrapper>
);

export const GrowthSpiralIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <path d="M12 22V14 Q8 10 12 6 Q16 2 20 6" />
        <circle cx="12" cy="6" r="2" />
        <path d="M8 18Q5 16 3 18" opacity="0.5" />
        <path d="M16 18Q19 16 21 18" opacity="0.5" />
    </SacredIconWrapper>
);

export const SealedDocumentIcon: React.FC<IconProps> = (props) => (
    <SacredIconWrapper {...props}>
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <line x1="8" y1="7" x2="16" y2="7" opacity="0.5" />
        <line x1="8" y1="10" x2="14" y2="10" opacity="0.5" />
        <circle cx="12" cy="16" r="3" />
    </SacredIconWrapper>
);
