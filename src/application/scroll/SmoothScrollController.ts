import type { SceneChapterId } from '@/domain/types/scene.types';

export interface SectionMetric {
  readonly id: SceneChapterId;
  readonly top: number;
  readonly height: number;
}

export interface ScrollEvaluation {
  readonly scrollY: number;
  readonly scrollVelocity: number; // Signed normalized velocity (-1 .. +1)
  readonly normalizedProgress: number;
  readonly timeline: number; // Continuous 0.0 (Hero) -> 1.0 (About) -> 2.0 (Services) -> 3.0 (Process) -> 4.0 (Contact)
  readonly aboutExplode: number; // Continuous 0 -> 1 -> 0
  readonly aboutProgress: number; // Continuous 0.0 -> 1.0 across the About narrative
  readonly serviceProgress: number; // Continuous 0.0 -> 1.0 across the Services horizontal glide
  readonly processProgress: number; // Continuous 0.0 -> 1.0 across the Process gear-crank cascade
  readonly chapter: SceneChapterId;
  readonly serviceBeatIndex: number | null;
  readonly processBeatIndex: 0 | 1 | 2 | null;
  readonly isProgrammatic: boolean;
}

const ORDERED_CHAPTERS: readonly SceneChapterId[] = [
  'hero',
  'about',
  'services',
  'process',
  'contact',
];

const PROGRAMMATIC_DURATION_MS = 540;
const SETTLE_IDLE_DELAY_MS = 280;
const SETTLE_DURATION_MS = 320;
const SETTLE_THRESHOLD_RATIO = 0.14;
const SETTLE_MIN_DELTA_PX = 14;
const SCROLL_ACTIVE_TIMEOUT_MS = 130;
const MOBILE_CHROME_RESIZE_GUARD_PX = 160;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export class SmoothScrollController {
  private metrics: Record<SceneChapterId, SectionMetric> = {
    hero: { id: 'hero', top: 0, height: 900 },
    about: { id: 'about', top: 900, height: 900 },
    services: { id: 'services', top: 1800, height: 3200 },
    process: { id: 'process', top: 5000, height: 2400 },
    contact: { id: 'contact', top: 7400, height: 800 },
  };

  private readonly onEvaluate: (result: ScrollEvaluation) => void;
  private readonly serviceCount: number;
  private readonly processCount: number;

  private scrollRafId: number | null = null;
  private animRafId: number | null = null;
  private settleTimerId: number | null = null;
  private scrollingIdleTimerId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private isProgrammatic = false;
  private isScrollingActive = false;
  private reducedMotion = false;
  private disposed = false;
  private lastResizeWidth = 0;
  private lastResizeHeight = 0;
  private lastScrollY = 0;
  private lastEvalTime = 0;

  constructor(options: {
    readonly serviceCount: number;
    readonly processCount: number;
    readonly onEvaluate: (result: ScrollEvaluation) => void;
  }) {
    this.serviceCount = options.serviceCount;
    this.processCount = options.processCount;
    this.onEvaluate = options.onEvaluate;

    if (typeof window !== 'undefined') {
      this.reducedMotion = Boolean(
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      );
      this.lastResizeWidth = window.innerWidth;
      this.lastResizeHeight = window.innerHeight;
      this.lastScrollY = window.scrollY;
      this.lastEvalTime = performance.now();
      this.measureSections();
      this.bindListeners();
      this.emitEvaluation();
    }
  }

  public get isScrolling(): boolean {
    return this.isScrollingActive;
  }

  public measureSections(): void {
    if (typeof document === 'undefined') {
      return;
    }
    const scrollY = window.scrollY;
    for (const id of ORDERED_CHAPTERS) {
      const el =
        document.querySelector<HTMLElement>(`[data-chapter="${id}"]`) ??
        document.getElementById(id);
      if (!el) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      this.metrics[id] = {
        id,
        top: rect.top + scrollY,
        height: Math.max(1, rect.height),
      };
    }
  }

  public getChapterTargetY(chapter: SceneChapterId): number {
    this.measureSections();
    if (chapter === 'hero') {
      return 0;
    }
    return Math.max(0, this.metrics[chapter].top);
  }

  public getServiceBeatTargetY(index: number): number {
    this.measureSections();
    const svc = this.metrics.services;
    const vh = Math.max(1, window.innerHeight);
    if (window.innerWidth < 960) {
      return Math.max(0, svc.top);
    }
    const travel = Math.max(1, svc.height - vh);
    const maxIdx = Math.max(1, this.serviceCount - 1);
    const clampedIdx = clamp(index, 0, maxIdx);
    return svc.top + (travel * clampedIdx) / maxIdx;
  }

  public getProcessBeatTargetY(index: 0 | 1 | 2): number {
    this.measureSections();
    const card = document.querySelector<HTMLElement>(`[data-process-beat="${index}"]`);
    if (card) {
      const rect = card.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const offset = window.innerWidth >= 960 ? vh * 0.46 - rect.height * 0.5 : 86;
      return Math.max(0, rect.top + window.scrollY - offset);
    }
    return this.metrics.process.top;
  }

  public scrollToY(
    targetY: number,
    durationMs = PROGRAMMATIC_DURATION_MS,
    lockOverrides = true
  ): void {
    if (typeof window === 'undefined' || this.disposed) {
      return;
    }
    this.cancelAutoScroll();
    this.clearSettleTimer();

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clampedTarget = clamp(targetY, 0, maxScroll);
    const startY = window.scrollY;
    const delta = clampedTarget - startY;

    if (Math.abs(delta) < 2 || this.reducedMotion) {
      window.scrollTo(0, clampedTarget);
      this.emitEvaluation();
      return;
    }

    this.isProgrammatic = lockOverrides;
    this.markScrollingActive();
    const startTime = performance.now();

    const step = (now: number): void => {
      if (this.disposed) {
        return;
      }
      const elapsed = now - startTime;
      const t = clamp(elapsed / durationMs, 0, 1);
      const nextY = startY + delta * easeOutCubic(t);
      window.scrollTo(0, nextY);
      this.emitEvaluation();

      if (t < 1) {
        this.animRafId = window.requestAnimationFrame(step);
      } else {
        this.animRafId = null;
        this.isProgrammatic = false;
        this.emitEvaluation();
      }
    };

    this.animRafId = window.requestAnimationFrame(step);
  }

  public cancelAutoScroll(): void {
    if (this.animRafId !== null) {
      window.cancelAnimationFrame(this.animRafId);
      this.animRafId = null;
    }
    this.isProgrammatic = false;
  }

  private clearSettleTimer(): void {
    if (this.settleTimerId !== null) {
      window.clearTimeout(this.settleTimerId);
      this.settleTimerId = null;
    }
  }

  private markScrollingActive(): void {
    this.isScrollingActive = true;
    document.documentElement.dataset.scrolling = 'true';
    if (this.scrollingIdleTimerId !== null) {
      window.clearTimeout(this.scrollingIdleTimerId);
    }
    this.scrollingIdleTimerId = window.setTimeout(() => {
      this.isScrollingActive = false;
      delete document.documentElement.dataset.scrolling;
      this.scrollingIdleTimerId = null;
    }, SCROLL_ACTIVE_TIMEOUT_MS);
  }

  private getSnapTargets(): number[] {
    // Only offer gentle desktop chapter-entry settle — never catch mid-flow inside About/Services/Process.
    return [
      0,
      this.metrics.about.top,
      this.metrics.services.top,
      this.metrics.process.top,
      this.metrics.contact.top,
    ];
  }

  private isTouchOrMobileViewport(): boolean {
    return (
      window.innerWidth < 960 ||
      Boolean(window.matchMedia?.('(pointer: coarse)').matches)
    );
  }

  private scheduleGentleSettle(): void {
    // Keep native iOS/Android inertial momentum scrolling 100% uninterrupted on mobile/touch.
    if (this.reducedMotion || this.isProgrammatic || this.isTouchOrMobileViewport()) {
      return;
    }
    this.clearSettleTimer();
    this.settleTimerId = window.setTimeout(() => {
      this.settleTimerId = null;
      if (this.disposed || this.isProgrammatic) {
        return;
      }
      const vh = Math.max(1, window.innerHeight);
      const maxDelta = vh * SETTLE_THRESHOLD_RATIO;
      const currentY = window.scrollY;
      const targets = this.getSnapTargets();

      let nearestTarget: number | null = null;
      let nearestDist = Number.POSITIVE_INFINITY;

      for (const target of targets) {
        const dist = Math.abs(target - currentY);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestTarget = target;
        }
      }

      if (
        nearestTarget !== null &&
        nearestDist >= SETTLE_MIN_DELTA_PX &&
        nearestDist <= maxDelta
      ) {
        this.scrollToY(nearestTarget, SETTLE_DURATION_MS, false);
      }
    }, SETTLE_IDLE_DELAY_MS);
  }

  private computeContinuousTimeline(scrollY: number, vh: number): {
    timeline: number;
    chapter: SceneChapterId;
    aboutProgress: number;
    serviceProgress: number;
    processProgress: number;
    serviceBeatIndex: number | null;
    processBeatIndex: 0 | 1 | 2 | null;
  } {
    const heroTop = this.metrics.hero.top;
    const aboutTop = this.metrics.about.top;
    const aboutEnd = Math.max(aboutTop + 1, aboutTop + this.metrics.about.height - vh);
    const svcTop = this.metrics.services.top;
    const svcEnd = Math.max(svcTop + 1, svcTop + this.metrics.services.height - vh);
    const procTop = this.metrics.process.top;
    const procEnd = Math.max(procTop + 1, procTop + this.metrics.process.height - vh);
    const contactTop = this.metrics.contact.top;

    // Continuous mechanical crank progress starts turning gently as Process approaches and runs through exit.
    const procSpanStart = procTop - vh * 0.55;
    const procSpanEnd = procTop + this.metrics.process.height - vh * 0.35;
    const processProgress = clamp(
      (scrollY - procSpanStart) / Math.max(1, procSpanEnd - procSpanStart),
      0,
      1
    );

    let timeline = 0;
    let chapter: SceneChapterId = 'hero';
    let aboutProgress = 0;
    let serviceProgress = 0;
    let serviceBeatIndex: number | null = null;
    let processBeatIndex: 0 | 1 | 2 | null = null;

    if (scrollY <= aboutTop) {
      const span = Math.max(1, aboutTop - heroTop);
      timeline = clamp((scrollY - heroTop) / span, 0, 1);
      chapter = timeline < 0.55 ? 'hero' : 'about';
      aboutProgress = 0;
      serviceProgress = 0;
    } else if (scrollY <= aboutEnd) {
      timeline = 1;
      chapter = 'about';
      aboutProgress = clamp((scrollY - aboutTop) / Math.max(1, aboutEnd - aboutTop), 0, 1);
      serviceProgress = 0;
    } else if (scrollY <= svcTop) {
      const span = Math.max(1, svcTop - aboutEnd);
      timeline = 1 + clamp((scrollY - aboutEnd) / span, 0, 1);
      chapter = timeline < 1.55 ? 'about' : 'services';
      aboutProgress = 1;
      serviceProgress = 0;
    } else if (scrollY <= svcEnd) {
      timeline = 2;
      chapter = 'services';
      aboutProgress = 1;
      serviceProgress = clamp((scrollY - svcTop) / Math.max(1, svcEnd - svcTop), 0, 1);
      serviceBeatIndex = Math.min(
        this.serviceCount - 1,
        Math.round(serviceProgress * (this.serviceCount - 1))
      );
    } else if (scrollY <= procTop) {
      const span = Math.max(1, procTop - svcEnd);
      timeline = 2 + clamp((scrollY - svcEnd) / span, 0, 1);
      chapter = timeline < 2.55 ? 'services' : 'process';
      aboutProgress = 1;
      serviceProgress = 1;
      if (chapter === 'services') {
        serviceBeatIndex = this.serviceCount - 1;
      }
    } else if (scrollY <= procEnd) {
      timeline = 3;
      chapter = 'process';
      aboutProgress = 1;
      serviceProgress = 1;
      processBeatIndex = Math.min(
        2,
        Math.round(processProgress * (this.processCount - 1))
      ) as 0 | 1 | 2;
    } else {
      const span = Math.max(1, contactTop - procEnd);
      timeline = 3 + clamp((scrollY - procEnd) / span, 0, 1);
      chapter = timeline < 3.45 ? 'process' : 'contact';
      aboutProgress = 1;
      serviceProgress = 1;
      if (chapter === 'process') {
        processBeatIndex = 2;
      }
    }

    return {
      timeline,
      chapter,
      aboutProgress,
      serviceProgress,
      processProgress,
      serviceBeatIndex,
      processBeatIndex,
    };
  }

  private emitEvaluation(): void {
    const now = performance.now();
    const vh = Math.max(1, window.innerHeight);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const scrollY = window.scrollY;
    const normalizedProgress = clamp(scrollY / maxScroll, 0, 1);

    const dtMs = Math.max(8, now - this.lastEvalTime);
    const pxPerSec = ((scrollY - this.lastScrollY) / dtMs) * 1000;
    const scrollVelocity = clamp(pxPerSec / 2200, -1, 1);
    this.lastScrollY = scrollY;
    this.lastEvalTime = now;

    const {
      timeline,
      chapter,
      aboutProgress,
      serviceProgress,
      processProgress,
      serviceBeatIndex,
      processBeatIndex,
    } = this.computeContinuousTimeline(scrollY, vh);

    // Continuous 0 -> 1 -> 0 explode curve centered cleanly on About (timeline = 1.0).
    const distFromAbout = Math.abs(timeline - 1.0);
    const aboutExplode = smoothstep(0.1, 0.78, 1 - distFromAbout / 0.78);

    this.onEvaluate({
      scrollY,
      scrollVelocity,
      normalizedProgress,
      timeline,
      aboutExplode,
      aboutProgress,
      serviceProgress,
      processProgress,
      chapter,
      serviceBeatIndex,
      processBeatIndex,
      isProgrammatic: this.isProgrammatic,
    });
  }

  private readonly handleScroll = (): void => {
    this.markScrollingActive();
    if (!this.isProgrammatic) {
      this.scheduleGentleSettle();
    }
    if (this.scrollRafId === null) {
      this.scrollRafId = window.requestAnimationFrame(() => {
        this.scrollRafId = null;
        this.emitEvaluation();
      });
    }
  };

  private readonly handleUserInterrupt = (): void => {
    if (this.animRafId !== null) {
      this.cancelAutoScroll();
    }
    this.clearSettleTimer();
  };

  private readonly handleKeyInterrupt = (event: KeyboardEvent): void => {
    const scrollKeys = [
      'ArrowUp',
      'ArrowDown',
      'PageUp',
      'PageDown',
      'Home',
      'End',
      ' ',
    ];
    if (scrollKeys.includes(event.key)) {
      this.handleUserInterrupt();
    }
  };

  private readonly handleResize = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (
      width < 960 &&
      width === this.lastResizeWidth &&
      Math.abs(height - this.lastResizeHeight) < MOBILE_CHROME_RESIZE_GUARD_PX
    ) {
      return;
    }
    this.lastResizeWidth = width;
    this.lastResizeHeight = height;
    this.measureSections();
    this.emitEvaluation();
  };

  private bindListeners(): void {
    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('resize', this.handleResize, { passive: true });
    window.addEventListener('wheel', this.handleUserInterrupt, { passive: true });
    window.addEventListener('touchstart', this.handleUserInterrupt, { passive: true });
    window.addEventListener('keydown', this.handleKeyInterrupt, { passive: true });

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.measureSections();
      });
      this.resizeObserver.observe(document.body);
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.cancelAutoScroll();
    this.clearSettleTimer();
    if (this.scrollRafId !== null) {
      window.cancelAnimationFrame(this.scrollRafId);
    }
    if (this.scrollingIdleTimerId !== null) {
      window.clearTimeout(this.scrollingIdleTimerId);
    }
    delete document.documentElement.dataset.scrolling;
    this.resizeObserver?.disconnect();
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('wheel', this.handleUserInterrupt);
    window.removeEventListener('touchstart', this.handleUserInterrupt);
    window.removeEventListener('keydown', this.handleKeyInterrupt);
  }
}
