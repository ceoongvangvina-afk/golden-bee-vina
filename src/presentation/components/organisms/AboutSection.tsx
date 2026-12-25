'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Building2, Compass, ShieldCheck, Target } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { COMPANY_PROFILE, getAboutPillars } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { AboutPillar, AboutPillarIconKey } from '@/domain/types/company.types';
import type { LocaleCode } from '@/domain/types/i18n.types';
import type { EmblemLayerId } from '@/domain/types/scene.types';
import styles from './AboutSection.module.css';

interface AboutSectionProps {
  readonly locale: LocaleCode;
}

interface LegalFactItem {
  readonly key: string;
  readonly label: string;
  readonly value: string;
  readonly linkedLayer: Exclude<EmblemLayerId, null>;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function renderPillarIcon(icon: AboutPillarIconKey) {
  switch (icon) {
    case 'building':
      return <Building2 size={15} aria-hidden="true" />;
    case 'compass':
      return <Compass size={15} aria-hidden="true" />;
    case 'target':
      return <Target size={15} aria-hidden="true" />;
    case 'shieldCheck':
      return <ShieldCheck size={15} aria-hidden="true" />;
  }
}

interface AboutStoryCardProps {
  readonly pillar: AboutPillar;
  readonly locale: LocaleCode;
  readonly facts: readonly LegalFactItem[];
  readonly pinnedLayer: EmblemLayerId;
  readonly onHoverLayer: (layer: EmblemLayerId) => void;
  readonly onToggleLayer: (layer: Exclude<EmblemLayerId, null>) => void;
}

function AboutStoryCard({
  pillar,
  locale,
  facts,
  pinnedLayer,
  onHoverLayer,
  onToggleLayer,
}: AboutStoryCardProps) {
  return (
    <article
      className={styles.storyCard}
      data-ui-panel="true"
      data-liquid-glass="true"
      data-liquid-tilt="true"
    >
      <div className={styles.cardActiveRim} aria-hidden="true" />
      <div className={styles.cardInner}>
        <div className={styles.cardMeta}>
          <span className={styles.cardIcon}>{renderPillarIcon(pillar.icon)}</span>
          <span className={styles.pillarEyebrow}>{pillar.label[locale]}</span>
        </div>

        <h3 className={styles.cardTitle}>{pillar.heading[locale]}</h3>
        <p className={styles.cardSummary}>{pillar.summary[locale]}</p>

        {pillar.showLegalFacts && (
          <dl className={styles.factsGrid}>
            {facts.map((fact) => {
              const isLayerPinned = pinnedLayer === fact.linkedLayer;
              return (
                <div
                  key={fact.key}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isLayerPinned}
                  className={`${styles.factTile} ${isLayerPinned ? styles.factTileActive : ''}`}
                  onMouseEnter={() => onHoverLayer(fact.linkedLayer)}
                  onMouseLeave={() => onHoverLayer(pinnedLayer)}
                  onClick={() => onToggleLayer(fact.linkedLayer)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onToggleLayer(fact.linkedLayer);
                    }
                  }}
                >
                  <dt className={styles.dt}>{fact.label}</dt>
                  <dd className={styles.dd}>{fact.value}</dd>
                </div>
              );
            })}
          </dl>
        )}

        {pillar.missionItems && pillar.missionItems.length > 0 && (
          <div className={styles.missionList}>
            {pillar.missionItems.map((item) => (
              <div key={item.id} className={styles.detailTile}>
                <h4 className={styles.detailTitle}>{item.title[locale]}</h4>
                <p className={styles.detailDesc}>{item.description[locale]}</p>
              </div>
            ))}
          </div>
        )}

        {pillar.coreValues && pillar.coreValues.length > 0 && (
          <div className={styles.valuesGrid}>
            {pillar.coreValues.map((item) => (
              <div key={item.id} className={styles.detailTile}>
                <h4 className={styles.detailTitle}>{item.title[locale]}</h4>
                <p className={styles.detailDesc}>{item.description[locale]}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function AboutSection({ locale }: AboutSectionProps) {
  const t = getTranslation(locale);
  const pillars = getAboutPillars();
  const {
    scrollControllerRef,
    prefersReducedMotion,
    setHighlightedEmblemLayer,
  } = useSceneState();

  const [pinnedLayer, setPinnedLayer] = useState<EmblemLayerId>(null);
  const flowRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const toggleLayerHighlight = useCallback(
    (layer: Exclude<EmblemLayerId, null>): void => {
      setPinnedLayer((prev) => {
        const nextLayer = prev === layer ? null : layer;
        setHighlightedEmblemLayer(nextLayer);
        return nextLayer;
      });
    },
    [setHighlightedEmblemLayer]
  );

  // Glide smoothly to center a story block if a visitor taps a milestone node on the Golden Spine.
  const scrollToStoryIndex = useCallback(
    (index: number): void => {
      const row = rowRefs.current[index];
      if (!row || typeof window === 'undefined') {
        return;
      }
      const rect = row.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const isDesktop = window.innerWidth >= 960;
      const targetY = isDesktop
        ? rect.top + window.scrollY - (vh * 0.48 - rect.height * 0.5)
        : rect.top + window.scrollY - 86;

      const controller = scrollControllerRef.current;
      if (controller) {
        controller.scrollToY(Math.max(0, targetY));
      } else {
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
      }
    },
    [scrollControllerRef]
  );

  // Zero-re-render rAF optical depth-focus engine driving --story-focus, --story-drift & --spine-progress.
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const flowEl = flowRef.current;
    const rows = rowRefs.current;

    if (prefersReducedMotion) {
      flowEl?.style.setProperty('--spine-progress', '1');
      for (const row of rows) {
        if (!row) {
          continue;
        }
        row.style.setProperty('--story-focus', '1');
        row.style.setProperty('--story-drift', '0px');
        row.dataset.focused = 'true';
      }
      return;
    }

    let rafId: number | null = null;

    const evaluateFocus = (): void => {
      rafId = null;
      const vh = Math.max(1, window.innerHeight);
      const isDesktop = window.innerWidth >= 960;
      const opticalCenterY = vh * (isDesktop ? 0.47 : 0.45);
      const focusHalfSpan = vh * (isDesktop ? 0.56 : 0.64);
      const maxDriftPx = isDesktop ? 16 : 8;

      if (flowEl) {
        const flowRect = flowEl.getBoundingClientRect();
        const span = Math.max(1, flowRect.height - vh * 0.2);
        const spineProgress = clamp((opticalCenterY - flowRect.top) / span, 0, 1);
        flowEl.style.setProperty('--spine-progress', spineProgress.toFixed(4));
      }

      for (const row of rows) {
        if (!row) {
          continue;
        }
        const rect = row.getBoundingClientRect();
        const cardCenterY = rect.top + rect.height * 0.5;
        const signedNorm = (cardCenterY - opticalCenterY) / focusHalfSpan;
        const raw = clamp(1 - Math.abs(signedNorm), 0, 1);
        const focus = raw * raw * (3 - 2 * raw);
        const driftPx = clamp(signedNorm, -1, 1) * maxDriftPx;

        row.style.setProperty('--story-focus', focus.toFixed(3));
        row.style.setProperty('--story-drift', `${driftPx.toFixed(1)}px`);

        const nextFocused = focus > 0.66 ? 'true' : 'false';
        if (row.dataset.focused !== nextFocused) {
          row.dataset.focused = nextFocused;
        }
      }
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

  const legalName =
    locale === 'zh'
      ? COMPANY_PROFILE.chineseLegalName
      : locale === 'en'
        ? COMPANY_PROFILE.englishLegalName
        : COMPANY_PROFILE.vietnameseLegalName;

  const facts: readonly LegalFactItem[] = [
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
    <section
      id="about"
      data-chapter="about"
      className={styles.section}
      aria-labelledby="about-heading"
    >
      <div className={styles.container}>
        <div className={styles.narrativeColumn}>
          <header className={styles.sectionIntro}>
            <span className={styles.eyebrow}>{t.about.eyebrow}</span>
            <h2 id="about-heading" className={styles.heading}>
              {t.about.title}
            </h2>
          </header>

          <div ref={flowRef} className={styles.timelineFlow}>
            <div className={styles.spineRail} aria-hidden="true">
              <div className={styles.spineTrack} />
              <div className={styles.spineFill} />
            </div>

            {pillars.map((pillar, idx) => (
              <div
                key={pillar.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                data-about-story={pillar.id}
                className={styles.storyRow}
              >
                <button
                  type="button"
                  className={styles.spineNode}
                  aria-label={pillar.label[locale]}
                  onClick={() => scrollToStoryIndex(idx)}
                >
                  <span className={styles.spineNodeCore} aria-hidden="true" />
                </button>

                <AboutStoryCard
                  pillar={pillar}
                  locale={locale}
                  facts={facts}
                  pinnedLayer={pinnedLayer}
                  onHoverLayer={setHighlightedEmblemLayer}
                  onToggleLayer={toggleLayerHighlight}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
