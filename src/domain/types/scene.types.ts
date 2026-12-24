import type { ServiceModuleId } from './company.types';

export type SceneChapterId = 'hero' | 'about' | 'services' | 'process' | 'contact';

export type SceneQualityTier = 'high' | 'eco';

export type EmblemLayerId = 'bee' | 'gear' | 'factory' | null;

export interface SceneStateSnapshot {
  readonly activeChapter: SceneChapterId;
  readonly scrollProgress: number;
  readonly selectedModuleId: ServiceModuleId | null;
  readonly hoveredModuleId: ServiceModuleId | null;
  readonly highlightedEmblemLayer: EmblemLayerId;
  readonly isExplodedView: boolean;
  readonly activeProcessStep: 0 | 1 | 2;
  readonly qualityTier: SceneQualityTier;
  readonly prefersReducedMotion: boolean;
  readonly pulseSequence: number;
}
