import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/domain/types/company.types';
import type { LocaleCode } from '@/domain/types/i18n.types';
import styles from './FaqAccordion.module.css';

interface FaqAccordionProps {
  readonly items: readonly FaqItem[];
  readonly locale: LocaleCode;
}

/**
 * Semantic <details>/<summary> pre-rendered for Search & AI Engines while staying
 * visually collapsed by default to keep the 3D showcase clean and airy.
 */
export function FaqAccordion({ items, locale }: FaqAccordionProps) {
  return (
    <div className={styles.accordion} data-ui-panel="true">
      {items.map((item) => (
        <details
          key={item.id}
          className={styles.item}
          data-liquid-glass="true"
          data-liquid-tilt="true"
        >
          <summary className={styles.summary}>
            <span>{item.question[locale]}</span>
            <ChevronDown size={17} className={styles.chevron} aria-hidden="true" />
          </summary>
          <p className={styles.answer}>{item.answer[locale]}</p>
        </details>
      ))}
    </div>
  );
}
