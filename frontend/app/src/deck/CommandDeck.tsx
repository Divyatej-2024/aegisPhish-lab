'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLearner } from '@/account/LearnerProvider';
import { parts } from '@/account/parts';
import type { Deck } from './scene';

/** The 3D scene on the home page. Its labels are ordinary links, so it works without a mouse or WebGL. */
export function CommandDeck({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { progress } = useLearner();
  const towers = useMemo(() => parts(progress), [progress]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLAnchorElement | null)[]>([]);
  const deck = useRef<Deck | null>(null);
  const [live, setLive] = useState(false);
  const [moving, setMoving] = useState(true);
  const latest = useRef({ router, towers });
  latest.current = { router, towers };

  useEffect(() => {
    let gone = false;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMoving(!still);
    import('./scene').then(({ createDeck }) => {
      if (gone || !canvas.current) return;
      deck.current = createDeck({ canvas: canvas.current, labels: labels.current.filter((l) => l !== null), moving: !still, onOpen: (i) => latest.current.router.push(latest.current.towers[i].href) });
      deck.current.setLevels(latest.current.towers.map((t) => t.value / t.max));
      setLive(true);
    }).catch(() => { /* No WebGL: the labels stay as a plain row of links. */ });
    return () => { gone = true; deck.current?.dispose(); deck.current = null; };
  }, []);
  useEffect(() => { deck.current?.setLevels(towers.map((t) => t.value / t.max)); }, [towers]);

  return (
    <section className={`deck${live ? ' live' : ''}`} aria-label="The lab">
      <canvas ref={canvas} aria-hidden="true" />
      <div className="deck-words">{children}</div>
      <ul className="deck-labels">
        {towers.map((t, i) => (
          <li key={t.href}>
            <Link ref={(el) => { labels.current[i] = el; }} href={t.href} onPointerEnter={() => deck.current?.highlight(i)} onPointerLeave={() => deck.current?.highlight(-1)} onFocus={() => deck.current?.highlight(i)} onBlur={() => deck.current?.highlight(-1)}>
              <b>{t.label}</b> <span>{t.value}/{t.max}</span>
            </Link>
          </li>
        ))}
      </ul>
      {live && (
        <div className="deck-help">
          <p>Drag to look around. Blue messages are genuine, orange ones are tricks. Towers light up as you progress.</p>
          <button type="button" onClick={() => { deck.current?.setMoving(!moving); setMoving(!moving); }}>{moving ? 'Pause' : 'Play'}</button>
        </div>
      )}
    </section>
  );
}
