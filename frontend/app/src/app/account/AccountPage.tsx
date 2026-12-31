'use client';

import { useState } from 'react';
import Link from 'next/link';
import { captchaSiteKey, configured, sendCode } from '@/account/cloud';
import { useLearner } from '@/account/LearnerProvider';
import { ConfirmButton } from '@/components/ConfirmButton';
import { TurnstileWidget } from '@/training/TurnstileWidget';

export default function AccountPage() {
  const { ready, learner, error, finishSignIn, signOut, clear, deleteAccount } = useLearner();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [captcha, setCaptcha] = useState<string | null>(null);

  const run = async (action: () => Promise<unknown>, done = '') => {
    setBusy(true);
    setMessage('');
    try {
      await action();
      setMessage(done);
    } catch (problem) {
      setMessage(problem instanceof Error && !(problem instanceof TypeError) ? problem.message : 'No connection. Check your internet and try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!ready) return <main className="page"><h1>Your account</h1><p role="status">Loading</p></main>;

  if (learner?.email) {
    return (
      <main className="page narrow">
        <h1>Your account</h1>
        <p className="lead">Signed in as {learner.email}. Your cases, simulations, lessons, inbox level and CTF flags are saved online, so you can carry on from any device.</p>
        <div className="actions">
          <Link className="button primary" href="/progress">See your progress</Link>
          <button type="button" disabled={busy} onClick={() => run(signOut)}>Sign out</button>
        </div>
        <h2>Delete your data</h2>
        <div className="actions">
          <ConfirmButton label="Clear my progress" question="Clear all your answers, simulations, lessons, inbox level and flags?" confirm="Yes, clear them" disabled={busy} onConfirm={() => run(async () => { if (!(await clear())) throw new Error('Your progress could not be cleared. Try again.'); }, 'Your progress was cleared.')} />
          <ConfirmButton label="Delete my account" question="Delete your account and everything in it? This cannot be undone." confirm="Yes, delete it" disabled={busy} onConfirm={() => run(deleteAccount, 'Your account was deleted.')} />
        </div>
        <p role="status">{message}</p>
      </main>
    );
  }

  return (
    <main className="page narrow">
      <h1>Save your progress online</h1>
      {!configured ? (
        <p className="lead">Accounts are not switched on for this site. Your progress is saved in this browser.</p>
      ) : (
        <>
          <p className="lead">Sign in with your email to carry on from any device. We send you a code, so there is no password to remember or steal.</p>
          <p>Progress in this browser moves into your account when you sign in.</p>
          <form
            className="stack-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (sent) void run(() => finishSignIn(email.trim(), code.replace(/\s/g, '')));
              else void run(async () => { await sendCode(email.trim(), captcha); setSent(true); setCaptcha(null); });
            }}
          >
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" required autoComplete="email" disabled={sent} value={email} onChange={(event) => setEmail(event.target.value)} />
            {sent && (
              <>
                <p role="status">We sent a code to {email.trim()}. It can take a minute to arrive.</p>
                <label htmlFor="code">Code from the email</label>
                <input id="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,12}" title="The numbers from the email" value={code} onChange={(event) => setCode(event.target.value)} />
              </>
            )}
            {!sent && captchaSiteKey && <TurnstileWidget siteKey={captchaSiteKey} onSuccess={setCaptcha} onError={() => setCaptcha(null)} />}
            <div className="actions">
              <button type="submit" className="primary" disabled={busy || (!sent && Boolean(captchaSiteKey) && !captcha)}>{busy ? 'Checking' : sent ? 'Sign in' : 'Email me a code'}</button>
              {sent && <button type="button" onClick={() => { setSent(false); setCode(''); setMessage(''); }}>Use a different address</button>}
            </div>
          </form>
        </>
      )}
      <p role="alert">{message || error}</p>
    </main>
  );
}
