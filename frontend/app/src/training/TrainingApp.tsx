'use client';

import { useEffect, useMemo, useState } from 'react';
import { lessons } from './lessons';
import Walkthrough from './Walkthrough';
import Coach from './Coach';
import LearningHub from './LearningHub';
import { TurnstileWidget } from './TurnstileWidget';
import { byModule, caseStatus, statusLabel, toReview } from './progress';
import { captchaSiteKey, configured, localAnswers, saveLocal, summarize, nextLesson, openCloud, saveCloud, clearCloud, forgetCloudSession } from './store';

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
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [view, setView] = useState<View>({ name: 'progress' });
  const [userId, setUserId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showChallenge, setShowChallenge] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  useEffect(() => {
    setAnswers(localAnswers());
    const update = () => {
      setView(viewFromHash());
      setError('');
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

  async function connectCloud() {
    if (busy || userId) return;
    if (captchaSiteKey && !captchaToken) {
      setShowChallenge(true);
      setError('Complete the security check to connect online storage.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await openCloud(captchaToken || undefined);
      setUserId(result.userId);
      setAnswers(result.answers);
      setNotice('Connected. Answers saved in this browser stay here and were not uploaded.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not connect. You can carry on, and answers will save in this browser.');
    } finally {
      setBusy(false);
      setShowChallenge(false);
      setCaptchaToken(null);
    }
  }

  async function saveAnswer(id: number, answer: number) {
    if (busy) return false;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const updated = { ...answers, [id]: answer };
      if (userId) await saveCloud(userId, id, answer);
      else saveLocal(updated);
      setAnswers(updated);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The answer was not confirmed as saved. Please retry.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function resetProgress() {
    if (!window.confirm('Delete all your saved answers? You cannot undo this.')) return;
    setBusy(true);
    setError('');
    try {
      if (userId) await clearCloud(userId);
      else saveLocal({});
      setAnswers({});
      setNotice('Your answers were cleared.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Your answers could not be cleared.');
    } finally {
      setBusy(false);
    }
  }

  function switchToLocal() {
    forgetCloudSession();
    const local = localAnswers();
    setAnswers(local);
    setUserId(null);
    setNotice('Now saving in this browser only. Your online answers are still there.');
  }

  const tabs = [['progress', 'Progress'], ['library', 'Library'], ['coach', 'Coach']] as const;
  return (
    <main className="page">
      <nav className="tabs" aria-label="Practice">
        {tabs.map(([name, label]) => <a key={name} href={`#${name}`} aria-current={view.name === name ? 'page' : undefined}>{label}</a>)}
      </nav>
      {error && <p role="alert" className="feedback review">{error}</p>}
      {notice && <p role="status" className="feedback safe">{notice}</p>}

      {view.name === 'progress' && <>
        <div className="summary">
          <h1>{headline(stats.done, review.length)}</h1>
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
          <h2 id="save-title">Where your answers are saved</h2>
          <p>{userId ? 'Online, in a private record that only this browser can open.' : 'In this browser only. Clearing your browsing data deletes them.'}</p>
          <div className="actions">
            {userId && <button type="button" disabled={busy} onClick={switchToLocal}>Save in this browser instead</button>}
            {!userId && configured && <button type="button" disabled={busy} onClick={connectCloud}>{busy ? 'Connecting' : 'Save online'}</button>}
            <button type="button" disabled={busy || !stats.done} onClick={resetProgress}>Clear my answers</button>
          </div>
          {showChallenge && captchaSiteKey && !userId && <div>
            <TurnstileWidget siteKey={captchaSiteKey} onSuccess={(token) => { setCaptchaToken(token); setError(''); }} onError={() => { setCaptchaToken(null); setError('The security check did not load or has expired. Try it again.'); }} />
            <button type="button" disabled={!captchaToken || busy} onClick={connectCloud}>Finish connecting</button>
          </div>}
          <p className="quiet">These results are practice feedback, not a qualification.</p>
        </section>
      </>}
      {view.name === 'case' && <Walkthrough key={view.id} lesson={lessons[view.id - 1]} answers={answers} busy={busy} onSave={saveAnswer} onOpen={openCase} onDone={() => go('progress')} />}
      {view.name === 'library' && <LearningHub answers={answers} onOpen={openCase} />}
      {view.name === 'coach' && <section><h1>Ask the coach</h1><Coach lesson={null} answers={answers} /></section>}
    </main>
  );
}
