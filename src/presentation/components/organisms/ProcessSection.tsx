'use client';

import { useSceneState } from '@/application/context/SceneStateContext';
import { PROCESS_STEPS } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import styles from './ProcessSection.module.css';

interface ProcessSectionProps {
  readonly locale: LocaleCode;
}

export function ProcessSection({ locale }: ProcessSectionProps) {
  const t = getTranslation(locale);
  const { activeProcessStep, navigateToProcessStep } = useSceneState();

  return (
    <section id="process" className={styles.section} aria-labelledby="process-heading">
      <div className={styles.stickyStage}>
        <div className={styles.container}>
          <div
            className={styles.headerBlock}
            data-ui-panel="true"
            data-liquid-glass="true"
            data-liquid-tilt="true"
          >
            <span className={styles.eyebrow}>{t.process.eyebrow}</span>
            <h2 id="process-heading" className={styles.heading}>
              {t.process.title}
            </h2>
            <p className={styles.scrollHint}>{t.process.scrollHint}</p>
          </div>

          <div className={styles.gearViewport} aria-hidden="true" />

          <div className={styles.bottomArea}>
            <ol className={styles.stepList} data-ui-panel="true">
              {PROCESS_STEPS.map((step) => {
                const isActive = activeProcessStep === step.gearIndex;
                return (
                  <li
                    key={step.id}
                    data-process-beat={step.gearIndex}
                    className={`${styles.stepItem} ${
                      isActive ? styles.stepItemActive : styles.stepItemDim
                    }`}
                  >
                    <button
                      type="button"
                      aria-current={isActive ? 'step' : undefined}
                      data-liquid-glass="true"
                      data-liquid-tilt="true"
                      className={`${styles.stepCard} ${isActive ? styles.stepCardActive : ''}`}
                      onClick={() => navigateToProcessStep(step.gearIndex)}
                    >
                      <div className={styles.stepTop}>
                        <span className={styles.stepBadge}>
                          {t.process.stepLabel} {step.stepNumber}
                        </span>
                        <span className={styles.stepSub}>{step.subtitle[locale]}</span>
                      </div>
                      <h3 className={styles.stepTitle}>{step.title[locale]}</h3>
                      <p className={styles.stepDesc}>{step.description[locale]}</p>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
