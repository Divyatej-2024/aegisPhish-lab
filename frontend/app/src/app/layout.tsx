import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles/globals.css';
import { QueryProvider } from './query-provider';

export const metadata: Metadata = {
  title: 'Aegis Phish Lab',
  description: 'Human Attack Surface Training Platform',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-background text-white">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
