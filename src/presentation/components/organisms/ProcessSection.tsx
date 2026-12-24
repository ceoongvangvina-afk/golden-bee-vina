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
  const { activeProcessStep, setActiveProcessStep } = useSceneState();

  return (
    <section id="process" className={styles.section} aria-labelledby="process-heading">
      <div className={styles.container}>
        <div className={styles.headerBlock} data-ui-panel="true" data-liquid-glass="true">
          <span className={styles.eyebrow}>{t.process.eyebrow}</span>
          <h2 id="process-heading" className={styles.heading}>
            {t.process.title}
          </h2>
          <p className={styles.lead}>{t.process.lead}</p>
        </div>

        <div className={styles.gearViewport} aria-hidden="true" />

        <ol className={styles.stepStrip} data-ui-panel="true">
          {PROCESS_STEPS.map((step) => {
            const isActive = activeProcessStep === step.gearIndex;
            return (
              <li key={step.id}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  data-liquid-glass="true"
                  className={`${styles.stepBtn} ${isActive ? styles.stepActive : ''}`}
                  onMouseEnter={() => setActiveProcessStep(step.gearIndex)}
                  onFocus={() => setActiveProcessStep(step.gearIndex)}
                  onClick={() => setActiveProcessStep(step.gearIndex)}
                >
                  <div className={styles.stepHeader}>
                    <span className={styles.stepNumber}>{step.stepNumber}</span>
                    <h3 className={styles.stepTitle}>{step.title[locale]}</h3>
                  </div>
                  <p className={styles.stepDesc}>{step.description[locale]}</p>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
