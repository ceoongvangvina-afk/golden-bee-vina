import type { LocaleCode } from '../types/i18n.types';

const DEFAULT_FALLBACK_SITE_URL = 'https://goldenbeevina.vn';

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return DEFAULT_FALLBACK_SITE_URL;
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return DEFAULT_FALLBACK_SITE_URL;
    }
    return parsed.origin;
  } catch {
    return DEFAULT_FALLBACK_SITE_URL;
  }
}

export const SITE_CONFIG = {
  siteUrl: resolveSiteUrl(),
  brandName: 'GOLDEN BEE',
  defaultLocale: 'vi' as LocaleCode,
  supportedLocales: ['vi', 'en', 'zh'] as readonly LocaleCode[],
  localePaths: {
    vi: '/',
    en: '/en/',
    zh: '/zh/',
  } as Readonly<Record<LocaleCode, string>>,
  localeHrefLang: {
    vi: 'vi',
    en: 'en',
    zh: 'zh-Hans',
  } as Readonly<Record<LocaleCode, string>>,
  localeHtmlLang: {
    vi: 'vi',
    en: 'en',
    zh: 'zh-CN',
  } as Readonly<Record<LocaleCode, string>>,
  localeOgCode: {
    vi: 'vi_VN',
    en: 'en_US',
    zh: 'zh_CN',
  } as Readonly<Record<LocaleCode, string>>,
  logoSvgPath: '/assets/golden-bee-logo.svg',
  ogImagePath: '/assets/og-golden-bee.png',
  llmsTxtPath: '/llms.txt',
  llmsFullTxtPath: '/llms-full.txt',
} as const;

export function getCanonicalUrl(locale: LocaleCode): string {
  return `${SITE_CONFIG.siteUrl}${SITE_CONFIG.localePaths[locale]}`;
}
