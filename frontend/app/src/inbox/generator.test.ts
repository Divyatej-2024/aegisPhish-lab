import { describe, expect, it } from 'vitest';
import { createRound, finishRound, makeLookalike, newInboxState, readInboxState, ROUND_SIZE, weakestClue, type Clue, type Message } from './generator';

const rounds = Array.from({ length: 500 }, (_, i) => createRound(i * 104729, { level: (i % 5) + 1, misses: {} }));
const all = rounds.flatMap((round) => round.messages.map((message) => ({ message, round })));
const trusted = new Set(rounds[0].contacts.map((c) => c.domain));
const domainOf = (address: string) => address.split('@')[1];
const linkHost = (m: Message) => (m.link ? new URL(m.link.url).host : null);

describe('practice inbox', () => {
  it('always has eight different messages, with a fair mix', () => {
    for (const { messages } of rounds) {
      expect(messages).toHaveLength(ROUND_SIZE);
      expect(new Set(messages.map((m) => m.subject + m.from.address)).size).toBe(ROUND_SIZE);
      const bad = messages.filter((m) => !m.genuine).length;
      expect(bad).toBeGreaterThanOrEqual(3);
      expect(bad).toBeLessThanOrEqual(5);
    }
  });

  it('makes every genuine message pass every check', () => {
    for (const { message: m } of all.filter(({ message }) => message.genuine)) {
      expect(trusted.has(domainOf(m.from.address))).toBe(true);
      if (m.link) expect(linkHost(m)).toBe(domainOf(m.from.address));
      expect(m.replyTo).toBeUndefined();
      expect(m.attachment ?? '.pdf').toMatch(/^[^.]*\.pdf$/);
      expect(m.body.join(' ')).not.toMatch(/password|gift card|new bank|staff list with/i);
    }
  });

  it('makes every suspicious message provably suspicious from what is on screen', () => {
    const visible: Record<Clue, (m: Message) => boolean> = {
      sender: (m) => !trusted.has(domainOf(m.from.address)),
      lookalike: (m) => !trusted.has(domainOf(m.from.address)),
      subdomain: (m) => !trusted.has(domainOf(m.from.address)) && [...trusted].some((d) => domainOf(m.from.address).startsWith(`${d}.`)),
      secret: (m) => /password/.test(m.body.join(' ')),
      link: (m) => trusted.has(domainOf(m.from.address)) && !trusted.has(linkHost(m)!),
      file: (m) => /\.exe$/.test(m.attachment!),
      reply: (m) => !trusted.has(domainOf(m.replyTo!)),
      process: (m) => /gift cards|new bank|staff list/i.test(m.body.join(' ')),
    };
    const seen = new Set<Clue>();
    for (const { message: m } of all.filter(({ message }) => !message.genuine)) {
      seen.add(m.clue!);
      expect(visible[m.clue!](m), `${m.clue}: ${JSON.stringify(m)}`).toBe(true);
    }
    expect(seen.size).toBe(8);
  });

  it('only ever uses .example addresses', () => {
    for (const { message: m } of all) {
      for (const host of [domainOf(m.from.address), linkHost(m), m.replyTo && domainOf(m.replyTo)]) if (host) expect(host).toMatch(/\.example$/);
    }
  });

  it('repeats a round from its seed and changes with a new one', () => {
    expect(createRound(7, newInboxState)).toEqual(createRound(7, newInboxState));
    expect(createRound(7, newInboxState)).not.toEqual(createRound(8, newInboxState));
  });

  it('never makes a lookalike that equals the real name', () => {
    for (const domain of trusted) for (let i = 0; i < 6; i += 1) expect(makeLookalike(domain, { pick: (list) => list[i % list.length], int: () => 0 })).not.toBe(domain);
  });
});

describe('difficulty', () => {
  const play = (level: number, right: boolean, state = { ...newInboxState, level }) => {
    const round = createRound(99, state);
    return { round, result: finishRound(round, Object.fromEntries(round.messages.map((m) => [m.id, right ? m.genuine : !m.genuine])), state) };
  };
  it('rises after a strong round, falls after a weak one, and stays in range', () => {
    expect(play(2, true).result.state).toMatchObject({ level: 3, rounds: 1, streak: 1 });
    expect(play(2, false).result.state).toMatchObject({ level: 1, streak: 0 });
    expect(play(5, true).result.state.level).toBe(5);
    expect(play(1, false).result.state.level).toBe(1);
  });
  it('shows more of what was missed', () => {
    const count = (misses: Partial<Record<Clue, number>>) => Array.from({ length: 300 }, (_, i) => createRound(i, { level: 4, misses })).flatMap((r) => r.messages).filter((m) => m.clue === 'lookalike').length;
    expect(count({ lookalike: 3 })).toBeGreaterThan(count({}) * 1.5);
    const { state } = play(1, false).result;
    expect(weakestClue(state)).not.toBeNull();
  });
  it('ignores damaged saved data', () => {
    for (const bad of [null, 'x', [], { level: 99, misses: { sender: -1, other: 4 } }]) expect(readInboxState(bad)).toEqual(newInboxState);
    expect(readInboxState({ level: 3, rounds: 2, streak: 1, bestStreak: 1, misses: { link: 2 } })).toMatchObject({ level: 3, misses: { link: 2 } });
  });
});
