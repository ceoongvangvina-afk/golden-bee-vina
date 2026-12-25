'use client';

import { useEffect } from 'react';
import { getActiveServiceModules, PROCESS_STEPS } from '@/domain/data/company.data';
import { useSceneState } from '../context/SceneStateContext';
import { SmoothScrollController } from '../scroll/SmoothScrollController';

/**
 * Connects the unified SmoothScrollController to the 60fps 3D & UI refs (zero React re-renders
 * per pixel) and updates discrete chapter indicators ONLY when user-driven scrolling is active.
 */
export function useScrollChoreography(): void {
  const {
    scrollProgressRef,
    scrollVelocityRef,
    stageTimelineRef,
    aboutExplodeRef,
    aboutProgressRef,
    serviceProgressRef,
    processProgressRef,
    scrollControllerRef,
    setActiveChapter,
    selectModule,
    setActiveProcessStep,
  } = useSceneState();

  useEffect(() => {
    const modules = getActiveServiceModules();

    const controller = new SmoothScrollController({
      serviceCount: modules.length,
      processCount: PROCESS_STEPS.length,
      onEvaluate: (result) => {
        // Continuous 60fps 3D camera, spring physics, carousel & gear-crank refs track viewport smoothly.
        scrollProgressRef.current = result.normalizedProgress;
        scrollVelocityRef.current = result.scrollVelocity;
        stageTimelineRef.current = result.timeline;
        aboutExplodeRef.current = result.aboutExplode;
        aboutProgressRef.current = result.aboutProgress;
        processProgressRef.current = result.processProgress;

        // On Desktop, vertical scroll drives Services horizontal orbital progress;
        // on Mobile, the user's native horizontal thumb swipe owns serviceProgressRef directly.
        if (window.innerWidth >= 960) {
          serviceProgressRef.current = result.serviceProgress;
        }

        if (result.isProgrammatic) {
          return;
        }

        setActiveChapter(result.chapter);

        if (window.innerWidth >= 960) {
          if (result.serviceBeatIndex !== null && modules[result.serviceBeatIndex]) {
            selectModule(modules[result.serviceBeatIndex].id);
          }

          if (result.processBeatIndex !== null) {
            setActiveProcessStep(result.processBeatIndex);
          }
        }
      },
    });

    scrollControllerRef.current = controller;

    return () => {
      controller.dispose();
      scrollControllerRef.current = null;
    };
  }, [
    scrollProgressRef,
    scrollVelocityRef,
    stageTimelineRef,
    aboutExplodeRef,
    aboutProgressRef,
    serviceProgressRef,
    processProgressRef,
    scrollControllerRef,
    setActiveChapter,
    selectModule,
    setActiveProcessStep,
  ]);
}
