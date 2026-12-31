'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLearner } from '@/account/LearnerProvider';
import { ConfirmButton } from '@/components/ConfirmButton';
import { ShortAnswer } from '@/components/ShortAnswer';
import { challenges } from './challenges';
import { Decoder } from './Decoder';

// Evidence comes first, next to the decoder.
const ordered = [...challenges.filter((c) => c.artifact), ...challenges.filter((c) => !c.artifact)];
const domains = [...new Set(ordered.map((c) => c.domain))];

export default function CtfLab() {
  const { progress, error, save } = useLearner();
  const solved = progress.ctf;
  const [filter, setFilter] = useState('All');
  const [notice, setNotice] = useState('');
  const [round, setRound] = useState(0);
  const visible = ordered.filter((c) => filter === 'All' || c.domain === filter);

  return (
    <main className="page">
      <h1>{solved.length === challenges.length ? 'All flags captured' : `${solved.length} of ${challenges.length} flags captured`}</h1>
      <p className="lead">Short questions, and evidence to decode. Everything is made up and works offline.</p>
      <progress max={challenges.length} value={solved.length} aria-label="Flags captured" />
      <div className="controls">
        <label><span>Topic</span><select value={filter} onChange={(e) => setFilter(e.target.value)}><option>All</option>{domains.map((d) => <option key={d}>{d}</option>)}</select></label>
        <ConfirmButton label="Clear my flags" question="Clear your saved flags?" confirm="Yes, clear them" disabled={!solved.length} onConfirm={async () => { if (await save({ ctf: [] })) { setRound(round + 1); setNotice('Saved flags cleared.'); } }} />
      </div>
      <p role="status">{error || notice}</p>
      {visible.some((c) => c.artifact) && <Decoder />}
      <ul className="questions">
        {visible.map((c) => (
          <li key={`${round}-${c.id}`}>
            <h2>{c.title}</h2>
            <p className="quiet">{c.domain}, {c.level.toLowerCase()}</p>
            <p>{c.prompt}</p>
            {c.artifact && <pre className="artifact">{c.artifact}</pre>}
            <ShortAnswer id={c.id} accepted={c.answers} explanation={c.explanation} hint={c.hint} solved={solved.includes(c.id)} onSolved={() => { if (!solved.includes(c.id)) void save({ ctf: [...solved, c.id] }); }} />
          </li>
        ))}
      </ul>
      <p className="after-list">Want the background first? <Link href="/curriculum">Browse the curriculum</Link>.</p>
    </main>
  );
}
