'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import { SITE_CONFIG } from '@/domain/config/site.config';
import { getTranslation } from '@/domain/data/translations.data';
import type { LocaleCode, TranslationDictionary } from '@/domain/types/i18n.types';

interface LocaleContextValue {
  readonly locale: LocaleCode;
  readonly t: TranslationDictionary;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function resolveLocaleFromPathname(pathname: string | null): LocaleCode {
  if (!pathname) {
    return SITE_CONFIG.defaultLocale;
  }
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return 'en';
  }
  if (pathname === '/zh' || pathname.startsWith('/zh/')) {
    return 'zh';
  }
  return 'vi';
}

interface LocaleProviderProps {
  readonly children: ReactNode;
}

export function LocaleProvider({ children }: LocaleProviderProps) {
  const pathname = usePathname();
  const locale = resolveLocaleFromPathname(pathname);

  useEffect(() => {
    const htmlLang = SITE_CONFIG.localeHtmlLang[locale];
    if (document.documentElement.lang !== htmlLang) {
      document.documentElement.lang = htmlLang;
    }
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      t: getTranslation(locale),
    }),
    [locale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside LocaleProvider.');
  }
  return ctx;
}
