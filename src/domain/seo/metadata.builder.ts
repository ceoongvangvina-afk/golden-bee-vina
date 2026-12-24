import type { Metadata } from 'next';
import { getCanonicalUrl, SITE_CONFIG } from '../config/site.config';
import { COMPANY_PROFILE } from '../data/company.data';
import { getTranslation } from '../data/translations.data';
import type { LocaleCode } from '../types/i18n.types';

export function buildLocaleMetadata(locale: LocaleCode): Metadata {
  const t = getTranslation(locale);
  const canonicalUrl = getCanonicalUrl(locale);
  const ogImageUrl = `${SITE_CONFIG.siteUrl}${SITE_CONFIG.ogImagePath}`;

  const alternateLanguages: Record<string, string> = {
    [SITE_CONFIG.localeHrefLang.vi]: getCanonicalUrl('vi'),
    [SITE_CONFIG.localeHrefLang.en]: getCanonicalUrl('en'),
    [SITE_CONFIG.localeHrefLang.zh]: getCanonicalUrl('zh'),
    'x-default': getCanonicalUrl(SITE_CONFIG.defaultLocale),
  };

  const alternateOgLocales = SITE_CONFIG.supportedLocales
    .filter((code) => code !== locale)
    .map((code) => SITE_CONFIG.localeOgCode[code]);

  return {
    metadataBase: new URL(SITE_CONFIG.siteUrl),
    title: t.seo.title,
    description: t.seo.description,
    keywords: [...t.seo.keywords],
    authors: [{ name: COMPANY_PROFILE.englishLegalName }],
    creator: COMPANY_PROFILE.shortName,
    publisher: COMPANY_PROFILE.vietnameseLegalName,
    alternates: {
      canonical: canonicalUrl,
      languages: alternateLanguages,
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      siteName: `${COMPANY_PROFILE.shortName} — ${COMPANY_PROFILE.vietnameseLegalName}`,
      locale: SITE_CONFIG.localeOgCode[locale],
      alternateLocale: alternateOgLocales,
      title: t.seo.ogTitle,
      description: t.seo.ogDescription,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: t.seo.ogImageAlt,
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t.seo.ogTitle,
      description: t.seo.ogDescription,
      images: [ogImageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    },
    category: 'Employment Services',
  };
}
