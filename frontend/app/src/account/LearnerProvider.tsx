'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as cloud from './cloud';
import { cleanFlags, emptyProgress, hasProgress, loadDevice, mergeProgress, saveDevice } from './progress';

type Value = {
  /** False until saved progress has been read, so pages don't flash "0 done". */
  ready: boolean;
  learner: cloud.Learner | null;
  progress: cloud.Progress;
  error: string;
  /** Saves a change. Resolves to false if it could not be saved. */
  save: (change: Partial<cloud.Progress>) => Promise<boolean>;
  finishSignIn: (email: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  clear: () => Promise<boolean>;
  deleteAccount: () => Promise<void>;
};

const Context = createContext<Value | null>(null);
export const useLearner = () => {
  const value = useContext(Context);
  if (!value) throw new Error('useLearner needs LearnerProvider');
  return value;
};

export function LearnerProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [learner, setLearner] = useState<cloud.Learner | null>(null);
  const [progress, setProgress] = useState<cloud.Progress>(emptyProgress);
  const [error, setError] = useState('');
  const current = useRef(progress);
  const show = useCallback((next: cloud.Progress) => {
    current.current = next;
    setProgress(next);
  }, []);

  const open = useCallback(async () => {
    const { learner: found, progress: account } = await cloud.loadLearner();
    const device = loadDevice();
    const joined = mergeProgress(device, { ...account, ctf: cleanFlags(account.ctf) });
    if (hasProgress(device)) {
      await Promise.all([cloud.saveAnswers(found.id, joined.answers), cloud.saveState(found.id, joined)]);
      // It now belongs to the account. Leaving a copy could hand it to the next person who signs in here.
      saveDevice(emptyProgress);
    }
    setLearner(found);
    show(joined);
  }, [show]);

  const fail = useCallback((problem: unknown) => {
    if (problem instanceof cloud.SignedOutError) {
      setLearner(null);
      show(loadDevice());
    }
    setError(problem instanceof Error && !(problem instanceof TypeError) ? problem.message : 'Your progress could not be reached. Check your connection and try again.');
  }, [show]);

  useEffect(() => {
    show(loadDevice());
    if (!cloud.configured || !cloud.hasSession()) {
      setReady(true);
      return;
    }
    open().catch(fail).finally(() => setReady(true));
  }, [open, fail, show]);

  const value = useMemo<Value>(() => ({
    ready, learner, progress, error,
    async save(change) {
      const before = current.current;
      const next = { ...before, ...change };
      try {
        if (learner) {
          if (change.answers) {
            const changed = Object.fromEntries(Object.entries(change.answers).filter(([id, answer]) => before.answers[Number(id)] !== answer));
            await cloud.saveAnswers(learner.id, changed);
          }
          if (change.inbox || change.ctf || change.lessons || change.stories) await cloud.saveState(learner.id, next);
        } else saveDevice(next);
        show({ ...current.current, ...change });
        setError('');
        return true;
      } catch (problem) {
        if (learner) fail(problem);
        else setError('This browser is blocking storage, so your progress was not saved.');
        return false;
      }
    },
    async finishSignIn(email, code) {
      await cloud.verifyCode(email, code);
      await open();
      setError('');
    },
    async signOut() {
      await cloud.signOut();
      setLearner(null);
      show(loadDevice());
    },
    async clear() {
      try {
        if (learner) await cloud.clearProgress(learner.id);
        else saveDevice(emptyProgress);
        show(emptyProgress);
        setError('');
        return true;
      } catch (problem) {
        fail(problem);
        return false;
      }
    },
    async deleteAccount() {
      await cloud.deleteAccount();
      setLearner(null);
      show(loadDevice());
    },
  }), [ready, learner, progress, error, open, fail, show]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
