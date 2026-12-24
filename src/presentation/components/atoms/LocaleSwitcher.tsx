'use client';

import Link from 'next/link';
import { SITE_CONFIG } from '@/domain/config/site.config';
import type { LocaleCode } from '@/domain/types/i18n.types';
import styles from './LocaleSwitcher.module.css';

interface LocaleSwitcherProps {
  readonly currentLocale: LocaleCode;
  readonly ariaLabel: string;
}

const LABELS: Readonly<Record<LocaleCode, string>> = {
  vi: 'VI',
  en: 'EN',
  zh: '中文',
};

export function LocaleSwitcher({ currentLocale, ariaLabel }: LocaleSwitcherProps) {
  return (
    <div className={styles.switcher} role="navigation" aria-label={ariaLabel} data-ui-panel="true">
      {SITE_CONFIG.supportedLocales.map((code) => {
        const isActive = code === currentLocale;
        return (
          <Link
            key={code}
            href={SITE_CONFIG.localePaths[code]}
            scroll={false}
            hrefLang={SITE_CONFIG.localeHrefLang[code]}
            aria-current={isActive ? 'page' : undefined}
            className={`${styles.item} ${isActive ? styles.active : ''}`}
          >
            {LABELS[code]}
          </Link>
        );
      })}
    </div>
  );
}
