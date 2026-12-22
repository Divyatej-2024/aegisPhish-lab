import Link from 'next/link';

export const metadata = { title: 'Copyright & Licensing' };

export default function CopyrightPage() {
 return <main className="aegis-legal"><article className="aegis-legal-wrap">
  <Link href="/legal" className="aegis-back-link">← Legal centre</Link>
  <header className="aegis-legal-hero"><p className="aegis-eyebrow">INTELLECTUAL PROPERTY</p><h1>Copyright & Licensing</h1><p>How software, educational content, branding and third-party materials in Aegis Phish Lab may be used.</p><p className="aegis-legal-updated">Last reviewed: 22 December 2026</p></header>
  <div className="aegis-legal-content">
   <h2>1. Software licence</h2><p>The repository includes a root LICENSE file stating the MIT License. For files and contributions covered by that licence, users may use, copy, modify, merge, publish, distribute, sublicense and sell copies, subject to the licence conditions, including retention of the copyright and permission notice. The licence is provided without warranty, as stated in the licence text.</p>
   <h2>2. What the software licence does not automatically cover</h2><p>The MIT software licence should not be assumed to cover every item displayed by the service. Unless a file-specific licence says otherwise, do not assume that it grants rights to the Aegis name, logos, visual identity, product marks, separately authored lesson text, diagrams, screenshots, photographs, icons, fonts, third-party libraries, external links or content supplied by other rights holders.</p>
   <h2>3. Learning content and synthetic scenarios</h2><p>Lessons, explanations, question wording, original diagrams and fictional scenario narratives may be protected by copyright. Reuse them only where a licence or applicable law permits. Facts, general ideas, methods and concepts are not owned merely because they appear in a lesson; the original expression may be protected.</p>
   <h2>4. Third-party materials</h2><p>Third-party packages, fonts, icons, datasets and media remain subject to their own licence terms. Before redistribution, check the relevant licence, attribution requirements, trademark rules and any restrictions. Maintain a software bill of materials and third-party notices for distributed releases.</p>
   <h2>5. User submissions</h2><p>Do not submit material you do not have permission to share. The operator should define a separate, narrow licence for any user-submitted content if submissions are enabled. No broad assignment of user copyright is intended by this notice.</p>
   <h2>6. Trademarks and attribution</h2><p>“Aegis Phish Lab” and its visual identity may identify this project. The MIT licence does not grant trademark rights or imply endorsement. Do not suggest that a fork, derivative or training result is an official release unless authorised.</p>
   <h2>7. Copyright concerns</h2><p>For a rights concern, contact the operator through the verified contact details published by the repository or service maintainer. Include the work identified, the location of the material, your relationship to the rights holder and a good-faith explanation. Do not publish personal or confidential information in a public issue.</p>
   <div className="aegis-legal-note">Repository notice: the current root LICENSE file identifies “Aegis Phish Lab Contributors” and the year 2024. The project maintainer should verify the correct copyright holders, contribution history and year before distributing a formal release. Do not change ownership attribution without evidence.</div>
  </div><footer className="aegis-legal-footer"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/security">Security</Link></footer>
 </article></main>;
}
