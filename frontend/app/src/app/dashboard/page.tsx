'use client';

import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';

const learningAreas = [
  { title: 'Message analysis', detail: 'Sender identity, wording, links and context', status: 'Learning path' },
  { title: 'Web and domain clues', detail: 'Understand spoofed pages, domains and trust signals', status: 'Learning path' },
  { title: 'Safe response', detail: 'Verify requests, report concerns and protect accounts', status: 'Learning path' },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background text-white">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[260px_1fr]">
        <Sidebar active="dashboard" />
        <main className="space-y-8 p-6 lg:p-10">
          <header>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-300">Learner space</p>
            <h1 className="mt-2 text-3xl font-semibold">Your learning dashboard</h1>
            <p className="mt-2 text-sm text-muted-foreground">Explore defensive cybersecurity topics through fictional, self-paced exercises.</p>
          </header>

          <section className="rounded-3xl border border-sky-400/20 bg-sky-400/5 p-6">
            <h2 className="text-lg font-semibold text-white">Progress synchronisation is not connected yet</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
              This dashboard is being rebuilt for individual learning. It does not display campaign activity, email opens, link clicks or credential submissions. Use the training academy for fictional case investigations, device-only progress or optional private Supabase progress storage.
            </p>
            <Link href="/training" className="mt-5 inline-flex text-sm font-medium text-sky-300 hover:text-sky-200">Open the 126-lesson training academy →</Link>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-xl font-semibold">Learning paths</h2>
              <p className="mt-1 text-sm text-muted-foreground">Core defensive skills available in the guided learning catalogue.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {learningAreas.map((area) => (
                <article key={area.title} className="rounded-2xl border border-white/10 bg-slate-950/70 p-6">
                  <p className="text-xs font-medium uppercase tracking-wider text-sky-300">{area.status}</p>
                  <h3 className="mt-3 font-semibold text-white">{area.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{area.detail}</p>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
