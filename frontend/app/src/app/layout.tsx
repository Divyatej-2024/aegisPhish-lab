import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@fontsource/oxanium/latin-600.css';
import '@fontsource/oxanium/latin-700.css';
import '../styles/aegis.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { LearnerProvider } from '@/account/LearnerProvider';
import { DepthEffects } from '@/deck/DepthEffects';
import { PwaRegistration } from './pwa-registration';

export const metadata: Metadata = {
  title: { default: 'Aegis Phish Lab', template: '%s | Aegis Phish Lab' },
  description: 'Practise spotting phishing with live inboxes, step-by-step attacks, 126 cases, short lessons and CTF challenges. Everything is made up.',
  applicationName: 'Aegis Phish Lab',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Aegis Lab' },
  icons: { icon: '/aegis-icon.svg', apple: '/aegis-icon.svg' },
};

export const viewport: Viewport = {
  themeColor: [
    { color: '#101827' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <PwaRegistration />
        <DepthEffects />
        <LearnerProvider>
          <SiteHeader />
          <div id="main">{children}</div>
        </LearnerProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
