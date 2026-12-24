export type LocaleCode = 'vi' | 'en' | 'zh';

export type LocalizedText = Readonly<Record<LocaleCode, string>>;

export type LocalizedList = Readonly<Record<LocaleCode, readonly string[]>>;

export interface SeoMetadataContent {
  readonly title: string;
  readonly description: string;
  readonly keywords: readonly string[];
  readonly ogTitle: string;
  readonly ogDescription: string;
  readonly ogImageAlt: string;
}

export interface TranslationDictionary {
  readonly seo: SeoMetadataContent;
  readonly nav: {
    readonly about: string;
    readonly services: string;
    readonly process: string;
    readonly contact: string;
    readonly callNow: string;
    readonly skipToContent: string;
    readonly languageLabel: string;
  };
  readonly chapters: {
    readonly hero: string;
    readonly about: string;
    readonly services: string;
    readonly process: string;
    readonly contact: string;
  };
  readonly hero: {
    readonly brandTag: string;
    readonly headlineLine1: string;
    readonly headlineLine2: string;
    readonly subheadline: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
    readonly scrollPrompt: string;
  };
  readonly about: {
    readonly eyebrow: string;
    readonly title: string;
    readonly lead: string;
    readonly toggleExploded: string;
    readonly toggleAssembled: string;
    readonly layerBee: string;
    readonly layerGear: string;
    readonly layerFactory: string;
    readonly labelLegalName: string;
    readonly labelCharterCapital: string;
    readonly labelRepresentative: string;
    readonly labelHeadquarters: string;
  };
  readonly services: {
    readonly eyebrow: string;
    readonly title: string;
    readonly lead: string;
    readonly targetAudienceLabel: string;
    readonly deliverablesLabel: string;
    readonly contactForModuleCta: string;
    readonly resetCameraLabel: string;
    readonly drawerCloseLabel: string;
  };
  readonly process: {
    readonly eyebrow: string;
    readonly title: string;
    readonly lead: string;
  };
  readonly faq: {
    readonly title: string;
  };
  readonly contact: {
    readonly eyebrow: string;
    readonly title: string;
    readonly lead: string;
    readonly hotlineTitle: string;
    readonly hotlineAction: string;
    readonly emailTitle: string;
    readonly emailAction: string;
    readonly addressTitle: string;
    readonly addressAction: string;
    readonly copyLabel: string;
    readonly copiedLabel: string;
  };
  readonly footer: {
    readonly legalLine: string;
  };
  readonly fallback: {
    readonly webglNotice: string;
  };
}
