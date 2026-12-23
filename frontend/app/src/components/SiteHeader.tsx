'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/training', label: 'Cases' },
  { href: '/curriculum', label: 'Curriculum' },
  { href: '/ctf', label: 'CTF' },
] as const;

export function SiteHeader() {
  const path = usePathname();
  return (
    <header className="bar">
      <Link href="/" className="wordmark">Aegis Phish Lab</Link>
      <nav aria-label="Main">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path?.startsWith(href) ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
