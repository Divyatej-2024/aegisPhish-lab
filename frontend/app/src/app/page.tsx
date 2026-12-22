'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';

const learningPaths = [
  { title: 'Recognise suspicious messages', detail: 'Learn to spot sender, link, language and context warning signs.' },
  { title: 'Investigate fictional scenarios', detail: 'Review synthetic evidence and decide what a safe response looks like.' },
  { title: 'Build defensive habits', detail: 'Practise reporting, verification and account-protection decisions.' },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),_transparent_40%),radial-gradient(circle_at_bottom_right,_rgba(34,197,94,0.16),_transparent_35%),#020617]">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <nav className="mb-20 flex items-center justify-between">
          <span className="text-sm font-semibold tracking-[0.2em] text-sky-300">AEGIS PHISH LAB</span>
          <Link href="/login" className="text-sm text-slate-300 transition hover:text-white">Learner sign in</Link>
        </nav>
        <section className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="space-y-7">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-emerald-300">Cybersecurity learning, built around safe practice</p>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              Learn to recognise threats. Practise how to respond.
            </motion.h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-300">
              Explore fictional investigations, examine the warning signs and make defensive decisions in a controlled learning environment.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/training"><Button variant="primary">Explore 126 lessons</Button></Link>
              <Link href="/register"><Button variant="outline">Create account</Button></Link>
              <Link href="/login"><Button variant="outline">Sign in</Button></Link>
            </div>
            <p className="text-xs text-slate-500">Educational simulations only. No real messages are sent, no recipients are tracked and no credentials are collected.</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl">
            <h2 className="text-2xl font-semibold text-white">Your learning journey</h2>
            <div className="mt-7 space-y-6">
              {learningPaths.map((path, index) => (
                <div key={path.title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-400/30 bg-sky-400/10 text-sm font-semibold text-sky-200">{index + 1}</span>
                  <div>
                    <h3 className="font-medium text-white">{path.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-400">{path.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="mt-24 grid gap-4 md:grid-cols-3">
          {[
            ['Fictional by design', 'All scenarios use synthetic people, organisations and message content.'],
            ['Defence first', 'Understand warning signs, verify safely and learn how to report concerns.'],
            ['Progress at your pace', 'Build knowledge through short lessons and decision-based exercises.'],
          ].map(([title, detail]) => (
            <article key={title} className="rounded-2xl border border-white/10 bg-slate-950/50 p-6">
              <h2 className="font-semibold text-white">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
