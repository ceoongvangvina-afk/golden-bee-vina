'use client';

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
import type { ServiceIconKey, ServiceModule } from '@/domain/types/company.types';
import type { LocaleCode } from '@/domain/types/i18n.types';
import { GoldButton } from '../atoms/GoldButton';
import styles from './ServicesSection.module.css';

interface ServicesSectionProps {
  readonly locale: LocaleCode;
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

interface ServiceCardBodyProps {
  readonly mod: ServiceModule;
  readonly total: number;
  readonly locale: LocaleCode;
  readonly targetAudienceLabel: string;
  readonly deliverablesLabel: string;
  readonly contactCta: string;
}

function ServiceCardBody({
  mod,
  total,
  locale,
  targetAudienceLabel,
  deliverablesLabel,
  contactCta,
}: ServiceCardBodyProps) {
  return (
    <div key={mod.id} className={styles.cardInner}>
      <div className={styles.cardMeta}>
        <span className={styles.cardIcon}>{renderServiceIcon(mod.icon)}</span>
        <span className={styles.counter}>
          {mod.indexCode} / 0{total}
        </span>
      </div>

      <h3 className={styles.cardTitle}>{mod.title[locale]}</h3>
      <p className={styles.cardSummary}>{mod.summary[locale]}</p>

      <div className={styles.block}>
        <span className={styles.blockLabel}>{targetAudienceLabel}</span>
        <p className={styles.audience}>{mod.targetAudience[locale]}</p>
      </div>

      <div className={styles.block}>
        <span className={styles.blockLabel}>{deliverablesLabel}</span>
        <ul className={styles.list}>
          {mod.deliverables[locale].map((point) => (
            <li key={point} className={styles.listItem}>
              <CheckCircle2 size={15} className={styles.bulletIcon} aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.cardFooter}>
        <GoldButton href={COMPANY_PROFILE.phoneHref} variant="primary">
          <Phone size={14} aria-hidden="true" />
          <span>{contactCta}</span>
        </GoldButton>
      </div>
    </div>
  );
}

export function ServicesSection({ locale }: ServicesSectionProps) {
  const t = getTranslation(locale);
  const modules = getActiveServiceModules();
  const { selectedModuleId, navigateToServiceModule } = useSceneState();

  const activeIndex = Math.max(
    0,
    modules.findIndex((mod) => mod.id === selectedModuleId)
  );
  const activeModule = modules[activeIndex] ?? modules[0];

  return (
    <section id="services" className={styles.section} aria-labelledby="services-heading">
      <div className={styles.stickyStage}>
        <div className={styles.container}>
          <div
            className={styles.headerBlock}
            data-ui-panel="true"
            data-liquid-glass="true"
            data-liquid-tilt="true"
          >
            <span className={styles.eyebrow}>{t.services.eyebrow}</span>
            <h2 id="services-heading" className={styles.heading}>
              {t.services.title}
            </h2>
            <p className={styles.scrollHint}>{t.services.scrollHint}</p>
          </div>

          <div className={styles.mobileChipStrip} data-ui-panel="true">
            {modules.map((mod, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={mod.id}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  className={`${styles.mobileChip} ${isActive ? styles.mobileChipActive : ''}`}
                  onClick={() => navigateToServiceModule(mod.id)}
                >
                  <span className={styles.pillNum}>{mod.indexCode}</span>
                  <span>{mod.shortTitle[locale]}</span>
                </button>
              );
            })}
          </div>

          <div className={styles.storyBand}>
            {/* Desktop: Single-shell Liquid Glass container (1 backdrop-filter pass instead of 4) */}
            <article
              className={styles.desktopGlassShell}
              data-ui-panel="true"
              data-liquid-glass="true"
              data-liquid-tilt="true"
              aria-live="polite"
            >
              <ServiceCardBody
                mod={activeModule}
                total={modules.length}
                locale={locale}
                targetAudienceLabel={t.services.targetAudienceLabel}
                deliverablesLabel={t.services.deliverablesLabel}
                contactCta={t.services.contactCta}
              />
            </article>

            {/* Mobile & SEO static DOM: All 4 services pre-rendered cleanly (hidden on Desktop) */}
            <div className={styles.mobileStack}>
              {modules.map((mod, idx) => (
                <article
                  key={mod.id}
                  data-service-beat={idx}
                  data-ui-panel="true"
                  data-liquid-glass="true"
                  className={`${styles.mobileCard} ${
                    idx === activeIndex ? styles.mobileCardActive : ''
                  }`}
                >
                  <ServiceCardBody
                    mod={mod}
                    total={modules.length}
                    locale={locale}
                    targetAudienceLabel={t.services.targetAudienceLabel}
                    deliverablesLabel={t.services.deliverablesLabel}
                    contactCta={t.services.contactCta}
                  />
                </article>
              ))}
            </div>
          </div>

          <div className={styles.progressDock} data-ui-panel="true">
            {modules.map((mod, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={mod.id}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  data-liquid-glass="true"
                  className={`${styles.progressPill} ${
                    isActive ? styles.progressPillActive : ''
                  }`}
                  onClick={() => navigateToServiceModule(mod.id)}
                >
                  <span className={styles.pillNum}>{mod.indexCode}</span>
                  <span className={styles.pillLabel}>{mod.shortTitle[locale]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
