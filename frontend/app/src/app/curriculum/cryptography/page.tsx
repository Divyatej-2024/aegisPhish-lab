'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShortAnswer } from '@/components/ShortAnswer';
import { units } from './units';

export default function CryptographyCourse() {
  const [solved, setSolved] = useState<string[]>([]);
  return (
    <main className="page">
      <Link href="/curriculum">Back to the curriculum</Link>
      <h1>Applied cryptography</h1>
      <p className="lead">Seven short lessons, from encoding to managing keys. {solved.length} of {units.length} questions right so far. This page does not save your answers.</p>
      <ol className="questions course">
        {units.map((u) => (
          <li key={u.id}>
            <h2>{u.title}</h2>
            <p className="quiet">{u.level}</p>
            <p>{u.lesson}</p>
            <h3>You should be able to</h3>
            <ul className="bullets">{u.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
            <h3>{u.exercise}</h3>
            <ShortAnswer id={u.id} accepted={[u.answer]} explanation={u.explanation} solved={solved.includes(u.id)} onSolved={() => setSolved((s) => (s.includes(u.id) ? s : [...s, u.id]))} />
          </li>
        ))}
      </ol>
      <p className="feedback review"><b>For real projects:</b> use well-maintained cryptography libraries and get a qualified review. Never design your own algorithm.</p>
    </main>
  );
}
