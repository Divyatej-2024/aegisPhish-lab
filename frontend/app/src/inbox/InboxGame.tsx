'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLearner } from '@/account/LearnerProvider';
import { clueNames, createRound, finishRound, rules, weakestClue, type Message, type Round } from './generator';

const FIRST = 2;
const GAP_MS = 2500;

function MessageView({ message, call, onCall, onNext, last }: { message: Message; call?: boolean; onCall: (genuine: boolean) => void; onNext: () => void; last: boolean }) {
  const [showLink, setShowLink] = useState(false);
  const verdict = useRef<HTMLHeadingElement>(null);
  const answered = call !== undefined;
  const right = call === message.genuine;
  useEffect(() => { if (answered) verdict.current?.focus(); }, [answered]);

  return (
    <article className="message" aria-labelledby="message-title">
      <h2 id="message-title">{message.subject}</h2>
      <dl>
        <div><dt>From</dt><dd>{message.from.name} &lt;{message.from.address}&gt;</dd></div>
        {message.replyTo && <div><dt>Replies go to</dt><dd>{message.replyTo}</dd></div>}
      </dl>
      <div className="message-body">
        {message.body.map((line) => <p key={line}>{line}</p>)}
        {message.link && (
          <p>
            <button type="button" className="fake-link" aria-expanded={showLink || answered} onClick={() => setShowLink(true)}>{message.link.text}</button>
            {(showLink || answered) && <span className="link-target">Goes to {message.link.url}</span>}
          </p>
        )}
        {message.attachment && <p className="attachment">Attachment: {message.attachment}</p>}
      </div>
      {!answered ? (
        <div className="actions">
          <button type="button" className="primary" onClick={() => onCall(false)}>Report it</button>
          <button type="button" className="primary" onClick={() => onCall(true)}>It&apos;s genuine</button>
        </div>
      ) : (
        <div className={`feedback ${right ? 'safe' : 'review'}`}>
          <h3 ref={verdict} tabIndex={-1}>{right ? 'Right' : 'Not this time'}: {message.genuine ? 'it was genuine' : 'it was a trick'}</h3>
          <p>{message.explanation}</p>
          <button type="button" className="primary" onClick={onNext}>{last ? 'See your score' : 'Next message'}</button>
        </div>
      )}
    </article>
  );
}

export default function InboxGame() {
  const { ready, progress, save, error } = useLearner();
  const { inbox } = progress;
  const [round, setRound] = useState<Round | null>(null);
  const [arrived, setArrived] = useState(0);
  const [openId, setOpenId] = useState(0);
  const [calls, setCalls] = useState<Record<number, boolean>>({});
  const [score, setScore] = useState<number | null>(null);
  const [startLevel, setStartLevel] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);
  const weak = weakestClue(inbox);

  useEffect(() => {
    if (!round || arrived >= round.messages.length) return;
    const timer = setTimeout(() => setArrived((n) => n + 1), GAP_MS);
    return () => clearTimeout(timer);
  }, [round, arrived]);

  const start = () => {
    setRound(createRound(crypto.getRandomValues(new Uint32Array(1))[0], inbox));
    setStartLevel(inbox.level);
    setCalls({});
    setScore(null);
    setOpenId(0);
    setArrived(FIRST);
  };
  // On a phone the list scrolls sideways, so keep the open message in view.
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const item = list.current?.children[openId] as HTMLElement | undefined;
    if (item && list.current) list.current.scrollLeft = item.offsetLeft - list.current.offsetLeft;
  }, [openId, arrived]);
  const waiting = useMemo(() => round?.messages.filter((m) => !(m.id in calls)) ?? [], [round, calls]);
  const next = () => {
    if (!round) return;
    if (waiting.length) {
      // Messages arrive in order, so bring the next one in early if the learner is ahead.
      setArrived((n) => Math.max(n, waiting[0].id + 1));
      setOpenId(waiting[0].id);
      return;
    }
    const result = finishRound(round, calls, inbox);
    setScore(result.correct);
    void save({ inbox: result.state });
    window.scrollTo(0, 0);
  };
  useEffect(() => { if (score !== null) heading.current?.focus(); }, [score]);

  if (!round || score !== null) {
    const missed = round && score !== null ? round.messages.filter((m) => calls[m.id] !== m.genuine) : [];
    return (
      <main className="page">
        <h1 ref={heading} tabIndex={-1}>{score === null ? 'Which of these would you trust?' : `${score} of ${round!.messages.length} right`}</h1>
        {score === null ? <p className="lead">Eight messages arrive. Some are genuine and some are tricks. Check each one, then report it or trust it. Every inbox is new.</p>
          : <p className="lead">{inbox.level > startLevel ? `You move up to level ${inbox.level}.` : inbox.level < startLevel ? `Level ${inbox.level} next, to build up again.` : `You stay at level ${inbox.level}. Get seven right to move up.`}</p>}
        {error && <p role="alert" className="feedback review">{error}</p>}
        <ol className="levels" aria-label={`Level ${inbox.level} of 5`}>{[1, 2, 3, 4, 5].map((n) => <li key={n} className={n <= inbox.level ? 'on' : ''}>{n}</li>)}</ol>
        <div className="actions"><button type="button" className="primary" disabled={!ready} onClick={start}>{inbox.rounds ? `Start a level ${inbox.level} inbox` : 'Open your first inbox'}</button></div>
        {inbox.rounds > 0 && <p className="quiet">{inbox.rounds} {inbox.rounds === 1 ? 'inbox' : 'inboxes'} finished. Best run of perfect scores: {inbox.bestStreak}.{weak && ` You most often miss ${clueNames[weak]}, so you will see more of them.`}</p>}
        {missed.length > 0 && <section className="missed"><h2>Worth another look</h2><ul>{missed.map((m) => <li key={m.id}><h3>{m.subject}</h3><p>{m.explanation}</p></li>)}</ul></section>}
      </main>
    );
  }

  const open = round.messages[openId];
  const done = round.messages.length - waiting.length;
  return (
    <main className="page">
      <h1>{done} of {round.messages.length} checked</h1>
      <progress max={round.messages.length} value={done} aria-label="Messages checked" />
      <div className="mailbox">
        <section aria-label="Inbox">
          <ul className="mail-list" ref={list}>
            {round.messages.slice(0, arrived).map((m) => (
              <li key={m.id}>
                <button type="button" aria-current={m.id === openId} className={m.id in calls ? (calls[m.id] === m.genuine ? 'was-right' : 'was-wrong') : 'unread'} onClick={() => setOpenId(m.id)}>
                  <strong>{m.from.name}</strong><span>{m.subject}</span>
                  {m.id in calls && <span className="quiet">{calls[m.id] === m.genuine ? 'Right' : 'Missed'}</span>}
                </button>
              </li>
            ))}
          </ul>
          <p className="quiet" role="status">{arrived < round.messages.length ? `${round.messages.length - arrived} more on the way` : 'All messages are here'}</p>
        </section>
        <MessageView key={`${openId}-${round.messages[0].subject}`} message={open} call={calls[openId]} last={!waiting.length} onCall={(genuine) => setCalls((c) => ({ ...c, [openId]: genuine }))} onNext={next} />
        <aside aria-labelledby="know-title">
          <h2 id="know-title">What you know</h2>
          <h3>Your contacts</h3>
          <dl className="contacts">{round.contacts.map((c) => <div key={c.domain}><dt>{c.name}</dt><dd>{c.domain}</dd></div>)}</dl>
          <h3>Company rules</h3>
          <ul className="bullets">{rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
        </aside>
      </div>
    </main>
  );
}
