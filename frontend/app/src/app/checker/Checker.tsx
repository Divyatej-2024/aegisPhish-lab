'use client';

import { useState } from 'react';
import { analyse, SAMPLE, verdict, type Report } from '@/checker/analyse';

export default function Checker() {
  const [text, setText] = useState('');
  const [report, setReport] = useState<Report | null>(null);
  const change = (value: string) => { setText(value); setReport(null); };

  return (
    <main className="page">
      <h1>Check a message</h1>
      <p className="lead">Paste an email or text. For the best result, include the headers: in most mail apps, look for &quot;Show original&quot; or &quot;View source&quot;.</p>
      <p>It is checked in your browser. Nothing is sent, opened or saved. Even so, leave out passwords and anything confidential.</p>
      <form className="checker" onSubmit={(e) => { e.preventDefault(); setReport(analyse(text)); }}>
        <label htmlFor="message">Message</label>
        <textarea id="message" rows={11} maxLength={50000} spellCheck={false} value={text} onChange={(e) => change(e.target.value)} />
        <div className="actions">
          <button type="submit" className="primary" disabled={!text.trim()}>Check it</button>
          <button type="button" onClick={() => change(SAMPLE)}>Use a made-up example</button>
          <button type="button" disabled={!text} onClick={() => change('')}>Clear</button>
        </div>
      </form>
      <div role="status">
        {report && !report.empty && (
          <section className="results">
            <h2>{verdict(report)}</h2>
            <p>{report.signs.length ? 'These are clues, not proof. If you are unsure, contact the sender in a way you already know, and report it.' : 'That does not mean it is safe. A careful attacker leaves no obvious signs, so check any unusual request another way.'}</p>
            {report.signs.length > 0 && (
              <ul className="signs">
                {report.signs.map((s) => (
                  <li key={s.title + s.found} className={s.strength}>
                    <h3>{s.title} <span className="quiet">({s.strength})</span></h3>
                    <p>{s.why}</p>
                    <p className="found">{s.found}</p>
                  </li>
                ))}
              </ul>
            )}
            {report.links.length > 0 && <><h3>Links, made safe to share</h3><ul>{report.links.map((l) => <li key={l} className="found">{l}</li>)}</ul></>}
          </section>
        )}
      </div>
    </main>
  );
}
