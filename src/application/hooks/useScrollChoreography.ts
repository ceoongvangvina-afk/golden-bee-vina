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
 * Tracks active 3D chapters via IntersectionObserver (zero per-scroll getBoundingClientRect
 * layout thrashing) and updates continuous normalized scroll progress inside a single
 * rAF-throttled passive scroll listener.
 */
export function useScrollChoreography(): void {
  const { scrollProgressRef, setActiveChapter } = useSceneState();

  useEffect(() => {
    const chapterElements: { id: SceneChapterId; el: HTMLElement }[] = [];
    for (const id of ORDERED_CHAPTERS) {
      const el =
        document.querySelector<HTMLElement>(`[data-chapter="${id}"]`) ??
        document.getElementById(id);
      if (el) {
        chapterElements.push({ id, el });
      }
    }

    const visibleRatios = new Map<SceneChapterId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const matched = chapterElements.find((item) => item.el === entry.target);
          if (!matched) {
            continue;
          }
          visibleRatios.set(
            matched.id,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        }

        let bestChapter: SceneChapterId | null = null;
        let bestRatio = 0;
        for (const id of ORDERED_CHAPTERS) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestChapter = id;
          }
        }

        if (bestChapter) {
          setActiveChapter(bestChapter);
        }
      },
      {
        rootMargin: '-28% 0px -36% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      }
    );

    for (const item of chapterElements) {
      observer.observe(item.el);
    }

    let rafId: number | null = null;
    const updateScrollRatio = (): void => {
      rafId = null;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const handleScroll = (): void => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScrollRatio);
      }
    };

    updateScrollRatio();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScroll);
    };
  }, [scrollProgressRef, setActiveChapter]);
}
