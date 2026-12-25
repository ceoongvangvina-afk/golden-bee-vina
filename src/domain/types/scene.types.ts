import type { ServiceModuleId } from './company.types';

export type SceneChapterId = 'hero' | 'about' | 'services' | 'process' | 'contact';

export type EmblemLayerId = 'bee' | 'gear' | 'factory' | null;

export type ContactChannelMode = 'hotline' | 'email' | 'office' | null;

export type ContactRegionId = 'hcm' | 'binh-duong' | 'dong-nai';

export interface SceneStateSnapshot {
  readonly activeChapter: SceneChapterId;
  readonly scrollProgress: number;
  readonly selectedModuleId: ServiceModuleId | null;
  readonly hoveredModuleId: ServiceModuleId | null;
  readonly highlightedEmblemLayer: EmblemLayerId;
  readonly isExplodedView: boolean;
  readonly activeProcessStep: 0 | 1 | 2;
  readonly prefersReducedMotion: boolean;
  readonly pulseSequence: number;
}
