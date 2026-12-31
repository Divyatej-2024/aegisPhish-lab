import Link from 'next/link';
import { CommandDeck } from '@/deck/CommandDeck';
import { SampleCase } from '@/components/SampleCase';
import { lessons } from '@/training/lessons';
import { stories } from '@/simulations/stories';
import { challenges } from './ctf/challenges';
import { allLessons, areas } from '@/curriculum/catalog';

export default function HomePage() {
  return (
    <main className="page home">
      <CommandDeck>
        <h1>Check the request before you act on it</h1>
        <p className="lead">Look at what arrived, compare it with a record you trust, then decide. Everything here is made up, so you can afford to be wrong.</p>
        <div className="actions">
          <Link className="button primary" href="/inbox">Open a new inbox</Link>
          <Link className="button" href="/simulations">Face an attack</Link>
        </div>
      </CommandDeck>
      <section className="try" aria-labelledby="try-title">
        <div>
          <h2 id="try-title">Try one now</h2>
          <p>Nothing here is saved, and you do not need an account.</p>
        </div>
        <SampleCase />
      </section>
      <section className="ways" aria-labelledby="ways-title">
        <h2 id="ways-title">Six ways to practise</h2>
        <ul>
          <li><Link href="/inbox">Inbox</Link><p>Eight new messages every time. Spot the tricks, and it gets harder as you improve.</p></li>
          <li><Link href="/simulations">Simulations</Link><p>{stories.length} attacks that unfold in three steps. Each choice has a consequence, and the attacker does not give up.</p></li>
          <li><Link href="/training">Cases</Link><p>{lessons.length} investigations, from a strange email to a full incident. Each ends with a report you can copy.</p></li>
          <li><Link href="/curriculum">Curriculum</Link><p>{allLessons.length} short lessons across {areas.length} security areas. Each gives you some evidence to read and a question to answer.</p></li>
          <li><Link href="/ctf">CTF</Link><p>{challenges.length} challenges with hints, from quick questions to evidence you decode yourself.</p></li>
          <li><Link href="/checker">Checker</Link><p>Paste a suspicious message and see its warning signs explained. It never leaves your browser.</p></li>
        </ul>
      </section>
    </main>
  );
}
