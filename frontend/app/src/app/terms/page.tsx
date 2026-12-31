import Link from 'next/link';

export const metadata = { title: 'Terms of Use' };

export default function TermsPage() {
 return <main className="aegis-legal"><article className="aegis-legal-wrap">
  <Link href="/legal" className="aegis-back-link">Back to the legal centre</Link>
  <header className="aegis-legal-hero"><h1>Terms of Use</h1><p>These draft terms govern access to Aegis Phish Lab, an educational platform for defensive cybersecurity learning using fictional scenarios. The operator should obtain legal review and complete the operator details before public launch.</p><p className="aegis-legal-updated">Last reviewed: 22 December 2026 · Draft for operator verification</p></header>
  <div className="aegis-legal-content">
   <h2>1. Acceptance and eligibility</h2><p>By accessing the service, you agree to these terms and the Acceptable Use & Safety rules. If you do not agree, do not use the service. The operator must publish the minimum age and any account eligibility requirements before enabling registration.</p>
   <h2>2. Educational purpose only</h2><p>Aegis provides explanations, fictional case studies, defensive exercises and synthetic CTF-style knowledge checks. It is not a penetration-testing authorisation, incident-response consultancy, legal service, certification authority or guarantee of employment or professional competence.</p>
   <h2>3. Authorised use</h2><p>Use the platform only for lawful learning and defensive activities in environments you own or are explicitly authorised to test. You must not use its material to target real people, organisations, accounts, devices or networks without documented permission and an appropriate scope.</p>
   <h2>4. Prohibited conduct</h2><ul><li>Attempting unauthorised access, disruption, interception, surveillance or data extraction.</li><li>Creating or distributing deceptive messages, credential-harvesting pages, malware, or harmful payloads to target real users.</li><li>Uploading personal, confidential, unlawful or third-party data without a lawful basis and permission.</li><li>Bypassing access controls, abusing accounts, scraping the service at scale, or interfering with its availability.</li><li>Misrepresenting training results, certificates or platform affiliation.</li></ul>
   <h2>5. Accounts and security</h2><p>You are responsible for keeping account credentials confidential and notifying the operator if you suspect account misuse. The operator may suspend access to protect users, investigate suspected abuse or comply with law. Do not share another person's account.</p>
   <h2>6. Intellectual property</h2><p>The repository's software licence is stated in the root LICENSE file. That licence does not automatically grant rights to trademarks, logos, third-party assets, external references, or all separately supplied learning content. See Copyright & Licensing for details.</p>
   <h2>7. Availability and changes</h2><p>The service may change, be interrupted, or be withdrawn. Learning content may contain errors or become outdated. The operator may remove content or suspend accounts where reasonably necessary for security, legal compliance or service maintenance.</p>
   <h2>8. Disclaimers and liability</h2><p>To the extent permitted by law, the service is provided for educational purposes without a promise that content is complete, error-free, suitable for a particular purpose or sufficient to secure any system. Nothing in these terms excludes or limits liability that cannot lawfully be excluded, including applicable consumer rights, liability for fraud, or liability for death or personal injury caused by negligence.</p>
   <h2>9. Governing law</h2><p>These terms should identify the operator's appropriate governing law and courts after legal review. If the operator is established in England and Wales, the intended governing law may be the law of England and Wales, subject to mandatory consumer protections and jurisdiction rules. Do not use this clause until the operator's establishment and user audience have been confirmed.</p>
   <h2>10. Contact and complaints</h2><p>Insert the operator's legal name and monitored contact details before launch. If you believe the service has been misused, report the concern using the published contact route.</p>
  </div>
 </article></main>;
}
