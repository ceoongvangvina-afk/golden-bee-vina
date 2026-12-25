import { getCanonicalUrl, SITE_CONFIG } from '../config/site.config';
import {
  ABOUT_PILLARS,
  COMPANY_PROFILE,
  getPrimaryBusinessLine,
} from '../data/company.data';
import { getTranslation } from '../data/translations.data';
import type { LocaleCode } from '../types/i18n.types';

export type JsonLdPrimitive = string | number | boolean | null;
export type JsonLdValue =
  | JsonLdPrimitive
  | readonly JsonLdValue[]
  | { readonly [key: string]: JsonLdValue };
export type JsonLdObject = { readonly [key: string]: JsonLdValue };

export interface JsonLdGraphDocument {
  readonly '@context': 'https://schema.org';
  readonly '@graph': readonly JsonLdObject[];
}

/**
 * Builds structured Schema.org JSON-LD specifically optimized for Google Rich Results
 * and AI Answer Engines (GEO/AEO). Uses strictly verified static company constants
 * (never dynamic user input) and excludes all sensitive personal PII.
 */
export function buildLocaleJsonLd(locale: LocaleCode): JsonLdGraphDocument {
  const canonicalUrl = getCanonicalUrl(locale);
  const t = getTranslation(locale);
  const primaryService = getPrimaryBusinessLine();
  const missionPillar = ABOUT_PILLARS.find((pillar) => pillar.id === 'mission');
  const orgId = `${SITE_CONFIG.siteUrl}/#organization`;
  const websiteId = `${SITE_CONFIG.siteUrl}/#website`;
  const serviceId = `${SITE_CONFIG.siteUrl}/#service-vsic-7810`;
  const logoUrl = `${SITE_CONFIG.siteUrl}${SITE_CONFIG.logoSvgPath}`;
  const ogImageUrl = `${SITE_CONFIG.siteUrl}${SITE_CONFIG.ogImagePath}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['EmploymentAgency', 'Organization'],
        '@id': orgId,
        name: COMPANY_PROFILE.shortName,
        legalName: COMPANY_PROFILE.vietnameseLegalName,
        alternateName: [
          COMPANY_PROFILE.englishLegalName,
          COMPANY_PROFILE.chineseLegalName,
          COMPANY_PROFILE.shortName,
        ],
        url: SITE_CONFIG.siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: logoUrl,
        },
        image: ogImageUrl,
        description: t.seo.description,
        slogan: missionPillar ? missionPillar.heading[locale] : t.hero.headlineLine1,
        telephone: COMPANY_PROFILE.phoneE164,
        email: COMPANY_PROFILE.email,
        isicV4: primaryService.vsicCode,
        founder: {
          '@type': 'Person',
          name: COMPANY_PROFILE.legalRepresentativeName,
          jobTitle: COMPANY_PROFILE.legalRepresentativeRole[locale],
        },
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Thửa đất LK6-01, Tái Định Cư Long Đức',
          addressLocality: 'Xã Bình An',
          addressRegion: COMPANY_PROFILE.region,
          addressCountry: COMPANY_PROFILE.countryCode,
        },
        areaServed: [
          {
            '@type': 'AdministrativeArea',
            name: 'TP. Hồ Chí Minh, Việt Nam',
          },
          {
            '@type': 'AdministrativeArea',
            name: 'Bình Dương, Việt Nam',
          },
          {
            '@type': 'AdministrativeArea',
            name: 'Đồng Nai, Việt Nam',
          },
          {
            '@type': 'Country',
            name: 'Vietnam',
          },
        ],
        knowsLanguage: ['vi', 'en', 'zh'],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: COMPANY_PROFILE.phoneE164,
            email: COMPANY_PROFILE.email,
            contactType: 'customer service',
            areaServed: 'VN',
            availableLanguage: ['Vietnamese', 'English', 'Chinese'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: SITE_CONFIG.siteUrl,
        name: `${COMPANY_PROFILE.shortName} — ${COMPANY_PROFILE.vietnameseLegalName}`,
        publisher: {
          '@id': orgId,
        },
        inLanguage: SITE_CONFIG.localeHtmlLang[locale],
      },
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: t.seo.title,
        description: t.seo.description,
        isPartOf: {
          '@id': websiteId,
        },
        about: {
          '@id': orgId,
        },
        inLanguage: SITE_CONFIG.localeHtmlLang[locale],
      },
      {
        '@type': 'Service',
        '@id': serviceId,
        serviceType: primaryService.officialName[locale],
        name: `${primaryService.officialName[locale]} (VSIC ${primaryService.vsicCode})`,
        description: primaryService.description[locale],
        provider: {
          '@id': orgId,
        },
        areaServed: [
          {
            '@type': 'AdministrativeArea',
            name: 'TP. Hồ Chí Minh, Việt Nam',
          },
          {
            '@type': 'AdministrativeArea',
            name: 'Bình Dương, Việt Nam',
          },
          {
            '@type': 'AdministrativeArea',
            name: 'Đồng Nai, Việt Nam',
          },
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: primaryService.officialName[locale],
          itemListElement: primaryService.modules.map((mod) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: mod.title[locale],
              description: mod.summary[locale],
            },
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: COMPANY_PROFILE.shortName,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };
}

/**
 * Safely serializes static JSON-LD data by escaping HTML/script-breaking characters
 * (`<`, `>`, `&`, U+2028, U+2029) so the output cannot prematurely terminate a script tag.
 */
export function serializeJsonLdSafe(document: JsonLdGraphDocument): string {
  return JSON.stringify(document)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
