import { localAnswers, saveLocal } from '@/training/store';
import { challenges } from '@/app/ctf/challenges';
import { newInboxState, readInboxState } from '@/inbox/generator';
import type { Progress } from './cloud';

const CTF_KEY = 'aegis.ctf.progress.v1';
const INBOX_KEY = 'aegis.inbox.v1';
const knownFlags = new Set(challenges.map((c) => c.id));

export const emptyProgress: Progress = { answers: {}, inbox: newInboxState, ctf: [] };

const read = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
};
export const cleanFlags = (value: unknown) => (Array.isArray(value) ? [...new Set(value.filter((id): id is string => knownFlags.has(id)))] : []);

export const loadDevice = (): Progress => ({ answers: localAnswers(), inbox: readInboxState(read(INBOX_KEY)), ctf: cleanFlags(read(CTF_KEY)) });

/** Throws if this browser blocks storage, so the caller can say so. */
export const saveDevice = ({ answers, inbox, ctf }: Progress) => {
  saveLocal(answers);
  localStorage.setItem(INBOX_KEY, JSON.stringify(inbox));
  localStorage.setItem(CTF_KEY, JSON.stringify(ctf));
};

/** Joins progress from this browser with the account's. The account wins where both have an answer. */
export const mergeProgress = (device: Progress, account: Progress): Progress => ({
  answers: { ...device.answers, ...account.answers },
  inbox: device.inbox.rounds > account.inbox.rounds ? device.inbox : account.inbox,
  ctf: [...new Set([...account.ctf, ...device.ctf])],
});

export const hasProgress = (p: Progress) => Object.keys(p.answers).length > 0 || p.inbox.rounds > 0 || p.ctf.length > 0;
