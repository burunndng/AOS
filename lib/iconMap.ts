import type {
  Heart as HeartIcon,
  TrendingUp as TrendingUpIcon,
  Unlock as UnlockIcon,
  BrainCircuit as BrainCircuitIcon,
  Compass as CompassIcon,
  SearchCode as SearchCodeIcon,
  GitCompareArrows as GitCompareArrowsIcon,
  Shuffle as ShuffleIcon,
  Layers as LayersIcon,
  Target as TargetIcon,
  RefreshCw as RefreshCwIcon,
  GraduationCap as GraduationCapIcon,
  Zap as ZapIcon,
  Signpost as SignpostIcon,
  Shield as ShieldIcon,
  Brain as BrainIcon,
  Microscope as MicroscopeIcon,
  LucideIcon
} from 'lucide-react';
import {
  Heart,
  TrendingUp,
  Unlock,
  BrainCircuit,
  Compass,
  SearchCode,
  GitCompareArrows,
  Shuffle,
  Layers,
  Target,
  RefreshCw,
  GraduationCap,
  Zap,
  Signpost,
  Shield,
  Brain,
  Microscope
} from 'lucide-react';
import { IconName } from '../data/toolsData';

export const iconComponentMap: Record<IconName, LucideIcon> = {
  Heart: Heart as LucideIcon,
  TrendingUp: TrendingUp as LucideIcon,
  Unlock: Unlock as LucideIcon,
  BrainCircuit: BrainCircuit as LucideIcon,
  Compass: Compass as LucideIcon,
  SearchCode: SearchCode as LucideIcon,
  GitCompareArrows: GitCompareArrows as LucideIcon,
  Shuffle: Shuffle as LucideIcon,
  Layers: Layers as LucideIcon,
  Target: Target as LucideIcon,
  RefreshCw: RefreshCw as LucideIcon,
  GraduationCap: GraduationCap as LucideIcon,
  Zap: Zap as LucideIcon,
  Signpost: Signpost as LucideIcon,
  Shield: Shield as LucideIcon,
  Brain: Brain as LucideIcon,
  Microscope: Microscope as LucideIcon
};

export function getIconComponent(iconName: IconName): LucideIcon | null {
  return iconComponentMap[iconName] || null;
}
