'use client';

import { useEffect } from 'react';

const LIQUID_SELECTOR = '[data-liquid-glass="true"]';

/**
 * Lightweight delegated pointer tracker that updates CSS variables (--lg-x, --lg-y, --lg-glow)
 * on the currently hovered Liquid Glass container at most once per animation frame
 * with zero React re-renders. Automatically disabled when prefers-reduced-motion is active.
 */
export function useLiquidGlassPointer(): void {
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return;
    }

    let activeElement: HTMLElement | null = null;
    let rafId: number | null = null;
    let pendingClientX = 0;
    let pendingClientY = 0;
    let pendingTarget: HTMLElement | null = null;

    const resetElement = (el: HTMLElement | null): void => {
      if (!el) {
        return;
      }
      el.style.setProperty('--lg-glow', '0');
    };

    const flushFrame = (): void => {
      rafId = null;

      if (pendingTarget !== activeElement) {
        resetElement(activeElement);
        activeElement = pendingTarget;
      }

      if (!activeElement) {
        return;
      }

      const rect = activeElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }

      const xPct = Math.max(0, Math.min(100, ((pendingClientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(0, Math.min(100, ((pendingClientY - rect.top) / rect.height) * 100));

      activeElement.style.setProperty('--lg-x', `${xPct.toFixed(1)}%`);
      activeElement.style.setProperty('--lg-y', `${yPct.toFixed(1)}%`);
      activeElement.style.setProperty('--lg-glow', '1');
    };

    const handlePointerMove = (event: PointerEvent): void => {
      if (event.pointerType === 'touch') {
        return;
      }
      const target = event.target instanceof Element
        ? event.target.closest<HTMLElement>(LIQUID_SELECTOR)
        : null;

      pendingTarget = target;
      pendingClientX = event.clientX;
      pendingClientY = event.clientY;

      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushFrame);
      }
    };

    const handlePointerLeave = (): void => {
      pendingTarget = null;
      resetElement(activeElement);
      activeElement = null;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resetElement(activeElement);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);
}
