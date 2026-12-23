import { describe, expect, it } from 'vitest';
import { matchesAnswer } from './short-answer';
import { challenges } from '@/app/ctf/challenges';
import { units } from '@/app/curriculum/cryptography/units';

describe('short answers', () => {
  it('ignores case, punctuation, hyphens and a leading article', () => {
    expect(matchesAnswer(' The Private-Key. ', ['private key'])).toBe(true);
    expect(matchesAnswer('No.', ['no'])).toBe(true);
  });

  it('rejects empty, partial and wrong answers', () => {
    for (const given of ['', '  ', '...', 'the', 'private', 'public key']) expect(matchesAnswer(given, ['private key'])).toBe(false);
  });

  it('accepts the first listed answer of every question, and every question has a unique id', () => {
    for (const c of challenges) expect(matchesAnswer(c.answers[0], c.answers)).toBe(true);
    for (const u of units) expect(matchesAnswer(u.answer, [u.answer])).toBe(true);
    expect(new Set(challenges.map((c) => c.id)).size).toBe(challenges.length);
  });
});
