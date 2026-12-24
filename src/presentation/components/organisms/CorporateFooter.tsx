import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import { LocaleSwitcher } from '../atoms/LocaleSwitcher';
import styles from './CorporateFooter.module.css';

interface CorporateFooterProps {
  readonly locale: LocaleCode;
}

export function CorporateFooter({ locale }: CorporateFooterProps) {
  const t = getTranslation(locale);

  return (
    <footer className={styles.footer} data-ui-panel="true">
      <div className={styles.inner} data-liquid-glass="true">
        <div className={styles.brandGroup}>
          <span className={styles.wordmark}>
            GOLDEN <span className={styles.gold}>BEE</span>
          </span>
          <span className={styles.legalLine}>{t.footer.legalLine}</span>
        </div>

        <LocaleSwitcher currentLocale={locale} ariaLabel={t.nav.languageLabel} />
      </div>
    </footer>
  );
}
