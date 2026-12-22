'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { lessons, modules } from './lessons';
import { scenarios, scenarioThemes } from './scenarios';
import Walkthrough from './Walkthrough';
import Coach from './Coach';
import LearningHub from './LearningHub';
import { TurnstileWidget } from './TurnstileWidget';
import { captchaSiteKey, configured, localAnswers, saveLocal, summarize, nextLesson, openCloud, saveCloud, clearCloud, forgetCloudSession } from './store';

type View = 'overview' | 'lesson' | 'library' | 'assistant';

export default function TrainingApp() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [view, setView] = useState<View>('overview');
  const [lessonId, setLessonId] = useState(1);
  const [userId, setUserId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showChallenge, setShowChallenge] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  useEffect(() => {
    const saved = localAnswers();
    setAnswers(saved);
    setLessonId(nextLesson(saved) || 1);
  }, []);

  const stats = useMemo(() => summarize(answers), [answers]);
  const lesson = lessons[lessonId - 1];

  function openLesson(id: number) {
    const selected = lessons.find(item => item.id === id);
    if (!selected) return;
    setLessonId(id);
    setView('lesson');
    setError('');
    setNotice('');
  }

  async function connectCloud() {
    if (busy || userId) return;
    if (captchaSiteKey && !captchaToken) {
      setShowChallenge(true);
      setError('Complete the security check to connect your private learner record.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await openCloud(captchaToken || undefined);
      setUserId(result.userId);
      setAnswers(result.answers);
      setLessonId(nextLesson(result.answers) || 1);
      setView('overview');
      setNotice('Private learner storage connected. Device-only answers remain separate and have not been uploaded.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Cloud connection failed. You can continue in local mode.');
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
    if (!window.confirm('Delete your saved Aegis practice answers for the current storage mode?')) return;
    setBusy(true);
    setError('');
    try {
      if (userId) await clearCloud(userId);
      else saveLocal({});
      setAnswers({});
      setLessonId(1);
      setView('overview');
      setNotice('Practice answers cleared.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not clear practice answers.');
    } finally {
      setBusy(false);
    }
  }

  function switchToLocal() {
    forgetCloudSession();
    const local = localAnswers();
    setAnswers(local);
    setUserId(null);
    setLessonId(nextLesson(local) || 1);
    setView('overview');
    setNotice('Switched to device-only practice. Cloud answers remain in your private learner record.');
  }

  return (
    <div className="aegis-training shell">
      <header className="training-header">
        <Link className="brand" href="/">
          <span aria-hidden="true" className="brand-mark">A</span>
          <span>Aegis Phish Lab<small>Defensive learning academy</small></span>
        </Link>
        <nav aria-label="Training navigation">
          <button className="nav-button" disabled={busy} onClick={() => setView('overview')}>Dashboard</button>
          <button className="nav-button" disabled={busy} onClick={() => setView('library')}>Learning centre</button>
          <button className="nav-button assistant-nav" disabled={busy} onClick={() => setView('assistant')}>Assistant</button>
          <Link className="nav-button" href="/curriculum">All cyber domains</Link>
          <Link className="nav-button" href="/ctf">CTF practice</Link>
          <Link className="nav-button" href="/">Home</Link>
          <span className={'storage-status ' + (userId ? 'connected' : '')}><span className="status-dot" />{userId ? 'Private cloud record' : 'Device-only practice'}</span>
        </nav>
      </header>

      <main className="training-layout">
        <aside className="course-nav" aria-label="Course navigation">
          <div className="aside-title"><span className="eyebrow">Course progress</span><strong>{stats.done}/{lessons.length}</strong></div>
          <progress max={lessons.length} value={stats.done} />
          <div className="aside-caption">{Math.round(stats.done / lessons.length * 100)}% of cases have a saved response</div>
          <label className="module-picker">Browse module
            <select value={lesson.module} onChange={e => {
              const moduleId = Number(e.target.value);
              const first = lessons.find(item => item.module === moduleId);
              if (first) openLesson(first.id);
            }}>
              {modules.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
            </select>
          </label>
          <div className="lesson-grid">
            {lessons.filter(item => item.module === lesson.module).map(item => (
              <button key={item.id} className={(Object.hasOwn(answers, item.id) ? 'done ' : '') + (item.id === lessonId && view === 'lesson' ? 'current' : '')}
                disabled={busy} aria-label={'Level ' + item.id + ': ' + item.title} title={item.title} onClick={() => openLesson(item.id)}>{item.id}</button>
            ))}
          </div>
          <div className="storage-card">
            <h3>Save your progress</h3>
            <p>{userId ? 'Answers are stored in a private, user-scoped Supabase record.' : 'Answers stay in this browser unless you connect optional cloud storage.'}</p>
            {userId ? <button className="secondary" disabled={busy} onClick={switchToLocal}>Switch to device-only</button> :
              <button className="secondary" disabled={!configured || busy} onClick={connectCloud}>{busy ? 'Connecting…' : 'Connect private cloud storage'}</button>}
            {showChallenge && captchaSiteKey && !userId && <div className="captcha-box">
              <p>Complete Cloudflare verification before creating a pseudonymous learner session.</p>
              <TurnstileWidget siteKey={captchaSiteKey} onSuccess={token => { setCaptchaToken(token); setError(''); }} onError={() => { setCaptchaToken(null); setError('Turnstile could not load or expired. Retry the security check.'); }} />
              <button className="secondary" disabled={!captchaToken || busy} onClick={connectCloud}>Confirm connection</button>
            </div>}
            {!configured && <small>Cloud storage is not configured for this deployment. Device-only practice remains available.</small>}
            {!userId && configured && <small>Cloud connection creates a browser-bound anonymous learner account. Device answers are not uploaded automatically.</small>}
          </div>
        </aside>

        <div className="training-main">
          {error && <div role="alert" className="notice error">{error}</div>}
          {notice && <div role="status" className="notice">{notice}</div>}

          {view === 'overview' && <section className="training-card">
            <div className="eyebrow">Your learning record</div>
            <h1>Defensive training overview</h1>
            <p className="subtle">Results show the latest recorded response to each fictional case. They are learning feedback, not proof of formal certification or real-world security competence.</p>
            <div className="stat-grid">
              <div><strong>{stats.done}<small> / {lessons.length}</small></strong><span>Responses recorded</span></div>
              <div><strong>{stats.correct}</strong><span>Safe responses</span></div>
              <div><strong>{stats.accuracy}%</strong><span>Safe response rate</span></div>
            </div>
            <div className="welcome-actions">
              <button className="primary" disabled={busy} onClick={() => openLesson(nextLesson(answers) || 1)}>{stats.done ? 'Continue learning' : 'Start learning'}</button>
              <button className="secondary" disabled={busy} onClick={() => setView('library')}>Browse all cases</button>
            </div>
            <h2>Learning modules</h2>
            <div className="module-list">{modules.map((name, i) => {
              const items = lessons.filter(item => item.module === i + 1);
              const done = items.filter(item => Object.hasOwn(answers, item.id)).length;
              return <div className="module-row" key={name}>
                <div className="module-icon">{String(i + 1).padStart(2, '0')}</div>
                <div className="module-details"><strong>{name}</strong><span>{done} of {items.length} responses recorded</span><progress value={done} max={items.length || 1} /></div>
                <button className="secondary" disabled={!items.length || busy} onClick={() => openLesson(items.find(item => !Object.hasOwn(answers, item.id))?.id || items[0].id)}>Open</button>
              </div>;
            })}</div>
            <h2>Scenario workspaces</h2>
            <div className="coverage-grid">{Object.entries(scenarioThemes).map(([id, theme]) => {
              const items = scenarios.filter(item => item.type === id);
              const done = items.filter(item => Object.hasOwn(answers, item.id)).length;
              return <div key={id}><span aria-hidden="true">{theme.icon}</span><strong>{theme.name}</strong><progress value={done} max={items.length || 1} /><small>{done} / {items.length} responses</small></div>;
            })}</div>
            <div className="reset"><button className="secondary danger" disabled={busy || stats.done === 0} onClick={resetProgress}>Reset practice answers</button></div>
          </section>}

          {view === 'lesson' && <Walkthrough key={lessonId} lesson={lesson} answers={answers} busy={busy} onSave={saveAnswer}
            onNext={() => lessonId < lessons.length ? openLesson(lessonId + 1) : setView('overview')} />}

          {view === 'library' && <LearningHub answers={answers} onOpen={openLesson} />}

          {view === 'assistant' && <section className="training-card"><div className="eyebrow">Defensive learning support</div><h1>Your security coach</h1><p className="subtle">Ask about the current learning catalogue. Guidance is reviewed and educational; do not enter real incident data or credentials.</p><Coach lesson={null} answers={answers} /></section>}
        </div>
      </main>
      <footer className="training-footer">Fictional educational simulations only · No real messages sent · No recipient tracking · No credential collection</footer>
    </div>
  );
}
