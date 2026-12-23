import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <p>Every case is made up. Nothing is sent to anyone, and the lab never asks for a password.</p>
        <nav aria-label="Legal">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/acceptable-use">Acceptable use</Link>
          <Link href="/security">Security</Link>
          <Link href="/copyright">Copyright</Link>
        </nav>
      </div>
    </footer>
  );
}
