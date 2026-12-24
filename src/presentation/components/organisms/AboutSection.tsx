'use client';

import { useState } from 'react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { COMPANY_PROFILE } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import type { EmblemLayerId } from '@/domain/types/scene.types';
import styles from './AboutSection.module.css';

interface AboutSectionProps {
  readonly locale: LocaleCode;
}

export function AboutSection({ locale }: AboutSectionProps) {
  const t = getTranslation(locale);
  const { setHighlightedEmblemLayer } = useSceneState();
  const [pinnedLayer, setPinnedLayer] = useState<EmblemLayerId>(null);

  const toggleLayerHighlight = (layer: Exclude<EmblemLayerId, null>): void => {
    const nextLayer = pinnedLayer === layer ? null : layer;
    setPinnedLayer(nextLayer);
    setHighlightedEmblemLayer(nextLayer);
  };

  const legalName =
    locale === 'zh'
      ? COMPANY_PROFILE.chineseLegalName
      : locale === 'en'
        ? COMPANY_PROFILE.englishLegalName
        : COMPANY_PROFILE.vietnameseLegalName;

  const facts: readonly {
    readonly key: string;
    readonly label: string;
    readonly value: string;
    readonly linkedLayer: Exclude<EmblemLayerId, null>;
  }[] = [
    {
      key: 'legalName',
      label: t.about.labelLegalName,
      value: legalName,
      linkedLayer: 'bee',
    },
    {
      key: 'capital',
      label: t.about.labelCharterCapital,
      value: COMPANY_PROFILE.charterCapitalDisplay[locale],
      linkedLayer: 'gear',
    },
    {
      key: 'rep',
      label: t.about.labelRepresentative,
      value: COMPANY_PROFILE.legalRepresentativeName,
      linkedLayer: 'bee',
    },
    {
      key: 'hq',
      label: t.about.labelHeadquarters,
      value: COMPANY_PROFILE.address[locale],
      linkedLayer: 'factory',
    },
  ];

  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading">
      <div className={styles.container}>
        <div className={styles.panel} data-ui-panel="true">
          <div
            className={styles.introGlass}
            data-liquid-glass="true"
            data-liquid-tilt="true"
            data-reveal="pending"
          >
            <span className={styles.eyebrow}>{t.about.eyebrow}</span>
            <h2 id="about-heading" className={styles.heading}>
              {t.about.title}
            </h2>
            <p className={styles.lead}>{t.about.lead}</p>
          </div>

          <dl
            className={styles.factsGrid}
            data-liquid-glass="true"
            data-liquid-tilt="true"
            data-reveal="pending"
          >
            {facts.map((fact) => {
              const isLayerPinned = pinnedLayer === fact.linkedLayer;
              return (
                <div
                  key={fact.key}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isLayerPinned}
                  className={`${styles.factTile} ${isLayerPinned ? styles.factTileActive : ''}`}
                  onMouseEnter={() => setHighlightedEmblemLayer(fact.linkedLayer)}
                  onMouseLeave={() => setHighlightedEmblemLayer(pinnedLayer)}
                  onClick={() => toggleLayerHighlight(fact.linkedLayer)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      toggleLayerHighlight(fact.linkedLayer);
                    }
                  }}
                >
                  <dt className={styles.dt}>{fact.label}</dt>
                  <dd className={styles.dd}>{fact.value}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
