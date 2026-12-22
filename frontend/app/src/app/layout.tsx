import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles/globals.css';
import '../training/training.css';
import { QueryProvider } from './query-provider';

export const metadata: Metadata = {
  title: 'Aegis Phish Lab',
  description: '126 fictional defensive cybersecurity lessons and guided investigations',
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
