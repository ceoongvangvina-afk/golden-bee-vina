'use client';

import { Check, Copy, Layers } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { useClipboardCopy } from '@/application/hooks/useClipboardCopy';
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
  const { copiedKey, copyText } = useClipboardCopy();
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

          {isWebGLAvailable && (
            <div className={styles.controlsRow} data-reveal="pending">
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
                    data-liquid-tilt="true"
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

          <dl
            className={styles.factsGrid}
            data-liquid-glass="true"
            data-liquid-tilt="true"
            data-reveal="pending"
          >
            {facts.map((fact) => {
              const isCopied = copiedKey === fact.key;
              return (
                <div key={fact.key} className={styles.factItem}>
                  <button
                    type="button"
                    className={`${styles.factTile} ${isCopied ? styles.factTileCopied : ''}`}
                    onMouseEnter={() => setHighlightedEmblemLayer(fact.linkedLayer)}
                    onMouseLeave={() => setHighlightedEmblemLayer(null)}
                    onFocus={() => setHighlightedEmblemLayer(fact.linkedLayer)}
                    onBlur={() => setHighlightedEmblemLayer(null)}
                    onClick={() => void copyText(fact.key, fact.value)}
                    aria-label={`${fact.label}: ${fact.value}`}
                  >
                    <div className={styles.factTop}>
                      <dt className={styles.dt}>{fact.label}</dt>
                      <span className={styles.factCopyIcon} aria-hidden="true">
                        {isCopied ? <Check size={13} /> : <Copy size={13} />}
                      </span>
                    </div>
                    <dd className={styles.dd}>{fact.value}</dd>
                  </button>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
