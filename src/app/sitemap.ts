import type { MetadataRoute } from 'next';
import { getCanonicalUrl, SITE_CONFIG } from '@/domain/config/site.config';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-24');
  const languageAlternates = {
    [SITE_CONFIG.localeHrefLang.vi]: getCanonicalUrl('vi'),
    [SITE_CONFIG.localeHrefLang.en]: getCanonicalUrl('en'),
    [SITE_CONFIG.localeHrefLang.zh]: getCanonicalUrl('zh'),
  };

  return SITE_CONFIG.supportedLocales.map((locale) => ({
    url: getCanonicalUrl(locale),
    lastModified,
    changeFrequency: 'monthly',
    priority: locale === SITE_CONFIG.defaultLocale ? 1.0 : 0.9,
    alternates: {
      languages: languageAlternates,
    },
  }));
}
