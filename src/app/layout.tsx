import type { Metadata, Viewport } from 'next';
import { Noto_Sans_SC, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { LocaleProvider } from '@/application/context/LocaleContext';
import { SceneStateProvider } from '@/application/context/SceneStateContext';
import { SITE_CONFIG } from '@/domain/config/site.config';
import { buildLocaleMetadata } from '@/domain/seo/metadata.builder';
import { ThreeCanvasStage } from '@/presentation/components/organisms/ThreeCanvasStage';
import '@/presentation/styles/tokens.css';
import '@/presentation/styles/globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-jakarta',
});

const notoSansSc = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  display: 'swap',
  variable: '--font-noto-sc',
});

export const metadata: Metadata = {
  ...buildLocaleMetadata(SITE_CONFIG.defaultLocale),
  icons: {
    icon: SITE_CONFIG.logoSvgPath,
  },
};

export const viewport: Viewport = {
  themeColor: '#070e1a',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="vi"
      className={`${plusJakartaSans.variable} ${notoSansSc.variable}`}
    >
      <body>
        <LocaleProvider>
          <SceneStateProvider>
            <ThreeCanvasStage />
            {children}
          </SceneStateProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
