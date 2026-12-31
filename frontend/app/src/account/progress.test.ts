import { beforeEach, describe, expect, it } from 'vitest';
import { emptyProgress, hasProgress, loadDevice, mergeProgress, saveDevice } from './progress';
import { challenges } from '@/app/ctf/challenges';
import { allLessons } from '@/curriculum/catalog';
import { newInboxState } from '@/inbox/generator';

const flag = challenges[0].id;
const other = challenges[1].id;
const lesson = allLessons[0].id;
beforeEach(() => localStorage.clear());

describe('progress on this device', () => {
  it('saves and loads, and reads progress saved by earlier versions', () => {
    localStorage.setItem('enphisim.training.v1.local', '{"1":0}');
    localStorage.setItem('aegis.ctf.progress.v1', JSON.stringify([flag, flag, 'made-up']));
    const saved = loadDevice();
    expect(saved).toEqual({ answers: { 1: 0 }, inbox: newInboxState, ctf: [flag], lessons: [], stories: [] });
    saveDevice({ ...saved, inbox: { ...newInboxState, level: 3, rounds: 4 }, lessons: [lesson], stories: ['sim-wire-request'] });
    expect(loadDevice()).toMatchObject({ lessons: [lesson], stories: ['sim-wire-request'] });
    expect(loadDevice().inbox).toMatchObject({ level: 3, rounds: 4 });
  });
  it('survives damaged data', () => {
    for (const key of ['enphisim.training.v1.local', 'aegis.ctf.progress.v1', 'aegis.inbox.v1', 'aegis.lessons.v1']) localStorage.setItem(key, '{oops');
    expect(loadDevice()).toEqual(emptyProgress);
    expect(hasProgress(loadDevice())).toBe(false);
  });
});

it('keeps the account answer where both exist, and loses nothing else', () => {
  const device = { answers: { 1: 1, 2: 2 }, inbox: { ...newInboxState, level: 4, rounds: 9 }, ctf: [flag], lessons: [lesson], stories: ['sim-wire-request'] };
  const account = { answers: { 1: 0, 3: 1 }, inbox: { ...newInboxState, level: 2, rounds: 3 }, ctf: [other], lessons: [allLessons[1].id], stories: [] };
  const joined = mergeProgress(device, account);
  expect(joined.answers).toEqual({ 1: 0, 2: 2, 3: 1 });
  expect(joined.inbox.level).toBe(4);
  expect(joined.ctf).toEqual([other, flag]);
  expect(joined.stories).toEqual(['sim-wire-request']);
  expect(joined.lessons).toEqual([allLessons[1].id, lesson]);
});
