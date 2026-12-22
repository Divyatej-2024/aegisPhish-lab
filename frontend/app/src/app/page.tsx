'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

const paths = [
  { number: '01', title: 'Read the signals', detail: 'Study sender identity, domain clues, language and unusual requests.' },
  { number: '02', title: 'Investigate safely', detail: 'Work through synthetic evidence without contacting real people or systems.' },
  { number: '03', title: 'Choose a response', detail: 'Practise verification, reporting and account-protection decisions.' },
];

export default function HomePage() {
  return (
    <main className="aegis-home min-h-screen">
      <div className="aegis-home-inner mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <nav className="aegis-home-nav flex items-center justify-between gap-4">
          <Link href="/" className="aegis-wordmark"><span className="aegis-symbol">A</span><span>AEGIS <i>PHISH LAB</i></span></Link>
          <div className="flex flex-wrap items-center gap-5"><Link href="/training">Academy</Link><Link href="/curriculum">Curriculum</Link><Link href="/ctf">CTF</Link><Link href="/login">Learner sign in</Link><Link href="/legal">Legal & Security</Link></div>
        </nav>
        <section className="aegis-hero grid gap-12 py-16 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:py-24">
          <div className="space-y-7">
            <p className="aegis-kicker">DEFENSIVE CYBERSECURITY • LEARN BY INVESTIGATING</p>
            <motion.h1 initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.45}} className="aegis-headline">Think clearly.<br/><span>Spot the signal.</span><br/>Respond with confidence.</motion.h1>
            <p className="aegis-intro">A practical learning academy for recognising suspicious activity, examining fictional evidence and building safer digital habits.</p>
            <div className="flex flex-wrap gap-3">
              <Link className="aegis-cta" href="/training">Enter the academy <span aria-hidden="true">↗</span></Link>
              <Link className="aegis-secondary" href="/register">Create learner account</Link>
            </div>
            <p className="aegis-safety">SIMULATED LEARNING ONLY · NO REAL RECIPIENTS · NO CREDENTIAL COLLECTION</p>
          </div>
          <div className="aegis-brief" aria-label="Learning pathway preview">
            <div className="aegis-brief-top"><span>FIELD GUIDE / 001</span><span className="aegis-live-dot">● LEARNING MODE</span></div>
            <div className="aegis-orbit"><div className="aegis-orbit-ring"><div className="aegis-orbit-core">A</div></div><span className="orbit-tag tag-one">VERIFY</span><span className="orbit-tag tag-two">ANALYSE</span><span className="orbit-tag tag-three">REPORT</span></div>
            <div className="aegis-brief-bottom"><span>DEFENSIVE PRACTICE</span><strong>126 guided lessons</strong></div>
          </div>
        </section>
        <section className="aegis-paths">
          <div className="aegis-section-heading"><p className="aegis-kicker">A METHOD, NOT A GUESS</p><h2>Build your response instinct.</h2></div>
          <div className="grid gap-4 md:grid-cols-3">{paths.map(path=><article className="aegis-path-card" key={path.number}><span>{path.number}</span><h3>{path.title}</h3><p>{path.detail}</p></article>)}</div>
        </section>
        <footer className="aegis-home-footer"><span>AEGIS PHISH LAB</span><span>Fictional scenarios. Defensive skills. Safer decisions.</span><nav aria-label="Legal information" className="flex flex-wrap gap-4"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/copyright">Copyright</Link><Link href="/acceptable-use">Acceptable use</Link><Link href="/security">Security</Link></nav></footer>
      </div>
    </main>
  );
}
