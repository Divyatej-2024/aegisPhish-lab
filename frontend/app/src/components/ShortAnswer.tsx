'use client';

import { useState } from 'react';
import { matchesAnswer } from '@/lib/short-answer';

type Props = { id: string; accepted: readonly string[]; explanation: string; hint?: string; solved: boolean; onSolved: () => void };

/** A question box. A wrong answer never gives the solution away; the learner has to ask for it. */
export function ShortAnswer({ id, accepted, explanation, hint, solved, onSolved }: Props) {
  const [value, setValue] = useState('');
  const [state, setState] = useState<'idle' | 'right' | 'wrong' | 'shown'>('idle');
  const [showHint, setShowHint] = useState(false);

  return (
    <form
      className="short-answer"
      onSubmit={(event) => {
        event.preventDefault();
        const right = matchesAnswer(value, accepted);
        setState(right ? 'right' : 'wrong');
        if (right) onSolved();
      }}
    >
      <label htmlFor={id}>Your answer</label>
      <div className="answer-row">
        <input id={id} value={value} autoComplete="off" onChange={(event) => { setValue(event.target.value); setState('idle'); }} />
        <button type="submit" className="primary" disabled={!value.trim()}>Check answer</button>
      </div>
      <div className="actions">
        {hint && <button type="button" aria-expanded={showHint} onClick={() => setShowHint(!showHint)}>{showHint ? 'Hide hint' : 'Show hint'}</button>}
        {state === 'wrong' && <button type="button" onClick={() => setState('shown')}>Show the answer</button>}
        {solved && state !== 'right' && <span className="tag safe">Solved</span>}
      </div>
      {showHint && <p>{hint}</p>}
      <div role="status">
        {state === 'wrong' && <p className="feedback review"><b>Not quite.</b> Have another go{hint && !showHint ? ', or open the hint' : ''}.</p>}
        {state === 'right' && <p className="feedback safe"><b>Correct.</b> {explanation}</p>}
        {state === 'shown' && <p className="feedback review"><b>Answer: {accepted[0]}.</b> {explanation}</p>}
      </div>
    </form>
  );
}
