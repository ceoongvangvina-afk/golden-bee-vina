import type { Metadata } from 'next';
import { buildLocaleMetadata } from '@/domain/seo/metadata.builder';
import { JsonLdScript } from '@/presentation/components/atoms/JsonLdScript';
import { LandingPageView } from '@/presentation/components/organisms/LandingPageView';

export const metadata: Metadata = buildLocaleMetadata('vi');

export default function VietnameseHomePage() {
  return (
    <>
      <JsonLdScript locale="vi" />
      <LandingPageView locale="vi" />
    </>
  );
}
