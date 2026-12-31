'use client';

import Link from 'next/link';
import { useLearner } from '@/account/LearnerProvider';
import { ShortAnswer } from '@/components/ShortAnswer';
import { areas } from '@/curriculum/catalog';
import type { Evidence } from '@/curriculum/types';

function EvidenceTable({ caption, rows }: Evidence) {
  const [head, ...body] = rows.map((row) => row.split(' | '));
  return (
    <table className="evidence">
      <caption>{caption}</caption>
      <thead><tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
      <tbody>{body.map((row) => <tr key={row.join()}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
    </table>
  );
}

export function AreaLessons({ slug }: { slug: string }) {
  const { progress, error, save } = useLearner();
  const index = areas.findIndex((a) => a.slug === slug);
  const area = areas[index];
  const next = areas[index + 1];
  const done = progress.lessons;
  const finished = area.lessons.filter((l) => done.includes(l.id)).length;

  return (
    <main className="page">
      <Link href="/curriculum">Back to the curriculum</Link>
      <h1>{area.name}</h1>
      <p className="lead">{area.about} {finished} of {area.lessons.length} lessons finished.</p>
      <p role="status">{error}</p>
      {area.note && <p className="feedback review">{area.note}</p>}
      <ol className="questions course">
        {area.lessons.map((l) => (
          <li key={l.id} id={l.id}>
            <h2>{l.title}</h2>
            <p className="quiet">{l.level}</p>
            {l.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {l.objectives && <><h3>You should be able to</h3><ul className="bullets">{l.objectives.map((o) => <li key={o}>{o}</li>)}</ul></>}
            {l.evidence && <EvidenceTable {...l.evidence} />}
            <h3>{l.question}</h3>
            <ShortAnswer id={`${l.id}-answer`} accepted={l.answers} explanation={l.explanation} hint={l.hint} solved={done.includes(l.id)} onSolved={() => { if (!done.includes(l.id)) void save({ lessons: [...done, l.id] }); }} />
          </li>
        ))}
      </ol>
      <div className="actions">
        {next && <Link className="button primary" href={`/curriculum/${next.slug}`}>Next: {next.name}</Link>}
        <Link className="button" href="/training">Practise on a case</Link>
      </div>
    </main>
  );
}
