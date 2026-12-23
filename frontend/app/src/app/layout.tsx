import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '../styles/aegis.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { LearnerProvider } from '@/account/LearnerProvider';
import { PwaRegistration } from './pwa-registration';

export const metadata: Metadata = {
  title: { default: 'Aegis Phish Lab', template: '%s | Aegis Phish Lab' },
  description: 'Practise checking suspicious messages, payments and sign-ins with 126 made-up cases.',
  applicationName: 'Aegis Phish Lab',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Aegis Lab' },
  icons: { icon: '/aegis-icon.svg', apple: '/aegis-icon.svg' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#23607f' },
    { media: '(prefers-color-scheme: dark)', color: '#1d4a61' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <PwaRegistration />
        <LearnerProvider>
          <SiteHeader />
          <div id="main">{children}</div>
        </LearnerProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
