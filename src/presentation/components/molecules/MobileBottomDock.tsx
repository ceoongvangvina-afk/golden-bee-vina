'use client';

import { Briefcase, Building2, Layers, Phone } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import type { SceneChapterId } from '@/domain/types/scene.types';
import styles from './MobileBottomDock.module.css';

interface MobileBottomDockProps {
  readonly locale: LocaleCode;
}

interface DockItem {
  readonly id: Exclude<SceneChapterId, 'hero'>;
  readonly icon: 'about' | 'services' | 'process' | 'contact';
}

const DOCK_ITEMS: readonly DockItem[] = [
  { id: 'about', icon: 'about' },
  { id: 'services', icon: 'services' },
  { id: 'process', icon: 'process' },
  { id: 'contact', icon: 'contact' },
];

function renderDockIcon(kind: DockItem['icon']) {
  switch (kind) {
    case 'about':
      return <Building2 size={16} aria-hidden="true" />;
    case 'services':
      return <Briefcase size={16} aria-hidden="true" />;
    case 'process':
      return <Layers size={16} aria-hidden="true" />;
    case 'contact':
      return <Phone size={16} aria-hidden="true" />;
  }
}

export function MobileBottomDock({ locale }: MobileBottomDockProps) {
  const t = getTranslation(locale);
  const { activeChapter, navigateToChapter } = useSceneState();

  return (
    <nav
      className={styles.dockWrapper}
      aria-label="Mobile section navigation"
      data-ui-panel="true"
    >
      <div className={styles.dock} data-liquid-glass="true">
        {DOCK_ITEMS.map((item) => {
          const isActive = activeChapter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'location' : undefined}
              className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
              onClick={() => navigateToChapter(item.id)}
            >
              <span className={styles.icon}>{renderDockIcon(item.icon)}</span>
              <span className={styles.label}>{t.chapters[item.id]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
