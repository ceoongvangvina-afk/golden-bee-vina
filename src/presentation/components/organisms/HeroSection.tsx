'use client';

import { ArrowDown, ArrowRight, Phone } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import { GoldButton } from '../atoms/GoldButton';
import styles from './HeroSection.module.css';

interface HeroSectionProps {
  readonly locale: LocaleCode;
}

export function HeroSection({ locale }: HeroSectionProps) {
  const t = getTranslation(locale);
  const { isWebGLAvailable, triggerGoldenPulse, navigateToChapter } = useSceneState();

  return (
    <section id="hero" className={styles.section} aria-labelledby="hero-heading">
      <div className={styles.container}>
        <div
          className={styles.copyColumn}
          data-ui-panel="true"
          data-liquid-glass="true"
          data-liquid-tilt="true"
          onClick={(event) => {
            if (!(event.target instanceof Element) || !event.target.closest('a, button')) {
              triggerGoldenPulse();
            }
          }}
        >
          <button
            type="button"
            className={styles.brandTagBtn}
            onClick={triggerGoldenPulse}
          >
            <span className={styles.brandDot} aria-hidden="true" />
            <span>{t.hero.brandTag}</span>
          </button>

          <h1 id="hero-heading" className={styles.heading}>
            <span className={styles.headingLine}>{t.hero.headlineLine1}</span>
            <span className={styles.highlight}>{t.hero.headlineLine2}</span>
          </h1>

          <p className={styles.subheadline}>{t.hero.subheadline}</p>

          <div className={styles.actions}>
            <GoldButton
              onClick={() => navigateToChapter('services')}
              variant="primary"
            >
              <span>{t.hero.primaryCta}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </GoldButton>

            <GoldButton
              onClick={() => navigateToChapter('contact')}
              variant="secondary"
            >
              <Phone size={15} aria-hidden="true" />
              <span>{t.hero.secondaryCta}</span>
            </GoldButton>
          </div>

          {!isWebGLAvailable && (
            <p className={styles.fallbackBanner} role="status">
              {t.fallback.webglNotice}
            </p>
          )}
        </div>
      </div>

      <a
        href="#about"
        className={styles.scrollCue}
        data-ui-panel="true"
        data-liquid-glass="true"
        data-liquid-tilt="true"
        onClick={(event) => {
          event.preventDefault();
          navigateToChapter('about');
        }}
      >
        <span>{t.hero.scrollPrompt}</span>
        <ArrowDown size={14} aria-hidden="true" />
      </a>
    </section>
  );
}
