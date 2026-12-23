'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShortAnswer } from '@/components/ShortAnswer';
import { challenges } from './challenges';

const STORAGE_KEY = 'aegis.ctf.progress.v1';
const domains = [...new Set(challenges.map((c) => c.domain))];
const known = new Set(challenges.map((c) => c.id));

const load = (): string[] => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((id) => known.has(id)) : [];
  } catch {
    return [];
  }
};

export default function CtfLab() {
  const [solved, setSolved] = useState<string[]>([]);
  const [filter, setFilter] = useState('All');
  const [notice, setNotice] = useState('');
  const [round, setRound] = useState(0);

  useEffect(() => setSolved(load()), []);

  const save = (next: string[]) => {
    setSolved(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setNotice('This browser is blocking storage, so your progress will be lost when you close the tab.');
    }
  };
  const visible = challenges.filter((c) => filter === 'All' || c.domain === filter);

  return (
    <main className="page">
      <h1>{solved.length === challenges.length ? 'All flags captured' : `${solved.length} of ${challenges.length} flags captured`}</h1>
      <p className="lead">Short security questions with one right answer. Everything is made up and works offline.</p>
      <progress max={challenges.length} value={solved.length} aria-label="Flags captured" />
      <div className="controls">
        <label><span>Topic</span><select value={filter} onChange={(e) => setFilter(e.target.value)}><option>All</option>{domains.map((d) => <option key={d}>{d}</option>)}</select></label>
        <button type="button" disabled={!solved.length} onClick={() => { if (window.confirm('Clear your saved flags from this browser?')) { save([]); setRound(round + 1); setNotice('Saved flags cleared.'); } }}>Clear my flags</button>
      </div>
      <p role="status">{notice}</p>
      <ul className="questions">
        {visible.map((c) => (
          <li key={`${round}-${c.id}`}>
            <h2>{c.title}</h2>
            <p className="quiet">{c.domain}, {c.level.toLowerCase()}</p>
            <p>{c.prompt}</p>
            <ShortAnswer id={c.id} accepted={c.answers} explanation={c.explanation} hint={c.hint} solved={solved.includes(c.id)} onSolved={() => { if (!solved.includes(c.id)) save([...solved, c.id]); }} />
          </li>
        ))}
      </ul>
      <p>Want the background first? <Link href="/curriculum">Browse the curriculum</Link>.</p>
    </main>
  );
}
