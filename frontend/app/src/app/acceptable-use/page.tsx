import Link from 'next/link';

export const metadata = { title: 'Acceptable Use & Safety' };

export default function AcceptableUsePage() {
 return <main className="aegis-legal"><article className="aegis-legal-wrap">
  <Link href="/legal" className="aegis-back-link">← Legal centre</Link>
  <header className="aegis-legal-hero"><p className="aegis-eyebrow">RESPONSIBLE CYBER LEARNING</p><h1>Acceptable Use & Safety</h1><p>Aegis is designed for defensive understanding, safe analysis and authorised practice using synthetic material.</p><p className="aegis-legal-updated">Last reviewed: 22 December 2026</p></header>
  <div className="aegis-legal-content">
   <h2>Permitted learning</h2><ul><li>Study security principles, cryptography, networking, identity, governance, secure development and incident response.</li><li>Analyse fictional messages, logs, indicators and evidence supplied within the lab.</li><li>Complete conceptual CTF questions and offline exercises using synthetic data.</li><li>Practise defensive configuration and testing only in systems you own or have explicit written permission to assess.</li></ul>
   <h2>Not permitted</h2><ul><li>Targeting real people, mailboxes, websites, devices, networks or organisations without explicit authorisation and a defined scope.</li><li>Credential theft, phishing delivery, impersonation, malware deployment, destructive activity, unauthorised scanning or data exfiltration.</li><li>Using training content to evade security monitoring, bypass access controls or conceal unauthorised activity.</li><li>Entering real credentials, secrets, personal data, payment details or confidential operational data into fictional exercises.</li></ul>
   <h2>Authorisation standard</h2><p>Permission must come from the system owner or an authorised representative, cover the exact assets and techniques, define timing and limits, and include a reporting and stop procedure. A learning account or access to Aegis does not grant permission to test any external system.</p>
   <h2>Safe lab boundaries</h2><p>Exercises should use synthetic identities, reserved example domains, fabricated logs and offline answer checking. Do not connect a training exercise to real mail delivery, public targets, credential collection, recipient tracking or uncontrolled network egress.</p>
   <h2>Reporting concerns</h2><p>Stop an activity if it unexpectedly affects a real system or exposes real data. Preserve only the minimum information needed to report the issue through the operator's verified security contact. Do not continue testing to prove impact.</p>
   <h2>Enforcement</h2><p>The operator may restrict or suspend access where activity appears unsafe, unlawful or inconsistent with these rules. Where appropriate, concerns may be referred to the relevant service provider or authority.</p>
  </div><footer className="aegis-legal-footer"><Link href="/terms">Terms</Link><Link href="/security">Security</Link><Link href="/privacy">Privacy</Link></footer>
 </article></main>;
}
