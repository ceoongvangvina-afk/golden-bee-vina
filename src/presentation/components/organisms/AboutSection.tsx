'use client';

import { Layers } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { COMPANY_PROFILE } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import type { EmblemLayerId } from '@/domain/types/scene.types';
import { GoldButton } from '../atoms/GoldButton';
import styles from './AboutSection.module.css';

interface AboutSectionProps {
  readonly locale: LocaleCode;
}

export function AboutSection({ locale }: AboutSectionProps) {
  const t = getTranslation(locale);
  const {
    isExplodedView,
    toggleExplodedView,
    highlightedEmblemLayer,
    setHighlightedEmblemLayer,
    isWebGLAvailable,
  } = useSceneState();

  const layers: readonly { id: Exclude<EmblemLayerId, null>; label: string }[] = [
    { id: 'bee', label: t.about.layerBee },
    { id: 'gear', label: t.about.layerGear },
    { id: 'factory', label: t.about.layerFactory },
  ];

  const legalName =
    locale === 'zh'
      ? COMPANY_PROFILE.chineseLegalName
      : locale === 'en'
        ? COMPANY_PROFILE.englishLegalName
        : COMPANY_PROFILE.vietnameseLegalName;

  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading">
      <div className={styles.container}>
        <div className={styles.panel} data-ui-panel="true">
          <div className={styles.introGlass} data-liquid-glass="true">
            <span className={styles.eyebrow}>{t.about.eyebrow}</span>
            <h2 id="about-heading" className={styles.heading}>
              {t.about.title}
            </h2>
            <p className={styles.lead}>{t.about.lead}</p>
          </div>

          {isWebGLAvailable && (
            <div className={styles.controlsRow}>
              <GoldButton
                onClick={toggleExplodedView}
                variant="ghost"
                ariaPressed={isExplodedView}
              >
                <Layers size={14} aria-hidden="true" />
                <span>
                  {isExplodedView ? t.about.toggleAssembled : t.about.toggleExploded}
                </span>
              </GoldButton>

              {layers.map((layer) => {
                const isHighlighted = highlightedEmblemLayer === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    data-liquid-glass="true"
                    className={`${styles.layerChip} ${isHighlighted ? styles.layerChipActive : ''}`}
                    onMouseEnter={() => setHighlightedEmblemLayer(layer.id)}
                    onMouseLeave={() => setHighlightedEmblemLayer(null)}
                    onFocus={() => setHighlightedEmblemLayer(layer.id)}
                    onBlur={() => setHighlightedEmblemLayer(null)}
                    onClick={() =>
                      setHighlightedEmblemLayer(isHighlighted ? null : layer.id)
                    }
                  >
                    {layer.label}
                  </button>
                );
              })}
            </div>
          )}

          <dl className={styles.factsGrid} data-liquid-glass="true">
            <div className={styles.factItem}>
              <dt className={styles.dt}>{t.about.labelLegalName}</dt>
              <dd className={styles.dd}>{legalName}</dd>
            </div>
            <div className={styles.factItem}>
              <dt className={styles.dt}>{t.about.labelCharterCapital}</dt>
              <dd className={styles.dd}>{COMPANY_PROFILE.charterCapitalDisplay[locale]}</dd>
            </div>
            <div className={styles.factItem}>
              <dt className={styles.dt}>{t.about.labelRepresentative}</dt>
              <dd className={styles.dd}>{COMPANY_PROFILE.legalRepresentativeName}</dd>
            </div>
            <div className={styles.factItem}>
              <dt className={styles.dt}>{t.about.labelHeadquarters}</dt>
              <dd className={styles.dd}>{COMPANY_PROFILE.address[locale]}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
