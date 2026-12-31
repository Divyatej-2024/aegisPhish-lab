import { expect, it } from 'vitest';
import { matchesAnswer } from '@/lib/short-answer';
import { challenges } from './challenges';
import { decoders } from './decode';

const challenge = (id: string) => challenges.find((c) => c.id === id)!;
const solves = (id: string, flag: string | null) => matchesAnswer(flag ?? '', challenge(id).answers);

it('can solve every evidence challenge with the decoder on the page', () => {
  expect(solves('CRYPTO-06', decoders.Base64(challenge('CRYPTO-06').artifact!))).toBe(true);
  expect(solves('FORENSICS-02', decoders.Hex(/payload_hex=(\w+)/.exec(challenge('FORENSICS-02').artifact!)![1]))).toBe(true);
  expect(solves('LOGIC-01', decoders['Shifted letters'](challenge('LOGIC-01').artifact!, 7))).toBe(true);
  expect(solves('WEB-02', decoders['Web address (%7B)'](/note=([^;]+)/.exec(challenge('WEB-02').artifact!)![1]))).toBe(true);
  expect(challenge('OSINT-01').artifact).toContain(challenge('OSINT-01').answers[0]);
});

it('says so when text is not in that format', () => {
  expect(decoders.Base64('***')).toBeNull();
  expect(decoders.Hex('xyz')).toBeNull();
  expect(decoders['Web address (%7B)']('%zz')).toBeNull();
});
