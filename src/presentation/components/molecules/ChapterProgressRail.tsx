'use client';

import { useSceneState } from '@/application/context/SceneStateContext';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import type { SceneChapterId } from '@/domain/types/scene.types';
import styles from './ChapterProgressRail.module.css';

interface ChapterProgressRailProps {
  readonly locale: LocaleCode;
}

const CHAPTERS: readonly SceneChapterId[] = [
  'hero',
  'about',
  'services',
  'process',
  'contact',
];

export function ChapterProgressRail({ locale }: ChapterProgressRailProps) {
  const { activeChapter, navigateToChapter } = useSceneState();
  const t = getTranslation(locale);

  return (
    <aside className={styles.rail} aria-label={t.nav.sectionProgress} data-ui-panel="true" data-liquid-glass="true">
      {CHAPTERS.map((chapter) => {
        const isActive = activeChapter === chapter;
        return (
          <a
            key={chapter}
            href={`#${chapter}`}
            aria-label={t.chapters[chapter]}
            aria-current={isActive ? 'location' : undefined}
            className={`${styles.dotLink} ${isActive ? styles.active : ''}`}
            onClick={(event) => {
              event.preventDefault();
              navigateToChapter(chapter);
            }}
          >
            <span className={styles.tooltip}>{t.chapters[chapter]}</span>
          </a>
        );
      })}
    </aside>
  );
}
