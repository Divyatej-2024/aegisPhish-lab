'use client';

import { useState } from 'react';
import { lessons } from '@/training/lessons';
import { scenarios } from '@/training/scenarios';

const lesson = lessons[1];
const scenario = scenarios[1];

/** The invoice case, playable on the home page. Nothing here is saved. */
export function SampleCase() {
  const [checked, setChecked] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const safe = choice === lesson.correct;

  return (
    <section className="sample" aria-labelledby="sample-title">
      <h2 id="sample-title">An invoice you weren&apos;t expecting</h2>
      <div className="compare">
        <div>
          <h3>What arrived</h3>
          <dl>{scenario.fields.map(([name, value]: string[]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        </div>
        <div>
          <h3>What your records say</h3>
          {checked ? (
            <dl>{scenario.reference.map(([name, value]: string[]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          ) : (
            <button type="button" className="primary" onClick={() => setChecked(true)}>Check the purchasing ledger</button>
          )}
        </div>
      </div>
      {checked && choice === null && (
        <div className="choices">
          <h3>What would you do?</h3>
          {lesson.options.map((option: string, index: number) => <button type="button" key={option} onClick={() => setChoice(index)}>{option}</button>)}
        </div>
      )}
      <div role="status">
        {choice !== null && (
          <div className={`feedback ${safe ? 'safe' : 'review'}`}>
            <p><b>{safe ? 'Safe choice.' : 'Risky choice.'}</b> {safe ? scenario.safe : scenario.unsafe}</p>
            <p>{lesson.explanation}</p>
            {!safe && <button type="button" onClick={() => setChoice(null)}>Choose again</button>}
          </div>
        )}
      </div>
    </section>
  );
}
