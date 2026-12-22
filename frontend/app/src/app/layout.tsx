import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../styles/globals.css';
import '../training/training.css';
import '../styles/aegis-identity.css';
import '../styles/aegis-home.css';
import '../styles/aegis-learning.css';
import '../styles/aegis-legal.css';
import { QueryProvider } from './query-provider';
import { PwaRegistration } from './pwa-registration';

export const metadata: Metadata = {
  title: { default: 'Aegis Phish Lab', template: '%s | Aegis Phish Lab' },
  description: 'A defensive cybersecurity learning academy built around fictional scenarios.',
  applicationName: 'Aegis Phish Lab',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Aegis Lab' },
  icons: { icon: '/aegis-icon.svg', apple: '/aegis-icon.svg' },
};

export const viewport: Viewport = { themeColor: '#6654d9' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-background text-white">
        <QueryProvider><PwaRegistration />{children}</QueryProvider>
      </body>
    </html>
  );
}
