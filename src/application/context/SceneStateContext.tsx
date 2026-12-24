'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import type { ServiceModuleId } from '@/domain/types/company.types';
import type {
  EmblemLayerId,
  SceneChapterId,
  SceneQualityTier,
} from '@/domain/types/scene.types';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export interface SceneStateContextValue {
  readonly activeChapter: SceneChapterId;
  readonly scrollProgressRef: MutableRefObject<number>;
  readonly selectedModuleId: ServiceModuleId | null;
  readonly hoveredModuleId: ServiceModuleId | null;
  readonly highlightedEmblemLayer: EmblemLayerId;
  readonly isExplodedView: boolean;
  readonly activeProcessStep: 0 | 1 | 2;
  readonly qualityTier: SceneQualityTier;
  readonly prefersReducedMotion: boolean;
  readonly isWebGLAvailable: boolean;
  readonly pulseSequence: number;
  readonly gearBoostSequence: number;
  readonly beaconPingSequence: number;
  readonly setActiveChapter: (chapter: SceneChapterId) => void;
  readonly selectModule: (moduleId: ServiceModuleId | null) => void;
  readonly setHoveredModule: (moduleId: ServiceModuleId | null) => void;
  readonly setHighlightedEmblemLayer: (layer: EmblemLayerId) => void;
  readonly toggleExplodedView: () => void;
  readonly setExplodedView: (exploded: boolean) => void;
  readonly setActiveProcessStep: (step: 0 | 1 | 2) => void;
  readonly toggleQualityTier: () => void;
  readonly setWebGLAvailable: (available: boolean) => void;
  readonly triggerGoldenPulse: () => void;
  readonly triggerGearTorqueBoost: () => void;
  readonly triggerBeaconPing: () => void;
}

const SceneStateContext = createContext<SceneStateContextValue | null>(null);

interface SceneStateProviderProps {
  readonly children: ReactNode;
}

export function SceneStateProvider({ children }: SceneStateProviderProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const scrollProgressRef = useRef<number>(0);

  const [activeChapter, setActiveChapterState] = useState<SceneChapterId>('hero');
  const [selectedModuleId, setSelectedModuleId] = useState<ServiceModuleId | null>(null);
  const [hoveredModuleId, setHoveredModuleId] = useState<ServiceModuleId | null>(null);
  const [highlightedEmblemLayer, setHighlightedEmblemLayer] = useState<EmblemLayerId>(null);
  const [isExplodedView, setIsExplodedView] = useState<boolean>(false);
  const [activeProcessStep, setActiveProcessStep] = useState<0 | 1 | 2>(0);
  const [qualityTier, setQualityTier] = useState<SceneQualityTier>('high');
  const [isWebGLAvailable, setIsWebGLAvailable] = useState<boolean>(true);
  const [pulseSequence, setPulseSequence] = useState<number>(0);
  const [gearBoostSequence, setGearBoostSequence] = useState<number>(0);
  const [beaconPingSequence, setBeaconPingSequence] = useState<number>(0);

  // Automatically select balanced Eco mode on narrow touch screens for sustained 60fps.
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setQualityTier('eco');
    }
  }, []);

  const setActiveChapter = useCallback((chapter: SceneChapterId) => {
    setActiveChapterState((prev) => {
      if (prev === chapter) {
        return prev;
      }
      return chapter;
    });
    if (chapter === 'about') {
      setIsExplodedView(true);
    } else if (chapter === 'hero') {
      setIsExplodedView(false);
    }
    if (chapter !== 'services') {
      setSelectedModuleId(null);
      setHoveredModuleId(null);
    }
  }, []);

  const selectModule = useCallback((moduleId: ServiceModuleId | null) => {
    setSelectedModuleId(moduleId);
  }, []);

  const setHoveredModule = useCallback((moduleId: ServiceModuleId | null) => {
    setHoveredModuleId(moduleId);
  }, []);

  const toggleExplodedView = useCallback(() => {
    setIsExplodedView((prev) => !prev);
  }, []);

  const setExplodedView = useCallback((exploded: boolean) => {
    setIsExplodedView(exploded);
  }, []);

  const toggleQualityTier = useCallback(() => {
    setQualityTier((prev) => (prev === 'high' ? 'eco' : 'high'));
  }, []);

  const setWebGLAvailable = useCallback((available: boolean) => {
    setIsWebGLAvailable(available);
  }, []);

  const triggerGoldenPulse = useCallback(() => {
    setPulseSequence((prev) => prev + 1);
  }, []);

  const triggerGearTorqueBoost = useCallback(() => {
    setGearBoostSequence((prev) => prev + 1);
  }, []);

  const triggerBeaconPing = useCallback(() => {
    setBeaconPingSequence((prev) => prev + 1);
  }, []);

  const value = useMemo<SceneStateContextValue>(
    () => ({
      activeChapter,
      scrollProgressRef,
      selectedModuleId,
      hoveredModuleId,
      highlightedEmblemLayer,
      isExplodedView,
      activeProcessStep,
      qualityTier,
      prefersReducedMotion,
      isWebGLAvailable,
      pulseSequence,
      gearBoostSequence,
      beaconPingSequence,
      setActiveChapter,
      selectModule,
      setHoveredModule,
      setHighlightedEmblemLayer,
      toggleExplodedView,
      setExplodedView,
      setActiveProcessStep,
      toggleQualityTier,
      setWebGLAvailable,
      triggerGoldenPulse,
      triggerGearTorqueBoost,
      triggerBeaconPing,
    }),
    [
      activeChapter,
      selectedModuleId,
      hoveredModuleId,
      highlightedEmblemLayer,
      isExplodedView,
      activeProcessStep,
      qualityTier,
      prefersReducedMotion,
      isWebGLAvailable,
      pulseSequence,
      gearBoostSequence,
      beaconPingSequence,
      setActiveChapter,
      selectModule,
      setHoveredModule,
      toggleExplodedView,
      setExplodedView,
      toggleQualityTier,
      setWebGLAvailable,
      triggerGoldenPulse,
      triggerGearTorqueBoost,
      triggerBeaconPing,
    ]
  );

  return <SceneStateContext.Provider value={value}>{children}</SceneStateContext.Provider>;
}

export function useSceneState(): SceneStateContextValue {
  const ctx = useContext(SceneStateContext);
  if (!ctx) {
    throw new Error('useSceneState must be used inside SceneStateProvider.');
  }
  return ctx;
}
