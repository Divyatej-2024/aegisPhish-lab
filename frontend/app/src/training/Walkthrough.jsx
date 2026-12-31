import React, { useEffect, useRef, useState } from 'react';
import { lessons, modules } from './lessons';
import { scenarios } from './scenarios';
import ScenarioWorkspace from './ScenarioWorkspace';
import Coach from './Coach';
import { buildCaseReport } from './case-report';

const optionOrders = [[1, 0, 2], [2, 1, 0], [0, 2, 1], [2, 0, 1], [1, 2, 0], [0, 1, 2]];
const stages = ['Inspect', 'Verify', 'Decide', 'Review'];

export default function Walkthrough({ lesson, answers, busy, onSave, onOpen, onDone }) {
  const [stage, setStage] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [choice, setChoice] = useState(null);
  const [note, setNote] = useState('');
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState('');
  const step = useRef(null);
  const started = useRef(false);
  const scenario = scenarios[lesson.id - 1];
  const { role, steps, handoff } = lesson.walkthrough;
  const order = optionOrders[(lesson.id * 7 + Math.floor(lesson.id / 3)) % optionOrders.length];
  const safe = choice === lesson.correct;
  const inModule = lessons.filter((l) => l.module === lesson.module);
  const next = lessons[lesson.id];

  // Each step replaces the last, so move keyboard and screen reader focus to the new one.
  useEffect(() => {
    if (started.current) step.current?.focus();
    started.current = true;
  }, [stage]);

  async function decide(index) {
    if (busy) return;
    setFailed(false);
    if (await onSave(lesson.id, index)) {
      setChoice(index);
      setStage(3);
    } else setFailed(true);
  }
  function restart() {
    setStage(0); setRevealed(false); setChoice(null); setMessage('');
  }
  async function copyReport() {
    try {
      await navigator.clipboard.writeText(buildCaseReport({ lesson, scenario, choice, note }));
      setMessage('Report copied');
    } catch {
      setMessage('This browser blocked copying. Allow clipboard access and try again.');
    }
  }

  return <article aria-labelledby="case-title">
    <p className="quiet">{modules[lesson.module - 1]}, case {inModule.findIndex((l) => l.id === lesson.id) + 1} of {inModule.length}</p>
    <h1 id="case-title">{lesson.title}</h1>
    <p className="quiet">You are: {role}.{Object.hasOwn(answers, lesson.id) && stage < 3 && ' Your new answer will replace the last one.'}</p>
    <ol className="stages" aria-label="Steps">
      {stages.map((name, i) => <li key={name} aria-current={i === stage ? 'step' : undefined} className={i < stage ? 'done' : ''}>{name}</li>)}
    </ol>
    <h2 ref={step} tabIndex={-1}>{['Inspect what was reported', 'Check it against a trusted record', lesson.question, safe ? 'Safe choice' : 'Risky choice'][stage]}</h2>

    {stage === 3 && <div className={'feedback ' + (safe ? 'safe' : 'review')} role="status">
      <p><b>You chose:</b> {lesson.options[choice]}</p>
      <p>{safe ? scenario.safe : scenario.unsafe}</p>
      {!safe && <p><b>Safer:</b> {lesson.options[lesson.correct]}</p>}
      <p>{lesson.explanation}</p>
      <p><b>Next, for the security team:</b> {handoff}</p>
    </div>}
    {stage === 2 && <div className="choices">
      {order.map((index) => <button type="button" key={index} disabled={busy} onClick={() => decide(index)}>{lesson.options[index]}</button>)}
      {failed && <p role="alert">Your answer was not saved. Try again.</p>}
    </div>}
    {stage === 3 && <div className="after">
      <label><span>Explain your decision in your own words (added to the report, not saved)</span><textarea id="case-note" rows={3} maxLength={1000} value={note} onChange={(e) => { setNote(e.target.value); setMessage(''); }}/></label>
      <div className="actions">
        {next ? <button type="button" className="primary" onClick={() => onOpen(next.id)}>Next case</button> : <button type="button" className="primary" onClick={onDone}>See your progress</button>}
        <button type="button" onClick={copyReport}>Copy case report</button>
        <button type="button" onClick={restart}>{safe ? 'Do it again' : 'Try again'}</button>
      </div>
      <p role="status">{message}</p>
    </div>}

    {stage >= 2 && <h3>The evidence</h3>}
    <ScenarioWorkspace scenario={scenario} stage={stage} revealed={revealed} steps={steps} busy={busy}
      onReveal={() => setRevealed(true)} onContinue={() => { setRevealed(false); setStage((s) => s + 1); }}/>
    <Coach embedded lesson={lesson} stage={stage} revealed={revealed} answers={answers}/>
  </article>;
}
