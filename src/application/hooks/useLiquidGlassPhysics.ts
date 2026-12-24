'use client';

import { useEffect } from 'react';

const LIQUID_SELECTOR = '[data-liquid-glass="true"]';
const TILT_SELECTOR = '[data-liquid-tilt="true"]';
const REVEAL_SELECTOR = '[data-reveal="pending"]';
const MAX_TILT_DEG = 3.2;

/**
 * Single delegated rAF-batched physics engine for Liquid Glass surfaces:
 * - Cursor specular droplet (--lg-x, --lg-y, --lg-glow)
 * - Subtle 3D magnetic glass tilt (--lg-rx, --lg-ry) on [data-liquid-tilt="true"]
 * - Tactile press depression (--lg-press) and one-shot click ripple wave (DOM safe, no innerHTML)
 * - IntersectionObserver GPU entrance reveal for [data-reveal="pending"]
 * Produces zero React re-renders and disables motion cleanly under prefers-reduced-motion.
 */
export function useLiquidGlassPhysics(): void {
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Reveal Observer (runs even on touch; instantly reveals under reduced motion).
    const revealTargets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    let revealObserver: IntersectionObserver | null = null;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      for (const el of revealTargets) {
        el.setAttribute('data-reveal', 'visible');
      }
    } else if (revealTargets.length > 0) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.setAttribute('data-reveal', 'visible');
              revealObserver?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      for (const el of revealTargets) {
        revealObserver.observe(el);
      }
    }

    if (reducedMotion) {
      return () => {
        revealObserver?.disconnect();
      };
    }

    let activeElement: HTMLElement | null = null;
    let pressedElement: HTMLElement | null = null;
    let rafId: number | null = null;
    let pendingClientX = 0;
    let pendingClientY = 0;
    let pendingTarget: HTMLElement | null = null;

    const resetElement = (el: HTMLElement | null): void => {
      if (!el) {
        return;
      }
      el.style.setProperty('--lg-glow', '0');
      el.style.setProperty('--lg-rx', '0deg');
      el.style.setProperty('--lg-ry', '0deg');
      el.style.setProperty('--lg-press', '1');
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

      const normX = Math.max(0, Math.min(1, (pendingClientX - rect.left) / rect.width));
      const normY = Math.max(0, Math.min(1, (pendingClientY - rect.top) / rect.height));

      activeElement.style.setProperty('--lg-x', `${(normX * 100).toFixed(1)}%`);
      activeElement.style.setProperty('--lg-y', `${(normY * 100).toFixed(1)}%`);
      activeElement.style.setProperty('--lg-glow', '1');

      const isTiltEnabled =
        activeElement.matches(TILT_SELECTOR) &&
        !(activeElement.tagName === 'DETAILS' && activeElement.hasAttribute('open'));

      if (isTiltEnabled) {
        const rotateY = (normX - 0.5) * 2 * MAX_TILT_DEG;
        const rotateX = (0.5 - normY) * 2 * MAX_TILT_DEG;
        activeElement.style.setProperty('--lg-rx', `${rotateX.toFixed(2)}deg`);
        activeElement.style.setProperty('--lg-ry', `${rotateY.toFixed(2)}deg`);
      } else {
        activeElement.style.setProperty('--lg-rx', '0deg');
        activeElement.style.setProperty('--lg-ry', '0deg');
      }
    };

    const spawnRipple = (container: HTMLElement, clientX: number, clientY: number): void => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }

      const wave = document.createElement('span');
      wave.className = 'liquid-ripple-wave';
      wave.setAttribute('aria-hidden', 'true');
      wave.style.left = `${(clientX - rect.left).toFixed(1)}px`;
      wave.style.top = `${(clientY - rect.top).toFixed(1)}px`;
      container.appendChild(wave);

      const cleanup = (): void => {
        wave.remove();
      };
      wave.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 650);
    };

    const handlePointerMove = (event: PointerEvent): void => {
      if (
        event.pointerType === 'touch' ||
        document.documentElement.dataset.scrolling === 'true'
      ) {
        if (activeElement) {
          resetElement(activeElement);
          activeElement = null;
        }
        return;
      }
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(LIQUID_SELECTOR)
          : null;

      pendingTarget = target;
      pendingClientX = event.clientX;
      pendingClientY = event.clientY;

      if (rafId === null) {
        rafId = window.requestAnimationFrame(flushFrame);
      }
    };

    const handlePointerDown = (event: PointerEvent): void => {
      if (event.button !== 0) {
        return;
      }
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(TILT_SELECTOR)
          : null;
      if (!target) {
        return;
      }
      if (target.tagName === 'DETAILS' && target.hasAttribute('open')) {
        return;
      }
      pressedElement = target;
      target.style.setProperty('--lg-press', '0.985');
      spawnRipple(target, event.clientX, event.clientY);
    };

    const handlePointerUp = (): void => {
      if (pressedElement) {
        pressedElement.style.setProperty('--lg-press', '1');
        pressedElement = null;
      }
    };

    const handlePointerLeave = (): void => {
      pendingTarget = null;
      resetElement(activeElement);
      resetElement(pressedElement);
      activeElement = null;
      pressedElement = null;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      revealObserver?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resetElement(activeElement);
      resetElement(pressedElement);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);
}
