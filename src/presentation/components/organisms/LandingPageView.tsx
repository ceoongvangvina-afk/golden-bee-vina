'use client';

import { useLiquidGlassPhysics } from '@/application/hooks/useLiquidGlassPhysics';
import { useScrollChoreography } from '@/application/hooks/useScrollChoreography';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode } from '@/domain/types/i18n.types';
import { ChapterProgressRail } from '../molecules/ChapterProgressRail';
import { MobileBottomDock } from '../molecules/MobileBottomDock';
import { NavigationBar } from '../molecules/NavigationBar';
import { AboutSection } from './AboutSection';
import { ContactSection } from './ContactSection';
import { CorporateFooter } from './CorporateFooter';
import { HeroSection } from './HeroSection';
import { ProcessSection } from './ProcessSection';
import { ServicesSection } from './ServicesSection';
import styles from './LandingPageView.module.css';

interface LandingPageViewProps {
  readonly locale: LocaleCode;
}

export function LandingPageView({ locale }: LandingPageViewProps) {
  useScrollChoreography();
  useLiquidGlassPhysics();
  const t = getTranslation(locale);

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t.nav.skipToContent}
      </a>
      <NavigationBar locale={locale} />
      <ChapterProgressRail locale={locale} />
      <main id="main-content" className={styles.main}>
        <HeroSection locale={locale} />
        <AboutSection locale={locale} />
        <ServicesSection locale={locale} />
        <ProcessSection locale={locale} />
        <ContactSection locale={locale} />
      </main>
      <CorporateFooter locale={locale} />
      <MobileBottomDock locale={locale} />
    </>
  );
}
