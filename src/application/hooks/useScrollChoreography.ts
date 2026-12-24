'use client';

import { useEffect, useRef } from 'react';
import { getActiveServiceModules, PROCESS_STEPS } from '@/domain/data/company.data';
import { useSceneState } from '../context/SceneStateContext';
import { SmoothScrollController } from '../scroll/SmoothScrollController';

/**
 * Connects the unified SmoothScrollController to the 3D refs (zero React re-renders per pixel)
 * and updates discrete chapter/service/process UI beats ONLY when user-driven scrolling is active
 * (never fighting programmatic click navigation).
 */
export function useScrollChoreography(): void {
  const {
    scrollProgressRef,
    stageTimelineRef,
    aboutExplodeRef,
    scrollControllerRef,
    setActiveChapter,
    selectModule,
    setActiveProcessStep,
    triggerGearTorqueBoost,
  } = useSceneState();

  const lastProcessStepRef = useRef<0 | 1 | 2>(0);

  useEffect(() => {
    const modules = getActiveServiceModules();

    const controller = new SmoothScrollController({
      serviceCount: modules.length,
      processCount: PROCESS_STEPS.length,
      onEvaluate: (result) => {
        // Continuous 60fps 3D camera & emblem refs always track actual viewport position smoothly.
        scrollProgressRef.current = result.normalizedProgress;
        stageTimelineRef.current = result.timeline;
        aboutExplodeRef.current = result.aboutExplode;

        // While a programmatic click-navigation scroll is in flight, mute intermediate beat flips
        // so cards and 3D targets never whipsaw backward/forward mid-flight.
        if (result.isProgrammatic) {
          return;
        }

        setActiveChapter(result.chapter);

        if (window.innerWidth >= 960) {
          if (result.serviceBeatIndex !== null && modules[result.serviceBeatIndex]) {
            selectModule(modules[result.serviceBeatIndex].id);
          }

          if (result.processBeatIndex !== null) {
            if (result.processBeatIndex !== lastProcessStepRef.current) {
              lastProcessStepRef.current = result.processBeatIndex;
              setActiveProcessStep(result.processBeatIndex);
              triggerGearTorqueBoost();
            }
          }
        }
      },
    });

    scrollControllerRef.current = controller;

    // Mobile vertical card sync (zero scroll-time layout reads).
    const mobileCardObserver = new IntersectionObserver(
      (entries) => {
        if (window.innerWidth >= 960) {
          return;
        }
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          const el = entry.target as HTMLElement;
          const modIdxAttr = el.dataset.serviceBeat;
          if (modIdxAttr !== undefined) {
            const idx = Number(modIdxAttr);
            if (!Number.isNaN(idx) && modules[idx]) {
              selectModule(modules[idx].id);
            }
          }
          const procIdxAttr = el.dataset.processBeat;
          if (procIdxAttr !== undefined) {
            const idx = Number(procIdxAttr);
            if (idx === 0 || idx === 1 || idx === 2) {
              if (idx !== lastProcessStepRef.current) {
                lastProcessStepRef.current = idx;
                setActiveProcessStep(idx);
                triggerGearTorqueBoost();
              }
            }
          }
        }
      },
      { rootMargin: '-30% 0px -42% 0px', threshold: 0.15 }
    );

    document
      .querySelectorAll<HTMLElement>('[data-service-beat], [data-process-beat]')
      .forEach((el) => mobileCardObserver.observe(el));

    return () => {
      mobileCardObserver.disconnect();
      controller.dispose();
      scrollControllerRef.current = null;
    };
  }, [
    scrollProgressRef,
    stageTimelineRef,
    aboutExplodeRef,
    scrollControllerRef,
    setActiveChapter,
    selectModule,
    setActiveProcessStep,
    triggerGearTorqueBoost,
  ]);
}
