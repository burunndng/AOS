import { LucideIcon } from 'lucide-react';
import { IconName } from '../data/toolsData';

// Import the new Cyber-Sigil components
import * as SacredIcons from '../components/visualizations/SacredGeometryIcons';

/**
 * Mapping of IconNames to the custom Cyber-Sigil components.
 */
export const iconComponentMap: Record<IconName, any> = {
  // --- NEW CYBER-SIGILS ---
  WorldEngine: SacredIcons.WorldEngineIcon,
  VectorGate: SacredIcons.VectorGateIcon,
  Algorithm: SacredIcons.AlgorithmIcon,
  Chronolith: SacredIcons.ChronolithIcon,
  Crucible: SacredIcons.CrucibleIcon,
  Aegis: SacredIcons.AegisIcon,
  VesselFrame: SacredIcons.VesselFrameIcon,
  PulseMatrix: SacredIcons.PulseMatrixIcon,
  SenseMandala: SacredIcons.SenseMandalaIcon,
  SynapseNetwork: SacredIcons.SynapseNetworkIcon,
  EngramArchive: SacredIcons.EngramArchiveIcon,
  FocusAperture: SacredIcons.FocusApertureIcon,
  AscensionFlame: SacredIcons.AscensionFlameIcon,
  InfiniteBridge: SacredIcons.InfiniteBridgeIcon,
  VoidEclipse: SacredIcons.VoidEclipseIcon,
  UmbraFragment: SacredIcons.UmbraFragmentIcon,

  // --- LEGACY FALLBACKS (Redirects old Lucide names to New Icons) ---
  Heart: SacredIcons.PulseMatrixIcon,
  TrendingUp: SacredIcons.ChronolithIcon,
  Unlock: SacredIcons.VectorGateIcon,
  BrainCircuit: SacredIcons.SynapseNetworkIcon,
  Compass: SacredIcons.SenseMandalaIcon,
  SearchCode: SacredIcons.AlgorithmIcon,
  GitCompareArrows: SacredIcons.CrucibleIcon,
  Shuffle: SacredIcons.CrucibleIcon,
  Layers: SacredIcons.EngramArchiveIcon,
  Target: SacredIcons.FocusApertureIcon,
  RefreshCw: SacredIcons.CrucibleIcon,
  GraduationCap: SacredIcons.EngramArchiveIcon,
  Zap: SacredIcons.AscensionFlameIcon,
  Signpost: SacredIcons.VectorGateIcon,
  Shield: SacredIcons.AegisIcon,
  Brain: SacredIcons.SynapseNetworkIcon,
  Microscope: SacredIcons.AlgorithmIcon,
};

export function getIconComponent(iconName: IconName): LucideIcon | null {
  // We return the component from our map. The 'any' cast is to bypass 
  // Lucide's strict internal type requirements while keeping functionality.
  return (iconComponentMap[iconName] as any) || null;
}
