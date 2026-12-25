'use client';

import { useEffect, useRef } from 'react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { PROCESS_STEPS } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import styles from './ProcessSection.module.css';

interface ProcessSectionProps {
  readonly locale: LocaleCode;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function ProcessSection({ locale }: ProcessSectionProps) {
  const t = getTranslation(locale);
  const { prefersReducedMotion, triggerGearTorqueBoost, setActiveProcessStep } = useSceneState();
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  // Zero-re-render rAF optical focus synced with the scroll-cranked 3D interlocking gears behind.
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (prefersReducedMotion) {
      for (const card of cardRefs.current) {
        if (!card) {
          continue;
        }
        card.style.setProperty('--step-focus', '1');
        card.style.setProperty('--step-drift', '0px');
        card.dataset.focused = 'true';
      }
      return;
    }

    let rafId: number | null = null;

    const evaluateFocus = (): void => {
      rafId = null;
      const vh = Math.max(1, window.innerHeight);
      const isDesktop = window.innerWidth >= 960;
      const opticalCenterY = vh * 0.48;
      const halfSpan = vh * (isDesktop ? 0.56 : 0.64);
      const maxDrift = isDesktop ? 14 : 6;

      cardRefs.current.forEach((card) => {
        if (!card) {
          return;
        }
        const rect = card.getBoundingClientRect();
        const centerY = rect.top + rect.height * 0.5;
        const signedNorm = (centerY - opticalCenterY) / halfSpan;
        const raw = clamp(1 - Math.abs(signedNorm), 0, 1);
        const focus = raw * raw * (3 - 2 * raw);
        const drift = clamp(signedNorm, -1, 1) * maxDrift;

        card.style.setProperty('--step-focus', focus.toFixed(3));
        card.style.setProperty('--step-drift', `${drift.toFixed(1)}px`);

        const nextFocused = focus > 0.62 ? 'true' : 'false';
        if (card.dataset.focused !== nextFocused) {
          card.dataset.focused = nextFocused;
        }
      });
    };

    const scheduleEval = (): void => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(evaluateFocus);
      }
    };

    evaluateFocus();
    window.addEventListener('scroll', scheduleEval, { passive: true });
    window.addEventListener('resize', scheduleEval, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleEval);
      window.removeEventListener('resize', scheduleEval);
    };
  }, [prefersReducedMotion]);

  const handleStepEngage = (gearIndex: 0 | 1 | 2): void => {
    setActiveProcessStep(gearIndex);
    triggerGearTorqueBoost();
  };

  return (
    <section
      id="process"
      data-chapter="process"
      className={styles.section}
      aria-labelledby="process-heading"
    >
      <div className={styles.container}>
        <header className={styles.sectionIntro}>
          <span className={styles.eyebrow}>{t.process.eyebrow}</span>
          <h2 id="process-heading" className={styles.heading}>
            {t.process.title}
          </h2>
          <p className={styles.sectionLead}>{t.process.lead}</p>
        </header>

        <ol className={styles.diagonalStage}>
          {PROCESS_STEPS.map((step, idx) => (
            <li
              key={step.id}
              data-process-beat={step.gearIndex}
              className={`${styles.stepSlot} ${
                idx === 0
                  ? styles.slotLeft
                  : idx === 1
                    ? styles.slotCenter
                    : styles.slotRight
              }`}
            >
              <article
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-ui-panel="true"
                data-liquid-glass="true"
                data-liquid-tilt="true"
                className={styles.stepCard}
                onMouseEnter={() => handleStepEngage(step.gearIndex)}
                onClick={() => handleStepEngage(step.gearIndex)}
              >
                <div className={styles.cardActiveRim} aria-hidden="true" />
                <div className={styles.cardInner}>
                  <div className={styles.stepTop}>
                    <span className={styles.stepBadge}>
                      {t.process.stepLabel} {step.stepNumber}
                    </span>
                    <span className={styles.stepSub}>{step.subtitle[locale]}</span>
                  </div>
                  <h3 className={styles.stepTitle}>{step.title[locale]}</h3>
                  <p className={styles.stepDesc}>{step.description[locale]}</p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
