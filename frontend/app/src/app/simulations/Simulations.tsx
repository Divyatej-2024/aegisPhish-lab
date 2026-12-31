'use client';

import { useEffect, useRef, useState } from 'react';
import { useLearner } from '@/account/LearnerProvider';
import { stories, type Outcome, type Story } from '@/simulations/stories';

const outcomeLabel: Record<Outcome, string> = { safe: 'Safe', slow: 'Not enough', harm: 'Harm done' };

function Player({ story, onFinish, onLeave, next }: { story: Story; onFinish: (allSafe: boolean) => void; onLeave: () => void; next?: Story }) {
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const focus = useRef<HTMLHeadingElement>(null);
  const over = at === story.steps.length;
  const step = story.steps[at];
  const picked = step && picks[at] !== undefined ? step.choices[picks[at]] : null;
  useEffect(() => { focus.current?.focus(); }, [at, picks.length]);

  const chosen = picks.map((pick, i) => story.steps[i].choices[pick]);
  const safe = chosen.filter((c) => c.outcome === 'safe').length;
  const advance = () => {
    if (at === story.steps.length - 1) onFinish(safe === story.steps.length);
    setAt(at + 1);
    window.scrollTo(0, 0);
  };
  const restart = () => { setPicks([]); setAt(0); };

  if (over) {
    return (
      <article className="story">
        <h1 ref={focus} tabIndex={-1}>{safe === story.steps.length ? 'Attack stopped' : `${safe} of ${story.steps.length} steps handled safely`}</h1>
        <p className="lead">{story.lesson}</p>
        <h2>What happened</h2>
        <ol className="timeline">
          {chosen.map((c, i) => (
            <li key={story.steps[i].title} className={c.outcome}>
              <h3>{story.steps[i].title}</h3>
              <p><b>{outcomeLabel[c.outcome]}.</b> {c.label}.</p>
              {c.outcome !== 'safe' && <p>Safer: {story.steps[i].choices.find((o) => o.outcome === 'safe')!.label}.</p>}
            </li>
          ))}
        </ol>
        <div className="actions">
          {safe < story.steps.length && <button type="button" className="primary" onClick={restart}>Try it again</button>}
          {next && <a className={`button${safe === story.steps.length ? ' primary' : ''}`} href={`#${next.id}`}>Next: {next.title}</a>}
          <button type="button" onClick={onLeave}>All simulations</button>
        </div>
      </article>
    );
  }

  return (
    <article className="story">
      <button type="button" onClick={onLeave}>All simulations</button>
      <h1>{story.title}</h1>
      <p className="quiet">{story.kind}, step {at + 1} of {story.steps.length}</p>
      <progress max={story.steps.length} value={at} aria-label="Steps finished" />
      <section className="record">
        <h2 ref={picked ? undefined : focus} tabIndex={-1}>{step.title}</h2>
        <dl>{step.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        {step.body && <p className="message-text">{step.body}</p>}
      </section>
      <h3>{step.question}</h3>
      {!picked ? (
        <div className="choices">{step.choices.map((c, i) => <button type="button" key={c.label} onClick={() => setPicks([...picks, i])}>{c.label}</button>)}</div>
      ) : (
        <div className={`feedback ${picked.outcome === 'safe' ? 'safe' : 'review'}`}>
          <h3 ref={focus} tabIndex={-1}>{outcomeLabel[picked.outcome]}</h3>
          <p>You chose: {picked.label}.</p>
          <p>{picked.result}</p>
          <button type="button" className="primary" onClick={advance}>{at === story.steps.length - 1 ? 'See how it ended' : 'What happens next'}</button>
        </div>
      )}
    </article>
  );
}

export default function Simulations() {
  const { progress, error, save } = useLearner();
  const done = progress.stories;
  const [openId, setOpenId] = useState('');

  // The open story lives in the address, so Back works and one can be linked to.
  useEffect(() => {
    const update = () => { setOpenId(window.location.hash.slice(1)); window.scrollTo(0, 0); };
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  const index = stories.findIndex((s) => s.id === openId);
  const story = stories[index];
  if (story) {
    return (
      <main className="page narrow">
        {error && <p role="alert" className="feedback review">{error}</p>}
        <Player key={story.id} story={story} next={stories[index + 1]} onLeave={() => { window.location.hash = ''; }} onFinish={(allSafe) => { if (allSafe && !done.includes(story.id)) void save({ stories: [...done, story.id] }); }} />
      </main>
    );
  }
  return (
    <main className="page">
      <h1>{done.length === stories.length ? 'Every attack stopped' : `${done.length} of ${stories.length} attacks stopped`}</h1>
      <p className="lead">Each attack unfolds in three steps. Every choice has a consequence, and the attacker usually tries again. Handle all three steps safely to stop it.</p>
      <progress max={stories.length} value={done.length} aria-label="Attacks stopped" />
      {error && <p role="alert" className="feedback review">{error}</p>}
      <ul className="areas story-list">
        {stories.map((s) => (
          <li key={s.id}>
            <h2><a href={`#${s.id}`}>{s.title}</a></h2>
            <p>{s.summary}</p>
            <p><span className="quiet">{s.kind}, {s.level.toLowerCase()}</span> {done.includes(s.id) && <span className="tag safe">Stopped</span>}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
