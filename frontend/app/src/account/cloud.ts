// Talks to Supabase directly. Database policies, not this file, are what stop
// one learner from reading another's progress.
import { COURSE_VERSION } from '@/training/lessons';
import { sanitizeAnswers } from '@/training/store';
import { readInboxState, type InboxState } from '@/inbox/generator';
import { isLesson } from '@/curriculum/catalog';
import { isStory } from '@/simulations/stories';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
export const captchaSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';
const AUTH_KEY = 'enphisim.training.v1.auth';

const validUrl = () => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
};
export const configured = validUrl() && key.startsWith('sb_publishable_');

export type Answers = Record<number, number>;
export type Progress = { answers: Answers; inbox: InboxState; ctf: string[]; lessons: string[]; stories: string[] };
export type Learner = { id: string; email: string | null };
type Session = { access_token: string; refresh_token: string; expires_at: number };

export class SignedOutError extends Error {}

const readSession = (): Session | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
    return saved?.access_token && saved?.refresh_token ? saved : null;
  } catch {
    return null;
  }
};
const storeSession = (session: { access_token: string; refresh_token: string; expires_in?: number }) => {
  const stored = { access_token: session.access_token, refresh_token: session.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (session.expires_in || 3600) };
  localStorage.setItem(AUTH_KEY, JSON.stringify(stored));
  return stored;
};
export const forgetSession = () => {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {
    // Storage is blocked, so there was no session to forget.
  }
};
export const hasSession = () => readSession() !== null;

const call = (path: string, token: string | null, method = 'GET', body?: unknown, headers: Record<string, string> = {}) =>
  fetch(url + path, {
    method,
    headers: { apikey: key, ...(token && { Authorization: `Bearer ${token}` }), ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

// A refresh token works once, so requests made together must share one refresh.
let refreshing: Promise<Session> | null = null;
const refresh = async (session: Session) => {
  const response = await call('/auth/v1/token?grant_type=refresh_token', null, 'POST', { refresh_token: session.refresh_token });
  if (response.ok) return storeSession(await response.json());
  if (response.status >= 500 || response.status === 429) throw new Error('The sign-in service is busy. Try again shortly.');
  forgetSession();
  throw new SignedOutError('You have been signed out. Sign in again to keep saving online.');
};
const token = async () => {
  const session = readSession();
  if (!session) throw new SignedOutError('You are signed out.');
  if (session.expires_at > Date.now() / 1000 + 60) return session.access_token;
  refreshing ??= refresh(session).finally(() => { refreshing = null; });
  return (await refreshing).access_token;
};
const authed = async (path: string, method?: string, body?: unknown, headers?: Record<string, string>) => {
  const response = await call(path, await token(), method, body, headers);
  if (response.status === 401) throw new SignedOutError('You have been signed out. Sign in again to keep saving online.');
  if (!response.ok) throw new Error('Your progress could not be reached. Try again.');
  return response;
};

/** Emails a one-time code. The same message appears whether or not the address already has an account. */
export const sendCode = async (email: string, captchaToken?: string | null) => {
  const response = await call('/auth/v1/otp', null, 'POST', { email, create_user: true, ...(captchaToken && { gotrue_meta_security: { captcha_token: captchaToken } }) });
  if (response.status === 429) throw new Error('Too many codes requested. Wait a minute, then try again.');
  if (!response.ok) throw new Error('The code could not be sent. Check the address and try again.');
};
export const verifyCode = async (email: string, code: string) => {
  const response = await call('/auth/v1/verify', null, 'POST', { type: 'email', email, token: code });
  if (response.status === 429) throw new Error('Too many tries. Wait a minute, then ask for a new code.');
  if (!response.ok) throw new Error('That code is wrong or has expired.');
  storeSession(await response.json());
};

export const loadLearner = async (): Promise<{ learner: Learner; progress: Progress; hasState: boolean }> => {
  const user = await (await authed('/auth/v1/user')).json();
  const mine = `user_id=eq.${encodeURIComponent(user.id)}`;
  const [rows, states] = await Promise.all([
    authed(`/rest/v1/aegis_training_progress?select=lesson_id,answer_index&course_version=eq.${COURSE_VERSION}&${mine}`).then((r) => r.json()),
    authed(`/rest/v1/aegis_learner_state?select=inbox,ctf_solved&${mine}`).then((r) => r.json()),
  ]);
  const state = states[0];
  // Flags, lessons and simulations share one list of finished ids, so they need no new columns.
  const solved: unknown[] = Array.isArray(state?.ctf_solved) ? state.ctf_solved : [];
  return {
    learner: { id: user.id, email: user.email || null },
    progress: {
      answers: sanitizeAnswers(Object.fromEntries(rows.map((row: { lesson_id: number; answer_index: number }) => [row.lesson_id, row.answer_index]))) as Answers,
      inbox: readInboxState(state?.inbox),
      ctf: solved.filter((id): id is string => typeof id === 'string' && !isLesson(id) && !isStory(id)),
      lessons: solved.filter(isLesson),
      stories: solved.filter(isStory),
    },
    hasState: Boolean(state),
  };
};

const merge = { Prefer: 'resolution=merge-duplicates,return=minimal' };
export const saveAnswers = (id: string, answers: Answers) => {
  const rows = Object.entries(answers).map(([lesson, answer]) => ({ user_id: id, course_version: COURSE_VERSION, lesson_id: Number(lesson), answer_index: answer }));
  return rows.length ? authed('/rest/v1/aegis_training_progress?on_conflict=user_id,course_version,lesson_id', 'POST', rows, merge) : Promise.resolve();
};
export const saveState = (id: string, { inbox, ctf, lessons, stories }: Omit<Progress, 'answers'>) =>
  authed('/rest/v1/aegis_learner_state?on_conflict=user_id', 'POST', { user_id: id, inbox, ctf_solved: [...ctf, ...lessons, ...stories], updated_at: new Date().toISOString() }, merge);

export const clearProgress = async (id: string) => {
  const mine = `user_id=eq.${encodeURIComponent(id)}`;
  await Promise.all([authed(`/rest/v1/aegis_training_progress?${mine}`, 'DELETE'), authed(`/rest/v1/aegis_learner_state?${mine}`, 'DELETE')]);
};
export const deleteAccount = async () => {
  await authed('/rest/v1/rpc/aegis_delete_account', 'POST', {});
  forgetSession();
};
export const signOut = async () => {
  await authed('/auth/v1/logout?scope=local', 'POST').catch(() => {});
  forgetSession();
};
