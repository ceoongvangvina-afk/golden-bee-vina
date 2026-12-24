'use client';

import { useEffect } from 'react';
import type { SceneChapterId } from '@/domain/types/scene.types';
import { useSceneState } from '../context/SceneStateContext';

const ORDERED_CHAPTERS: readonly SceneChapterId[] = [
  'hero',
  'about',
  'services',
  'process',
  'contact',
];

/**
 * Synchronizes continuous page scroll progress into a mutable ref (zero React
 * re-renders per scroll frame) while updating the discrete active 3D chapter
 * via viewport intersection.
 */
export function useScrollChoreography(): void {
  const { scrollProgressRef, setActiveChapter } = useSceneState();

  useEffect(() => {
    const updateScrollMetrics = (): void => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = ratio;

      // Determine the chapter closest to the upper-middle focal band (38% viewport height).
      const focalY = window.innerHeight * 0.38;
      let matchedChapter: SceneChapterId = 'hero';

      for (const chapterId of ORDERED_CHAPTERS) {
        const sectionEl =
          document.querySelector<HTMLElement>(`[data-chapter="${chapterId}"]`) ??
          document.getElementById(chapterId);
        if (!sectionEl) {
          continue;
        }
        const rect = sectionEl.getBoundingClientRect();
        if (rect.top <= focalY) {
          matchedChapter = chapterId;
        }
      }

      setActiveChapter(matchedChapter);
    };

    updateScrollMetrics();
    window.addEventListener('scroll', updateScrollMetrics, { passive: true });
    window.addEventListener('resize', updateScrollMetrics, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScrollMetrics);
      window.removeEventListener('resize', updateScrollMetrics);
    };
  }, [scrollProgressRef, setActiveChapter]);
}
