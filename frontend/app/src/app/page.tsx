import Link from 'next/link';
import { SampleCase } from '@/components/SampleCase';
import { lessons, modules } from '@/training/lessons';
import { challenges } from './ctf/challenges';
import { learningPaths } from '@/curriculum/catalog';

export default function HomePage() {
  return (
    <main className="page">
      <div className="hero">
        <div>
          <h1>Check the request before you act on it</h1>
          <p className="lead">Look at what arrived, compare it with a record you trust, then decide. Practise on {lessons.length} made-up cases across {modules.length} topics.</p>
          <div className="actions">
            <Link className="button primary" href="/inbox">Open a new inbox</Link>
            <Link className="button" href="/training">Browse the cases</Link>
          </div>
          <p className="quiet">No account needed. Progress is saved in your browser.</p>
        </div>
        <SampleCase />
      </div>
      <section className="ways" aria-labelledby="ways-title">
        <h2 id="ways-title">Four ways to practise</h2>
        <ul>
          <li><Link href="/inbox">Inbox</Link><p>Eight new messages every time. Spot the tricks, and it gets harder as you improve.</p></li>
          <li><Link href="/training">Cases</Link><p>{lessons.length} investigations, from a strange email to a full incident. Each ends with a report you can copy.</p></li>
          <li><Link href="/curriculum">Curriculum</Link><p>{learningPaths.length} study outlines across 15 security areas, plus a seven-part cryptography course.</p></li>
          <li><Link href="/ctf">CTF</Link><p>{challenges.length} short questions with hints. All offline, with no live targets.</p></li>
        </ul>
      </section>
    </main>
  );
}
