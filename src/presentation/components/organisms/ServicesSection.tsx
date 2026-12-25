'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Factory,
  Handshake,
  Phone,
  UserCheck,
} from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { COMPANY_PROFILE, getActiveServiceModules } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { ServiceIconKey } from '@/domain/types/company.types';
import type { LocaleCode } from '@/domain/types/i18n.types';
import { GoldButton } from '../atoms/GoldButton';
import styles from './ServicesSection.module.css';

interface ServicesSectionProps {
  readonly locale: LocaleCode;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function renderServiceIcon(icon: ServiceIconKey) {
  switch (icon) {
    case 'factory':
      return <Factory size={15} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase size={15} aria-hidden="true" />;
    case 'userCheck':
      return <UserCheck size={15} aria-hidden="true" />;
    case 'handshake':
      return <Handshake size={15} aria-hidden="true" />;
  }
}

export function ServicesSection({ locale }: ServicesSectionProps) {
  const t = getTranslation(locale);
  const modules = getActiveServiceModules();
  const {
    serviceProgressRef,
    prefersReducedMotion,
    selectModule,
    navigateToServiceModule,
  } = useSceneState();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIdxRef = useRef<number>(0);

  const focusServiceIndex = useCallback(
    (index: number): void => {
      const targetMod = modules[index];
      if (!targetMod || typeof window === 'undefined') {
        return;
      }
      if (window.innerWidth >= 960) {
        navigateToServiceModule(targetMod.id);
        return;
      }
      const vp = viewportRef.current;
      const card = cardRefs.current[index];
      if (vp && card) {
        const targetLeft = card.offsetLeft - (vp.clientWidth - card.clientWidth) * 0.5;
        vp.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [modules, navigateToServiceModule, prefersReducedMotion]
  );

  // Zero-re-render rAF Horizontal Orbital Showcase sync:
  // - Desktop (>= 960px): vertical scroll drives native scrollLeft smoothly (preserving backdrop-filter!)
  // - Mobile (< 960px): native thumb swipe drives serviceProgressRef -> rotates 3D turntable live!
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const vp = viewportRef.current;
    if (!vp) {
      return;
    }

    let rafId: number | null = null;
    let isDesktopSyncing = false;

    const updateCardOptics = (): void => {
      const vpRect = vp.getBoundingClientRect();
      const vpCenterX = vpRect.left + vpRect.width * 0.5;
      const halfSpan = Math.max(1, vpRect.width * 0.58);

      let closestIdx = 0;
      let bestFocus = -1;

      cardRefs.current.forEach((card, idx) => {
        if (!card) {
          return;
        }
        const rect = card.getBoundingClientRect();
        const cardCenterX = rect.left + rect.width * 0.5;
        const normDist = Math.abs(cardCenterX - vpCenterX) / halfSpan;
        const raw = clamp(1 - normDist, 0, 1);
        const focus = prefersReducedMotion ? 1 : raw * raw * (3 - 2 * raw);

        card.style.setProperty('--card-focus', focus.toFixed(3));
        const isFocused = focus > 0.65 ? 'true' : 'false';
        if (card.dataset.focused !== isFocused) {
          card.dataset.focused = isFocused;
        }
        if (focus > bestFocus) {
          bestFocus = focus;
          closestIdx = idx;
        }
      });

      dotRefs.current.forEach((dot, idx) => {
        if (!dot) {
          return;
        }
        const active = idx === closestIdx ? 'true' : 'false';
        if (dot.dataset.active !== active) {
          dot.dataset.active = active;
          dot.setAttribute('aria-current', idx === closestIdx ? 'step' : 'false');
        }
      });

      if (closestIdx !== activeIdxRef.current && modules[closestIdx]) {
        activeIdxRef.current = closestIdx;
        selectModule(modules[closestIdx].id);
      }
    };

    const syncFromDesktopScroll = (): void => {
      rafId = null;
      if (window.innerWidth >= 960) {
        const maxScrollLeft = Math.max(0, vp.scrollWidth - vp.clientWidth);
        const targetLeft = serviceProgressRef.current * maxScrollLeft;
        if (Math.abs(vp.scrollLeft - targetLeft) > 0.5) {
          isDesktopSyncing = true;
          vp.scrollLeft = targetLeft;
          isDesktopSyncing = false;
        }
      }
      updateCardOptics();
    };

    const scheduleWindowSync = (): void => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(syncFromDesktopScroll);
      }
    };

    const handleCarouselScroll = (): void => {
      if (isDesktopSyncing) {
        return;
      }
      if (window.innerWidth < 960) {
        const maxScrollLeft = Math.max(1, vp.scrollWidth - vp.clientWidth);
        serviceProgressRef.current = clamp(vp.scrollLeft / maxScrollLeft, 0, 1);
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          updateCardOptics();
        });
      }
    };

    syncFromDesktopScroll();
    window.addEventListener('scroll', scheduleWindowSync, { passive: true });
    window.addEventListener('resize', scheduleWindowSync, { passive: true });
    vp.addEventListener('scroll', handleCarouselScroll, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleWindowSync);
      window.removeEventListener('resize', scheduleWindowSync);
      vp.removeEventListener('scroll', handleCarouselScroll);
    };
  }, [modules, prefersReducedMotion, selectModule, serviceProgressRef]);

  return (
    <section
      id="services"
      data-chapter="services"
      className={styles.section}
      aria-labelledby="services-heading"
    >
      <div className={styles.stickyStage}>
        <div className={styles.headerContainer}>
          <header className={styles.sectionIntro}>
            <span className={styles.eyebrow}>{t.services.eyebrow}</span>
            <h2 id="services-heading" className={styles.heading}>
              {t.services.title}
            </h2>
            <p className={styles.sectionLead}>{t.services.lead}</p>
          </header>
        </div>

        <div className={styles.turntableWindow} aria-hidden="true" />

        <div className={styles.ribbonArea}>
          <div
            ref={viewportRef}
            className={styles.carouselViewport}
            data-ui-panel="true"
          >
            <div className={styles.carouselTrack}>
              {modules.map((mod, idx) => (
                <article
                  key={mod.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  data-service-card={mod.id}
                  data-ui-panel="true"
                  data-liquid-glass="true"
                  data-liquid-tilt="true"
                  className={styles.serviceCard}
                  onClick={(event) => {
                    if (
                      event.target instanceof Element &&
                      event.target.closest('a, button')
                    ) {
                      return;
                    }
                    if (cardRefs.current[idx]?.dataset.focused !== 'true') {
                      focusServiceIndex(idx);
                    }
                  }}
                >
                  <div className={styles.cardActiveRim} aria-hidden="true" />
                  <div className={styles.cardInner}>
                    <div className={styles.cardMeta}>
                      <span className={styles.cardIcon}>{renderServiceIcon(mod.icon)}</span>
                      <span className={styles.pillarEyebrow}>{mod.shortTitle[locale]}</span>
                    </div>

                    <h3 className={styles.cardTitle}>{mod.title[locale]}</h3>
                    <p className={styles.cardSummary}>{mod.summary[locale]}</p>

                    <div className={styles.block}>
                      <span className={styles.blockLabel}>{t.services.targetAudienceLabel}</span>
                      <p className={styles.audience}>{mod.targetAudience[locale]}</p>
                    </div>

                    <div className={styles.block}>
                      <span className={styles.blockLabel}>{t.services.deliverablesLabel}</span>
                      <ul className={styles.list}>
                        {mod.deliverables[locale].map((point) => (
                          <li key={point} className={styles.listItem}>
                            <CheckCircle2
                              size={14}
                              className={styles.bulletIcon}
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={styles.cardFooter}>
                      <GoldButton href={COMPANY_PROFILE.phoneHref} variant="primary">
                        <Phone size={14} aria-hidden="true" />
                        <span>{t.services.contactCta}</span>
                      </GoldButton>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className={styles.orbitDots} data-ui-panel="true">
            {modules.map((mod, idx) => (
              <button
                key={mod.id}
                ref={(el) => {
                  dotRefs.current[idx] = el;
                }}
                type="button"
                className={styles.orbitDot}
                aria-label={mod.shortTitle[locale]}
                data-active={idx === 0 ? 'true' : 'false'}
                onClick={() => focusServiceIndex(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
