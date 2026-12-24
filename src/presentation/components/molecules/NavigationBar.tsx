'use client';

import { Phone } from 'lucide-react';
import { useSceneState } from '@/application/context/SceneStateContext';
import { SITE_CONFIG } from '@/domain/config/site.config';
import { COMPANY_PROFILE } from '@/domain/data/company.data';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import type { SceneChapterId } from '@/domain/types/scene.types';
import { LocaleSwitcher } from '../atoms/LocaleSwitcher';
import styles from './NavigationBar.module.css';

interface NavigationBarProps {
  readonly locale: LocaleCode;
}

export function NavigationBar({ locale }: NavigationBarProps) {
  const t = getTranslation(locale);
  const { navigateToChapter } = useSceneState();

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    chapter: SceneChapterId
  ): void => {
    event.preventDefault();
    navigateToChapter(chapter);
  };

  return (
    <header className={styles.header} data-ui-panel="true">
      <div className={styles.inner} data-liquid-glass="true">
        <a
          href="#hero"
          className={styles.brand}
          onClick={(e) => handleNavClick(e, 'hero')}
        >
          <span className={styles.brandMark}>
            <img
              src={SITE_CONFIG.logoSvgPath}
              alt="Golden Bee Logo"
              className={styles.brandImage}
              width={30}
              height={30}
            />
          </span>
          <span className={styles.wordmark}>
            GOLDEN <span className={styles.wordmarkGold}>BEE</span>
          </span>
        </a>

        <nav className={styles.navLinks} aria-label="Primary navigation">
          <a
            href="#about"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, 'about')}
          >
            {t.nav.about}
          </a>
          <a
            href="#services"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, 'services')}
          >
            {t.nav.services}
          </a>
          <a
            href="#process"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, 'process')}
          >
            {t.nav.process}
          </a>
          <a
            href="#contact"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, 'contact')}
          >
            {t.nav.contact}
          </a>
        </nav>

        <div className={styles.controls}>
          <LocaleSwitcher currentLocale={locale} ariaLabel={t.nav.languageLabel} />

          <a
            href={COMPANY_PROFILE.phoneHref}
            className={styles.hotlineIconBtn}
            aria-label={`${t.contact.hotlineLabel}: ${t.nav.callNow}`}
          >
            <Phone size={15} aria-hidden="true" />
          </a>

          <a href={COMPANY_PROFILE.phoneHref} className={styles.hotlineBtn}>
            <Phone size={14} aria-hidden="true" />
            <span>{t.nav.callNow}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
