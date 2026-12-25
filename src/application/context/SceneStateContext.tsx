'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { getActiveServiceModules } from '@/domain/data/company.data';
import type { ServiceModuleId } from '@/domain/types/company.types';
import type {
  ContactChannelMode,
  ContactRegionId,
  EmblemLayerId,
  SceneChapterId,
} from '@/domain/types/scene.types';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { SmoothScrollController } from '../scroll/SmoothScrollController';

export interface SceneStateContextValue {
  readonly activeChapter: SceneChapterId;
  readonly scrollProgressRef: MutableRefObject<number>;
  readonly scrollVelocityRef: MutableRefObject<number>;
  readonly stageTimelineRef: MutableRefObject<number>;
  readonly aboutExplodeRef: MutableRefObject<number>;
  readonly aboutProgressRef: MutableRefObject<number>;
  readonly serviceProgressRef: MutableRefObject<number>;
  readonly processProgressRef: MutableRefObject<number>;
  readonly scrollControllerRef: MutableRefObject<SmoothScrollController | null>;
  readonly selectedModuleId: ServiceModuleId | null;
  readonly hoveredModuleId: ServiceModuleId | null;
  readonly highlightedEmblemLayer: EmblemLayerId;
  readonly activeProcessStep: 0 | 1 | 2;
  readonly activeContactChannel: ContactChannelMode;
  readonly activeContactRegion: ContactRegionId;
  readonly prefersReducedMotion: boolean;
  readonly isWebGLAvailable: boolean;
  readonly pulseSequence: number;
  readonly gearBoostSequence: number;
  readonly beaconPingSequence: number;
  readonly setActiveChapter: (chapter: SceneChapterId) => void;
  readonly selectModule: (moduleId: ServiceModuleId | null) => void;
  readonly setHoveredModule: (moduleId: ServiceModuleId | null) => void;
  readonly setHighlightedEmblemLayer: (layer: EmblemLayerId) => void;
  readonly setActiveProcessStep: (step: 0 | 1 | 2) => void;
  readonly setActiveContactChannel: (channel: ContactChannelMode) => void;
  readonly selectContactRegion: (region: ContactRegionId) => void;
  readonly setWebGLAvailable: (available: boolean) => void;
  readonly triggerGoldenPulse: () => void;
  readonly triggerGearTorqueBoost: () => void;
  readonly triggerBeaconPing: () => void;
  readonly navigateToChapter: (chapter: SceneChapterId) => void;
  readonly navigateToServiceModule: (moduleId: ServiceModuleId) => void;
  readonly navigateToProcessStep: (step: 0 | 1 | 2) => void;
}

const SceneStateContext = createContext<SceneStateContextValue | null>(null);

interface SceneStateProviderProps {
  readonly children: ReactNode;
}

export function SceneStateProvider({ children }: SceneStateProviderProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const scrollProgressRef = useRef<number>(0);
  const scrollVelocityRef = useRef<number>(0);
  const stageTimelineRef = useRef<number>(0);
  const aboutExplodeRef = useRef<number>(0);
  const aboutProgressRef = useRef<number>(0);
  const serviceProgressRef = useRef<number>(0);
  const processProgressRef = useRef<number>(0);
  const scrollControllerRef = useRef<SmoothScrollController | null>(null);

  const [activeChapter, setActiveChapterState] = useState<SceneChapterId>('hero');
  const [selectedModuleId, setSelectedModuleId] = useState<ServiceModuleId | null>(
    'industrial-workforce'
  );
  const [hoveredModuleId, setHoveredModuleId] = useState<ServiceModuleId | null>(null);
  const [highlightedEmblemLayer, setHighlightedEmblemLayer] = useState<EmblemLayerId>(null);
  const [activeProcessStep, setActiveProcessStep] = useState<0 | 1 | 2>(0);
  const [activeContactChannel, setActiveContactChannelState] =
    useState<ContactChannelMode>(null);
  const [activeContactRegion, setActiveContactRegion] =
    useState<ContactRegionId>('dong-nai');
  const [isWebGLAvailable, setIsWebGLAvailable] = useState<boolean>(true);
  const [pulseSequence, setPulseSequence] = useState<number>(0);
  const [gearBoostSequence, setGearBoostSequence] = useState<number>(0);
  const [beaconPingSequence, setBeaconPingSequence] = useState<number>(0);

  const setActiveChapter = useCallback((chapter: SceneChapterId) => {
    setActiveChapterState((prev) => (prev === chapter ? prev : chapter));
    if (chapter !== 'services') {
      setHoveredModuleId(null);
    }
    if (chapter !== 'about') {
      setHighlightedEmblemLayer(null);
    }
    if (chapter !== 'contact') {
      setActiveContactChannelState(null);
    }
  }, []);

  const setActiveContactChannel = useCallback((channel: ContactChannelMode) => {
    setActiveContactChannelState((prev) => (prev === channel ? prev : channel));
  }, []);

  const selectContactRegion = useCallback((region: ContactRegionId) => {
    setActiveContactRegion(region);
    setBeaconPingSequence((prev) => prev + 1);
  }, []);

  const selectModule = useCallback((moduleId: ServiceModuleId | null) => {
    setSelectedModuleId((prev) => (prev === moduleId ? prev : moduleId));
  }, []);

  const setHoveredModule = useCallback((moduleId: ServiceModuleId | null) => {
    setHoveredModuleId((prev) => (prev === moduleId ? prev : moduleId));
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

  // Unified conflict-free navigation helpers: update target state + locked smooth rAF scroll.
  const navigateToChapter = useCallback((chapter: SceneChapterId) => {
    setActiveChapterState(chapter);
    setHighlightedEmblemLayer(null);
    const controller = scrollControllerRef.current;
    if (controller) {
      controller.scrollToY(controller.getChapterTargetY(chapter));
    }
  }, []);

  const navigateToServiceModule = useCallback((moduleId: ServiceModuleId) => {
    const modules = getActiveServiceModules();
    const index = modules.findIndex((mod) => mod.id === moduleId);
    if (index < 0) {
      return;
    }
    setActiveChapterState('services');
    setSelectedModuleId(moduleId);
    const maxIdx = Math.max(1, modules.length - 1);
    serviceProgressRef.current = index / maxIdx;
    const controller = scrollControllerRef.current;
    if (controller) {
      controller.scrollToY(controller.getServiceBeatTargetY(index));
    }
  }, []);

  const navigateToProcessStep = useCallback((step: 0 | 1 | 2) => {
    setActiveChapterState('process');
    setActiveProcessStep(step);
    setGearBoostSequence((prev) => prev + 1);
    const controller = scrollControllerRef.current;
    if (controller) {
      controller.scrollToY(controller.getProcessBeatTargetY(step));
    }
  }, []);

  const value = useMemo<SceneStateContextValue>(
    () => ({
      activeChapter,
      scrollProgressRef,
      scrollVelocityRef,
      stageTimelineRef,
      aboutExplodeRef,
      aboutProgressRef,
      serviceProgressRef,
      processProgressRef,
      scrollControllerRef,
      selectedModuleId,
      hoveredModuleId,
      highlightedEmblemLayer,
      activeProcessStep,
      activeContactChannel,
      activeContactRegion,
      prefersReducedMotion,
      isWebGLAvailable,
      pulseSequence,
      gearBoostSequence,
      beaconPingSequence,
      setActiveChapter,
      selectModule,
      setHoveredModule,
      setHighlightedEmblemLayer,
      setActiveProcessStep,
      setActiveContactChannel,
      selectContactRegion,
      setWebGLAvailable,
      triggerGoldenPulse,
      triggerGearTorqueBoost,
      triggerBeaconPing,
      navigateToChapter,
      navigateToServiceModule,
      navigateToProcessStep,
    }),
    [
      activeChapter,
      selectedModuleId,
      hoveredModuleId,
      highlightedEmblemLayer,
      activeProcessStep,
      activeContactChannel,
      activeContactRegion,
      prefersReducedMotion,
      isWebGLAvailable,
      pulseSequence,
      gearBoostSequence,
      beaconPingSequence,
      setActiveChapter,
      selectModule,
      setHoveredModule,
      setActiveContactChannel,
      selectContactRegion,
      setWebGLAvailable,
      triggerGoldenPulse,
      triggerGearTorqueBoost,
      triggerBeaconPing,
      navigateToChapter,
      navigateToServiceModule,
      navigateToProcessStep,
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
