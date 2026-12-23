import Link from 'next/link';

const documents = [
  {href:'/terms',title:'Terms of Use',detail:'Conditions for using the learning platform and its simulations.'},
  {href:'/privacy',title:'Privacy Notice',detail:'What data may be processed, where it may be stored and your choices.'},
  {href:'/copyright',title:'Copyright & Licensing',detail:'Software licence, learning content, third-party materials and permitted reuse.'},
  {href:'/acceptable-use',title:'Acceptable Use & Safety',detail:'Boundaries for authorised, defensive and educational use.'},
  {href:'/security',title:'Security & Vulnerability Reporting',detail:'Platform safeguards, limitations and responsible disclosure.'},
] as const;

export default function LegalPage() {
  return <main className="aegis-legal"><div className="aegis-legal-wrap">
    <Link href="/" className="aegis-back-link">← Aegis Phish Lab</Link>
    <header className="aegis-legal-hero"><p className="aegis-eyebrow">TRANSPARENCY / TRUST / RESPONSIBLE LEARNING</p><h1>Legal, privacy & security centre.</h1><p>Read the rules and safeguards that apply to Aegis Phish Lab. These documents describe the intended educational service and must be checked against the actual deployment, providers and applicable law before public commercial use.</p><p className="aegis-legal-updated">Document review date: 22 December 2026 · Draft service policies, not legal advice.</p></header>
    <div className="aegis-legal-card-grid">{documents.map((item)=><Link className="aegis-legal-card" href={item.href} key={item.href}><strong>{item.title} →</strong><span>{item.detail}</span></Link>)}</div>
    <div className="aegis-legal-note">Important: Aegis is an educational project. Publishing these pages does not by itself establish legal compliance, a security certification, or a guarantee that every deployment has the controls described. The operator must verify and maintain the actual configuration.</div>
    <footer className="aegis-legal-footer"><Link href="/">Home</Link><Link href="/training">Academy</Link><Link href="/curriculum">Curriculum</Link><Link href="/ctf">CTF</Link></footer>
  </div></main>;
}
