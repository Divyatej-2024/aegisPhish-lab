'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { configured } from '@/account/cloud';
import { useLearner } from '@/account/LearnerProvider';

const LINKS = [
  { href: '/inbox', label: 'Inbox' },
  { href: '/simulations', label: 'Simulations' },
  { href: '/training', label: 'Cases' },
  { href: '/curriculum', label: 'Curriculum' },
  { href: '/ctf', label: 'CTF' },
  { href: '/checker', label: 'Checker' },
  { href: '/progress', label: 'Progress' },
] as const;

export function SiteHeader() {
  const path = usePathname();
  const { learner } = useLearner();
  return (
    <header className="bar">
      <Link href="/" className="wordmark">Aegis Phish Lab</Link>
      <nav aria-label="Main">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path?.startsWith(href) ? 'page' : undefined}>{label}</Link>
        ))}
        {configured && <Link href="/account" aria-current={path === '/account' ? 'page' : undefined}>{learner?.email ? 'Account' : 'Sign in'}</Link>}
      </nav>
    </header>
  );
}
