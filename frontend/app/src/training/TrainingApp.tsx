'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { lessons } from './lessons';
import Walkthrough from './Walkthrough';
import Coach from './Coach';
import LearningHub from './LearningHub';
import { byModule, caseStatus, statusLabel, toReview } from './progress';
import { nextLesson, summarize } from './store';
import { configured } from '@/account/cloud';
import { useLearner } from '@/account/LearnerProvider';
import { hasProgress } from '@/account/progress';
import { ConfirmButton } from '@/components/ConfirmButton';

type Status = keyof typeof statusLabel;
type View = { name: 'progress' | 'library' | 'coach' } | { name: 'case'; id: number };
const topics = byModule();

// The view lives in the address (#case-12), so Back works and a case can be linked to.
const viewFromHash = (): View => {
  const hash = window.location.hash.slice(1);
  const id = Number(/^case-(\d{1,3})$/.exec(hash)?.[1]);
  if (lessons.some((lesson) => lesson.id === id)) return { name: 'case', id };
  return hash === 'library' || hash === 'coach' ? { name: hash } : { name: 'progress' };
};
const go = (hash: string) => { window.location.hash = hash; };

const headline = (done: number, review: number) => {
  if (!done) return `${lessons.length} cases to investigate`;
  if (review) return `${done} done, ${review} ${review === 1 ? 'needs' : 'need'} another look`;
  return done === lessons.length ? 'Every case handled safely' : `${done} of ${lessons.length} handled safely`;
};

export default function TrainingApp() {
  const { ready, learner, progress, error, save, clear } = useLearner();
  const { answers } = progress;
  const [view, setView] = useState<View>({ name: 'progress' });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const update = () => {
      setView(viewFromHash());
      setNotice('');
      window.scrollTo(0, 0);
    };
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  const stats = useMemo(() => summarize(answers), [answers]);
  const review = useMemo(() => toReview(answers), [answers]);
  const openCase = (id: number) => go(`case-${id}`);
  const upNext = nextLesson(answers);

  async function saveAnswer(id: number, answer: number) {
    setBusy(true);
    const saved = await save({ answers: { ...answers, [id]: answer } });
    setBusy(false);
    return saved;
  }
  async function clearAll() {
    setBusy(true);
    if (await clear()) setNotice('Your progress was cleared.');
    setBusy(false);
  }

  const tabs = [['progress', 'Board'], ['library', 'Library'], ['coach', 'Coach']] as const;
  return (
    <main className="page">
      <nav className="tabs" aria-label="Practice">
        {tabs.map(([name, label]) => <a key={name} href={`#${name}`} aria-current={view.name === name ? 'page' : undefined}>{label}</a>)}
      </nav>
      {error && <p role="alert" className="feedback review">{error}</p>}
      {notice && <p role="status" className="feedback safe">{notice}</p>}

      {view.name === 'progress' && <>
        <div className="summary">
          <h1>{ready ? headline(stats.done, review.length) : 'Loading your progress'}</h1>
          <div className="actions">
            {upNext && <button type="button" className="primary" onClick={() => openCase(upNext)}>{stats.done ? 'Continue' : 'Start the first case'}</button>}
            {review.length > 0 && <button type="button" onClick={() => openCase(review[0].id)}>Retry {review[0].title.toLowerCase()}</button>}
          </div>
        </div>
        <section className="board" aria-labelledby="board-title">
          <h2 id="board-title">Your cases, by topic</h2>
          <ul className="key">{(Object.keys(statusLabel) as Status[]).map((s) => <li key={s}><span className={`cell ${s}`} aria-hidden="true" /> {statusLabel[s]}</li>)}</ul>
          <ul className="lanes">
            {topics.map((topic) => (
              <li key={topic.name}>
                <h3>{topic.name}</h3>
                <div className="cells">
                  {topic.cases.map((lesson) => {
                    const status = caseStatus(answers, lesson) as Status;
                    return <button type="button" key={lesson.id} className={`cell ${status}`} title={lesson.title} aria-label={`Case ${lesson.id}: ${lesson.title}. ${statusLabel[status]}`} onClick={() => openCase(lesson.id)}>{lesson.id}</button>;
                  })}
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="save-title">
          <h2 id="save-title">Where your progress is saved</h2>
          <p>{learner ? `Online${learner.email ? `, in the account for ${learner.email}` : ', but only this browser can open it. Sign in with your email to use it elsewhere'}.` : 'In this browser only. Clearing your browsing data deletes it.'}</p>
          <div className="actions">
            {configured && <Link className="button" href="/account">{learner?.email ? 'Your account' : 'Save it online'}</Link>}
            <ConfirmButton label="Clear my progress" question="Clear all your answers, simulations, lessons, inbox level and flags?" confirm="Yes, clear them" disabled={busy || !hasProgress(progress)} onConfirm={clearAll} />
          </div>
          <p className="quiet">These results are practice feedback, not a qualification.</p>
        </section>
      </>}
      {view.name === 'case' && <Walkthrough key={view.id} lesson={lessons[view.id - 1]} answers={answers} busy={busy} onSave={saveAnswer} onOpen={openCase} onDone={() => go('progress')} />}
      {view.name === 'library' && <LearningHub answers={answers} onOpen={openCase} />}
      {view.name === 'coach' && <section><h1>Ask the coach</h1><Coach lesson={null} answers={answers} /></section>}
    </main>
  );
}
