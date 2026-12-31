'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLearner } from '@/account/LearnerProvider';
import { parts } from '@/account/parts';
import { areas } from '@/curriculum/catalog';

export default function ProgressPage() {
  const { ready, learner, progress, error } = useLearner();
  const [note, setNote] = useState('');
  const all = parts(progress);
  const next = all.find((p) => p.value === 0) ?? [...all].sort((a, b) => a.value / a.max - b.value / b.max)[0];
  const allDone = all.every((p) => p.value >= p.max);
  const doneAreas = areas.filter((a) => a.lessons.every((l) => progress.lessons.includes(l.id)));

  const copy = async () => {
    const lines = ['# Aegis Phish Lab: my progress', '', ...all.map((p) => `- ${p.name}: ${p.value} of ${p.max}`), ...(doneAreas.length ? ['', `Areas finished: ${doneAreas.map((a) => a.name).join(', ')}`] : []), '', 'Practice results from made-up scenarios. This is not a qualification.'];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setNote('Copied. Paste it wherever you like.');
    } catch {
      setNote('Your browser blocked copying.');
    }
  };

  if (!ready) return <main className="page"><h1>Your progress</h1><p role="status">Loading</p></main>;
  return (
    <main className="page narrow">
      <h1>Your progress</h1>
      <p className="lead">{allDone ? 'You have finished everything. The inbox makes new messages every time, so there is always more practice.' : `Suggested next: ${next.label.toLowerCase()}, now ${next.value} of ${next.max}.`}</p>
      {error && <p role="alert" className="feedback review">{error}</p>}
      <div className="actions">
        <Link className="button primary" href={allDone ? '/inbox' : next.href}>{allDone ? 'Open a new inbox' : 'Go there'}</Link>
        <button type="button" onClick={copy}>Copy a summary</button>
      </div>
      <p role="status">{note}</p>
      <ul className="totals">
        {all.map((p) => (
          <li key={p.href}>
            <Link href={p.href}>{p.name}</Link> <b>{p.value} of {p.max}</b>
            <progress max={p.max} value={p.value} aria-label={p.name} />
          </li>
        ))}
      </ul>
      <p className="quiet">{learner ? 'Saved online in your account.' : 'Saved in this browser only.'} These are practice results, not a qualification.</p>
    </main>
  );
}
