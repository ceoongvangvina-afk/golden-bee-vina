'use client';

import { useEffect, useRef, useState } from 'react';
import { useSceneState } from '@/application/context/SceneStateContext';
import type { ThreeStageEngine } from '@/infrastructure/three/ThreeStageEngine';
import { WebGLFallbackHero } from '../molecules/WebGLFallbackHero';
import styles from './ThreeCanvasStage.module.css';

function detectWebGLSupport(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  try {
    const probeCanvas = document.createElement('canvas');
    return Boolean(
      probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl')
    );
  } catch {
    return false;
  }
}

export function ThreeCanvasStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ThreeStageEngine | null>(null);
  const lastPulseRef = useRef<number>(0);
  const lastGearBoostRef = useRef<number>(0);
  const lastBeaconPingRef = useRef<number>(0);

  const {
    activeChapter,
    scrollVelocityRef,
    stageTimelineRef,
    aboutExplodeRef,
    aboutProgressRef,
    serviceProgressRef,
    processProgressRef,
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
    setHoveredModule,
    navigateToServiceModule,
    setWebGLAvailable,
  } = useSceneState();

  const [isReady, setIsReady] = useState<boolean>(false);

  // Lazy-import and mount the pure Three.js engine once in the persistent root layout.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    if (!detectWebGLSupport()) {
      setWebGLAvailable(false);
      return;
    }

    let isCancelled = false;

    void import('@/infrastructure/three/ThreeStageEngine')
      .then(({ ThreeStageEngine: EngineClass }) => {
        if (isCancelled || !canvasRef.current) {
          return;
        }
        try {
          const engine = new EngineClass({
            canvas: canvasRef.current,
            initialState: {
              activeChapter,
              selectedModuleId,
              hoveredModuleId,
              highlightedEmblemLayer,
              activeProcessStep,
              activeContactChannel,
              activeContactRegion,
              prefersReducedMotion,
            },
            getScrollVelocity: () => scrollVelocityRef.current,
            decayScrollVelocity: (factor: number) => {
              scrollVelocityRef.current *= factor;
            },
            getStageTimeline: () => stageTimelineRef.current,
            getAboutExplodeFactor: () => aboutExplodeRef.current,
            getAboutProgress: () => aboutProgressRef.current,
            getServiceProgress: () => serviceProgressRef.current,
            getProcessProgress: () => processProgressRef.current,
            callbacks: {
              onHoverModule: (moduleId) => setHoveredModule(moduleId),
              onSelectModule: (moduleId) => navigateToServiceModule(moduleId),
              onEmblemClick: () => {
                // Visual pulse already fired inside engine; no React re-render required.
              },
              onBeaconClick: () => {
                // Topographic shockwave already fired inside engine; no React re-render required.
              },
            },
            onContextLost: () => {
              setWebGLAvailable(false);
            },
            onReady: () => {
              if (!isCancelled) {
                setIsReady(true);
              }
            },
          });
          engineRef.current = engine;
        } catch {
          setWebGLAvailable(false);
        }
      })
      .catch(() => {
        setWebGLAvailable(false);
      });

    return () => {
      isCancelled = true;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // Intentionally mounted once for persistent WebGL stage across locale route switches.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push discrete React state updates cleanly into the running Three.js engine.
  useEffect(() => {
    engineRef.current?.syncState({
      activeChapter,
      selectedModuleId,
      hoveredModuleId,
      highlightedEmblemLayer,
      activeProcessStep,
      activeContactChannel,
      activeContactRegion,
      prefersReducedMotion,
    });
  }, [
    activeChapter,
    selectedModuleId,
    hoveredModuleId,
    highlightedEmblemLayer,
    activeProcessStep,
    activeContactChannel,
    activeContactRegion,
    prefersReducedMotion,
  ]);

  // Forward UI-initiated golden pulse button clicks into the 3D honeycomb wave.
  useEffect(() => {
    if (pulseSequence > lastPulseRef.current) {
      lastPulseRef.current = pulseSequence;
      engineRef.current?.triggerGoldenPulse();
    }
  }, [pulseSequence]);

  useEffect(() => {
    if (gearBoostSequence > lastGearBoostRef.current) {
      lastGearBoostRef.current = gearBoostSequence;
      engineRef.current?.triggerGearTorqueBoost();
    }
  }, [gearBoostSequence]);

  useEffect(() => {
    if (beaconPingSequence > lastBeaconPingRef.current) {
      lastBeaconPingRef.current = beaconPingSequence;
      engineRef.current?.triggerBeaconPing();
    }
  }, [beaconPingSequence]);

  if (!isWebGLAvailable) {
    return <WebGLFallbackHero />;
  }

  return (
    <div className={styles.stageWrapper} aria-hidden="true">
      <canvas
        ref={canvasRef}
        className={`${styles.canvas} ${isReady ? styles.ready : ''}`}
      />
      <div className={styles.vignette} />
    </div>
  );
}
