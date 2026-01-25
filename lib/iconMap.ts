import { LucideIcon } from 'lucide-react';
import * as SacredIcons from '../components/visualizations/SacredGeometryIcons';
import { IconName } from '../data/toolsData';

/**
 * Type-safe map linking IconNames from toolsData to the Cyber-Sigil components.
 * Cast to unknown then LucideIcon to satisfy the existing type requirements 
 * while using our custom SVG components.
 */
export const iconComponentMap: Record<IconName, LucideIcon> = {
  // === NEW CYBER-SIGILS: Universal ===
  WorldEngine: SacredIcons.WorldEngineIcon as unknown as LucideIcon,
  VectorGate: SacredIcons.VectorGateIcon as unknown as LucideIcon,
  Algorithm: SacredIcons.AlgorithmIcon as unknown as LucideIcon,
  Chronolith: SacredIcons.ChronolithIcon as unknown as LucideIcon,
  Crucible: SacredIcons.CrucibleIcon as unknown as LucideIcon,
  Aegis: SacredIcons.AegisIcon as unknown as LucideIcon,

  // === NEW CYBER-SIGILS: Body ===
  VesselFrame: SacredIcons.VesselFrameIcon as unknown as LucideIcon,
  PulseMatrix: SacredIcons.PulseMatrixIcon as unknown as LucideIcon,
  SenseMandala: SacredIcons.SenseMandalaIcon as unknown as LucideIcon,

  // === NEW CYBER-SIGILS: Mind ===
  SynapseNetwork: SacredIcons.SynapseNetworkIcon as unknown as LucideIcon,
  EngramArchive: SacredIcons.EngramArchiveIcon as unknown as LucideIcon,
  FocusAperture: SacredIcons.FocusApertureIcon as unknown as LucideIcon,

  // === NEW CYBER-SIGILS: Spirit ===
  AscensionFlame: SacredIcons.AscensionFlameIcon as unknown as LucideIcon,
  InfiniteBridge: SacredIcons.InfiniteBridgeIcon as unknown as LucideIcon,

  // === NEW CYBER-SIGILS: Shadow ===
  VoidEclipse: SacredIcons.VoidEclipseIcon as unknown as LucideIcon,
  UmbraFragment: SacredIcons.UmbraFragmentIcon as unknown as LucideIcon,

  // === LEGACY FALLBACKS ===
  // These ensure that if any tool still uses an old name, it renders the 
  // corresponding Cyber-Sigil instead of a generic Lucide icon.
  Heart: SacredIcons.PulseMatrixIcon as unknown as LucideIcon,
  TrendingUp: SacredIcons.ChronolithIcon as unknown as LucideIcon,
  Unlock: SacredIcons.VectorGateIcon as unknown as LucideIcon,
  BrainCircuit: SacredIcons.SynapseNetworkIcon as unknown as LucideIcon,
  Compass: SacredIcons.SenseMandalaIcon as unknown as LucideIcon,
  SearchCode: SacredIcons.AlgorithmIcon as unknown as LucideIcon,
  GitCompareArrows: SacredIcons.CrucibleIcon as unknown as LucideIcon,
  Shuffle: SacredIcons.CrucibleIcon as unknown as LucideIcon,
  Layers: SacredIcons.EngramArchiveIcon as unknown as LucideIcon,
  Target: SacredIcons.FocusApertureIcon as unknown as LucideIcon,
  RefreshCw: SacredIcons.CrucibleIcon as unknown as LucideIcon,
  GraduationCap: SacredIcons.EngramArchiveIcon as unknown as LucideIcon,
  Zap: SacredIcons.AscensionFlameIcon as unknown as LucideIcon,
  Signpost: SacredIcons.VectorGateIcon as unknown as LucideIcon,
  Shield: SacredIcons.AegisIcon as unknown as LucideIcon,
  Brain: SacredIcons.SynapseNetworkIcon as unknown as LucideIcon,
  Microscope: SacredIcons.AlgorithmIcon as unknown as LucideIcon,
};

/**
 * Helper function to retrieve the icon component.
 */
export function getIconComponent(iconName: IconName): LucideIcon | null {
  return iconComponentMap[iconName] || null;
}
