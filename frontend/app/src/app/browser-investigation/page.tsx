'use client';

import Link from 'next/link';
import { useState } from 'react';

const headers = [
  { name: 'Content-Security-Policy', value: "default-src 'self'; object-src 'none'", meaning: 'Restricts where page resources can load from.' },
  { name: 'X-Content-Type-Options', value: 'nosniff', meaning: 'Prevents certain MIME-type guessing.' },
  { name: 'Referrer-Policy', value: 'strict-origin-when-cross-origin', meaning: 'Limits referral information shared with other origins.' },
];
const options = [
  { label: 'The urgent sign-in request and unverified sender', correct: true, detail: 'Correct. Urgency and unexpected authentication requests warrant independent verification.' },
  { label: 'The presence of a Content Security Policy header', correct: false, detail: 'A CSP can improve page security but does not prove that a message or website is trustworthy.' },
  { label: 'The fictional page uses HTTPS', correct: false, detail: 'HTTPS encrypts a connection; it does not prove the site or message is legitimate.' },
];

export default function BrowserInvestigationRoom() {
  const [tab, setTab] = useState<'message' | 'network' | 'headers'>('message');
  const [answer, setAnswer] = useState<number | null>(null);
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-5xl space-y-7">
        <Link href="/" className="text-sm text-cyan-300 hover:underline">← Aegis Phish Lab</Link>
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">Browser Investigation Room · Prototype 01</p>
          <h1 className="text-3xl font-bold">Investigate a synthetic browser case</h1>
          <p className="text-slate-300">Examine a fictional policy-review message, a simulated request log and illustrative security headers. No external websites are visited. This is a teaching UI, not a live Chromium session.</p>
        </header>
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
          <h2 className="mb-4 text-xl font-semibold">Case: Unexpected policy review</h2>
          <div role="tablist" aria-label="Investigation evidence" className="mb-5 flex flex-wrap gap-2">
            {(['message', 'network', 'headers'] as const).map(item => (
              <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => setTab(item)}
                className={`rounded-lg px-4 py-2 text-sm capitalize focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${tab === item ? 'bg-cyan-400 font-semibold text-slate-950' : 'bg-slate-800 text-slate-200'}`}>{item}</button>
            ))}
          </div>
          <div role="tabpanel" className="min-h-40 space-y-3 text-sm leading-7 text-slate-200">
            {tab === 'message' && <><p><strong>Sender:</strong> Training Desk &lt;training@example.invalid&gt;</p><p><strong>Subject:</strong> Urgent policy confirmation</p><p>Please review the attached policy and sign in immediately. This fictional exercise has no attachment, working link or credential form.</p></>}
            {tab === 'network' && <><p className="text-amber-300">Synthetic request log — not captured browser traffic</p><p className="break-all font-mono">GET https://training.example.invalid/policy → 200 (illustrative)</p><p className="break-all font-mono">GET https://training.example.invalid/assets/site.css → 200 (illustrative)</p><p>Inspect the hostname, request method and response status. A successful response does not establish trustworthiness.</p></>}
            {tab === 'headers' && <><p className="text-amber-300">Illustrative response headers — not fetched from a server</p>{headers.map(header => <div key={header.name} className="rounded-lg border border-slate-700 p-3"><p className="break-all font-mono text-cyan-200">{header.name}: {header.value}</p><p className="text-slate-300">{header.meaning}</p></div>)}</>}
          </div>
        </section>
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Which observation most strongly supports reporting this message?</h2>
          {options.map((option, index) => <button key={option.label} type="button" disabled={answer !== null} onClick={() => setAnswer(index)}
            className={`block w-full rounded-xl border p-4 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${answer === index ? 'border-cyan-400 bg-cyan-950' : 'border-slate-700 bg-slate-900 hover:border-slate-400'}`}>{String.fromCharCode(65 + index)}. {option.label}</button>)}
          {answer !== null && <div role="status" aria-live="polite" className="rounded-xl border border-slate-600 bg-slate-800 p-4"><p className="font-semibold">{options[answer].correct ? 'Correct investigation' : 'Review the evidence'}</p><p className="mt-2 text-sm">{options[answer].detail}</p><p className="mt-2 text-sm">Score: {options[answer].correct ? '1/1' : '0/1'} · Stored only in this browser view.</p></div>}
          <button type="button" onClick={() => { setAnswer(null); setTab('message'); }} className="rounded-lg bg-cyan-400 px-5 py-2 font-semibold text-slate-950">Restart case</button>
        </section>
        <p className="border-t border-slate-800 pt-5 text-xs text-slate-400">Next engineering phase: run an isolated localhost fixture in real Chromium with Playwright and validate its headers. This prototype intentionally uses static evidence.</p>
      </div>
    </main>
  );
}
