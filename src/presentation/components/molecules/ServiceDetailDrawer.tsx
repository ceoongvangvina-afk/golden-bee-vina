'use client';

import { CheckCircle2, Phone, RotateCcw, X } from 'lucide-react';
import { COMPANY_PROFILE } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { ServiceModule } from '@/domain/types/company.types';
import type { LocaleCode } from '@/domain/types/i18n.types';
import { GoldButton } from '../atoms/GoldButton';
import styles from './ServiceDetailDrawer.module.css';

interface ServiceDetailDrawerProps {
  readonly module: ServiceModule;
  readonly locale: LocaleCode;
  readonly onResetCamera: () => void;
}

export function ServiceDetailDrawer({
  module,
  locale,
  onResetCamera,
}: ServiceDetailDrawerProps) {
  const t = getTranslation(locale);

  return (
    <article
      className={styles.drawer}
      aria-live="polite"
      data-ui-panel="true"
      data-liquid-glass="true"
      data-liquid-tilt="true"
    >
      <div className={styles.topBar}>
        <h3 className={styles.title}>{module.title[locale]}</h3>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onResetCamera}
          aria-label={t.services.drawerCloseLabel}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <p className={styles.summary}>{module.summary[locale]}</p>

      <div className={styles.block}>
        <span className={styles.blockLabel}>{t.services.targetAudienceLabel}</span>
        <p className={styles.audience}>{module.targetAudience[locale]}</p>
      </div>

      <div className={styles.block}>
        <span className={styles.blockLabel}>{t.services.deliverablesLabel}</span>
        <ul className={styles.list}>
          {module.deliverables[locale].map((point) => (
            <li key={point} className={styles.listItem}>
              <CheckCircle2 size={15} className={styles.bulletIcon} aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.actions}>
        <GoldButton href={COMPANY_PROFILE.phoneHref} variant="primary">
          <Phone size={14} aria-hidden="true" />
          <span>{t.services.contactForModuleCta}</span>
        </GoldButton>
        <GoldButton onClick={onResetCamera} variant="secondary">
          <RotateCcw size={14} aria-hidden="true" />
          <span>{t.services.resetCameraLabel}</span>
        </GoldButton>
      </div>
    </article>
  );
}
