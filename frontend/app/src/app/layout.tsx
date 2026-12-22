import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles/globals.css';
import '../training/training.css';
import '../styles/aegis-identity.css';
import '../styles/aegis-home.css';
import { QueryProvider } from './query-provider';
import { PwaRegistration } from './pwa-registration';

export const metadata: Metadata = {
  title: 'Aegis Phish Lab',
  description: 'A defensive cybersecurity learning academy built around fictional scenarios.',
  applicationName: 'Aegis Phish Lab',
  manifest: '/manifest.webmanifest',
  themeColor: '#6654d9',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Aegis Lab' },
  icons: { icon: '/aegis-icon.svg', apple: '/aegis-icon.svg' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-background text-white">
        <QueryProvider><PwaRegistration />{children}</QueryProvider>
      </body>
    </html>
  );
}
