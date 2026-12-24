'use client';

import { Briefcase, Factory, Handshake, UserCheck } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { getActiveServiceModules } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { ServiceIconKey } from '@/domain/types/company.types';
import type { LocaleCode } from '@/domain/types/i18n.types';
import { ServiceDetailDrawer } from '../molecules/ServiceDetailDrawer';
import styles from './ServicesSection.module.css';

interface ServicesSectionProps {
  readonly locale: LocaleCode;
}

function renderServiceIcon(icon: ServiceIconKey) {
  switch (icon) {
    case 'factory':
      return <Factory size={16} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase size={16} aria-hidden="true" />;
    case 'userCheck':
      return <UserCheck size={16} aria-hidden="true" />;
    case 'handshake':
      return <Handshake size={16} aria-hidden="true" />;
  }
}

export function ServicesSection({ locale }: ServicesSectionProps) {
  const t = getTranslation(locale);
  const modules = getActiveServiceModules();
  const {
    selectedModuleId,
    hoveredModuleId,
    selectModule,
    setHoveredModule,
  } = useSceneState();

  const selectedModule =
    modules.find((mod) => mod.id === selectedModuleId) ?? null;

  return (
    <section id="services" className={styles.section} aria-labelledby="services-heading">
      <div className={styles.container}>
        <div
          className={styles.headerBlock}
          data-ui-panel="true"
          data-liquid-glass="true"
          data-liquid-tilt="true"
          data-reveal="pending"
        >
          <span className={styles.eyebrow}>{t.services.eyebrow}</span>
          <h2 id="services-heading" className={styles.heading}>
            {t.services.title}
          </h2>
          <p className={styles.lead}>{t.services.lead}</p>
        </div>

        <div className={styles.centerStage}>
          {selectedModule && (
            <ServiceDetailDrawer
              module={selectedModule}
              locale={locale}
              onResetCamera={() => selectModule(null)}
            />
          )}
        </div>

        <div className={styles.dock} data-ui-panel="true">
          {modules.map((mod) => {
            const isSelected = selectedModuleId === mod.id;
            const isHovered = hoveredModuleId === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                aria-pressed={isSelected}
                data-liquid-glass="true"
                data-liquid-tilt="true"
                className={`${styles.dockTab} ${
                  isSelected || isHovered ? styles.dockTabActive : ''
                }`}
                onMouseEnter={() => setHoveredModule(mod.id)}
                onMouseLeave={() => setHoveredModule(null)}
                onClick={() => selectModule(isSelected ? null : mod.id)}
              >
                <span className={styles.dockIcon}>{renderServiceIcon(mod.icon)}</span>
                <span className={styles.dockTitle}>{mod.shortTitle[locale]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
