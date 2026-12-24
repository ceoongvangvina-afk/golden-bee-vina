import {
  buildLocaleJsonLd,
  serializeJsonLdSafe,
} from '@/domain/seo/jsonld.builder';
import type { LocaleCode } from '@/domain/types/i18n.types';

interface JsonLdScriptProps {
  readonly locale: LocaleCode;
}

/**
 * Emits pre-rendered Schema.org JSON-LD (@graph) for Search Engines & AI Answer Engines.
 * Input originates exclusively from static verified domain constants (zero user input)
 * and passes through HTML/script-breaking escape sanitization.
 */
export function JsonLdScript({ locale }: JsonLdScriptProps) {
  const payload = serializeJsonLdSafe(buildLocaleJsonLd(locale));
  return <script type="application/ld+json">{payload}</script>;
}
