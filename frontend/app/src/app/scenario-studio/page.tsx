'use client';

import { useState } from 'react';
import Link from 'next/link';

type Choice = { label: string; feedback: string; safe: boolean };
type Scenario = { title: string; sender: string; subject: string; message: string; choices: Choice[] };

const scenario: Scenario = {
  title: 'The urgent document request',
  sender: 'Training Desk <training@example.invalid>',
  subject: 'ACTION REQUIRED: Review the updated policy',
  message: 'Your policy review is overdue. Open the attached document immediately and sign in to confirm. This is a fictional exercise: there is no attachment or working sign-in link.',
  choices: [
    { label: 'Open the attachment and sign in', safe: false, feedback: 'Urgency and a sign-in request are warning signs. Never enter credentials from an unexpected message.' },
    { label: 'Verify through a trusted internal channel and report the message', safe: true, feedback: 'Correct. Verify independently using a known contact or approved reporting process, without opening the unexpected attachment.' },
    { label: 'Forward the message to colleagues to ask if it is genuine', safe: false, feedback: 'Forwarding suspicious content can spread the risk. Use the designated reporting channel instead.' },
  ],
};

export default function ScenarioStudioPage() {
  const [selected, setSelected] = useState<number | null>(null);
  const [showIndicators, setShowIndicators] = useState(false);
  const choice = selected === null ? null : scenario.choices[selected];

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-4xl space-y-7">
        <header className="space-y-3">
          <Link href="/" className="text-sm text-cyan-300 hover:underline">← Aegis Phish Lab</Link>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">Scenario Studio · Prototype 01</p>
          <h1 className="text-3xl font-bold sm:text-4xl">Spot the warning signs</h1>
          <p className="max-w-2xl text-slate-300">Practice responding to a simulated suspicious email. This local exercise sends no messages, accepts no passwords, and stores no personal information.</p>
        </header>
        <section aria-label="Simulated email" className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
          <div className="border-b border-slate-700 bg-slate-800 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">Synthetic training email — not a real message</p>
            <h2 className="mt-2 text-xl font-semibold">{scenario.subject}</h2>
            <p className="mt-2 break-words text-sm text-slate-300">From: {scenario.sender}</p>
          </div>
          <p className="whitespace-pre-line p-6 leading-7 text-slate-200">{scenario.message}</p>
        </section>
        <section aria-labelledby="decision-title" className="space-y-4">
          <h2 id="decision-title" className="text-xl font-semibold">What is the safest next step?</h2>
          <div className="grid gap-3">
            {scenario.choices.map((option, index) => (
              <button key={option.label} type="button" disabled={selected !== null}
                onClick={() => setSelected(index)}
                className={`rounded-xl border p-4 text-left text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${selected === index ? 'border-cyan-400 bg-cyan-950' : 'border-slate-700 bg-slate-900 hover:border-slate-400'} disabled:cursor-default`}>
                <span className="mr-3 font-bold text-cyan-300">{String.fromCharCode(65 + index)}.</span>{option.label}
              </button>
            ))}
          </div>
          {choice && (
            <div role="status" aria-live="polite" className="rounded-xl border border-slate-600 bg-slate-800 p-5">
              <h3 className="font-semibold">{choice.safe ? 'Good defensive decision' : 'Consider a safer response'}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-200">{choice.feedback}</p>
              <p className="mt-2 text-sm text-slate-300">Recommended action: {scenario.choices[1].label}.</p>
            </div>
          )}
        </section>
        <section className="space-y-3">
          <button type="button" onClick={() => setShowIndicators(!showIndicators)} aria-expanded={showIndicators}
            className="rounded-lg border border-slate-500 px-4 py-2 text-sm hover:bg-slate-800">
            {showIndicators ? 'Hide' : 'Reveal'} warning signs
          </button>
          {showIndicators && <ul className="list-disc space-y-2 pl-6 text-sm text-slate-300">
            <li>Unsolicited urgency pressures the recipient to act without checking.</li>
            <li>The request to sign in through a document is suspicious.</li>
            <li>The sender identity alone does not establish legitimacy.</li>
            <li>Use a trusted channel to verify and report the message.</li>
          </ul>}
        </section>
        <footer className="flex flex-wrap items-center gap-4 border-t border-slate-800 pt-5">
          <button type="button" onClick={() => { setSelected(null); setShowIndicators(false); }}
            className="rounded-lg bg-cyan-400 px-5 py-2 font-semibold text-slate-950 hover:bg-cyan-300">Restart exercise</button>
          <p className="text-xs text-slate-400">Demo-only scoring · No backend connection or persisted progress</p>
        </footer>
      </div>
    </main>
  );
}
