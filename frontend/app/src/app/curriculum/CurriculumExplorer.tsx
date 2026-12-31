'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLearner } from '@/account/LearnerProvider';
import { ConfirmButton } from '@/components/ConfirmButton';
import { allLessons, areas } from '@/curriculum/catalog';
import { LEVELS } from '@/curriculum/types';

export default function CurriculumExplorer() {
  const { progress, error, save } = useLearner();
  const done = progress.lessons;
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const [notice, setNotice] = useState('');

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return areas
      .map((area) => ({ area, lessons: area.lessons.filter((l) => (!level || l.level === level) && (!q || [area.name, l.title, ...l.text].join(' ').toLowerCase().includes(q))) }))
      .filter((group) => group.lessons.length);
  }, [query, level]);
  const count = groups.reduce((sum, group) => sum + group.lessons.length, 0);

  return (
    <main className="page">
      <h1>{done.length === allLessons.length ? 'Every lesson finished' : `${done.length} of ${allLessons.length} lessons finished`}</h1>
      <p className="lead">{areas.length} security areas, each going from foundation to expert. Read a short lesson, look at some made-up evidence, then answer a question about it.</p>
      <progress max={allLessons.length} value={done.length} aria-label="Lessons finished" />
      <div className="controls">
        <label className="grow"><span>Search lessons</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <label><span>Level</span><select value={level} onChange={(e) => setLevel(e.target.value)}><option value="">All levels</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
        <ConfirmButton label="Clear my lessons" question="Clear your finished lessons?" confirm="Yes, clear them" disabled={!done.length} onConfirm={async () => { if (await save({ lessons: [] })) setNotice('Finished lessons cleared.'); }} />
      </div>
      <p role="status" className="quiet">{error || notice || (count ? `${count} of ${allLessons.length} lessons` : 'Nothing matches. Try a broader search, or choose all levels.')}</p>
      <div className="areas">
        {groups.map(({ area, lessons }) => (
          <section key={area.slug}>
            <h2><Link href={`/curriculum/${area.slug}`}>{area.name}</Link></h2>
            <p>{area.about}</p>
            <p className="quiet">{area.lessons.filter((l) => done.includes(l.id)).length} of {area.lessons.length} finished</p>
            <ul className="lesson-list">
              {lessons.map((l) => (
                <li key={l.id}>
                  <Link href={`/curriculum/${area.slug}#${l.id}`}>{l.title}</Link>
                  <span className={done.includes(l.id) ? 'tag safe' : 'quiet'}>{done.includes(l.id) ? 'Finished' : l.level}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
