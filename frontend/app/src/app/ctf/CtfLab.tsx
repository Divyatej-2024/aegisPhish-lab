'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLearner } from '@/account/LearnerProvider';
import { ConfirmButton } from '@/components/ConfirmButton';
import { ShortAnswer } from '@/components/ShortAnswer';
import { challenges } from './challenges';

const domains = [...new Set(challenges.map((c) => c.domain))];

export default function CtfLab() {
  const { progress, error, save } = useLearner();
  const solved = progress.ctf;
  const [filter, setFilter] = useState('All');
  const [notice, setNotice] = useState('');
  const [round, setRound] = useState(0);
  const visible = challenges.filter((c) => filter === 'All' || c.domain === filter);

  return (
    <main className="page">
      <h1>{solved.length === challenges.length ? 'All flags captured' : `${solved.length} of ${challenges.length} flags captured`}</h1>
      <p className="lead">Short security questions with one right answer. Everything is made up and works offline.</p>
      <progress max={challenges.length} value={solved.length} aria-label="Flags captured" />
      <div className="controls">
        <label><span>Topic</span><select value={filter} onChange={(e) => setFilter(e.target.value)}><option>All</option>{domains.map((d) => <option key={d}>{d}</option>)}</select></label>
        <ConfirmButton label="Clear my flags" question="Clear your saved flags?" confirm="Yes, clear them" disabled={!solved.length} onConfirm={async () => { if (await save({ ctf: [] })) { setRound(round + 1); setNotice('Saved flags cleared.'); } }} />
      </div>
      <p role="status">{error || notice}</p>
      <ul className="questions">
        {visible.map((c) => (
          <li key={`${round}-${c.id}`}>
            <h2>{c.title}</h2>
            <p className="quiet">{c.domain}, {c.level.toLowerCase()}</p>
            <p>{c.prompt}</p>
            <ShortAnswer id={c.id} accepted={c.answers} explanation={c.explanation} hint={c.hint} solved={solved.includes(c.id)} onSolved={() => { if (!solved.includes(c.id)) void save({ ctf: [...solved, c.id] }); }} />
          </li>
        ))}
      </ul>
      <p>Want the background first? <Link href="/curriculum">Browse the curriculum</Link>.</p>
    </main>
  );
}
