import { COURSE_VERSION, lessons } from './lessons';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const localKey = 'enphisim.training.v1.local';
const authKey = 'enphisim.training.v1.auth';

function validUrl(value) {
  try { const parsed = new URL(value); return parsed.protocol === 'https:' && !parsed.username && !parsed.password; }
  catch { return false; }
}
export const captchaSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
export const configured = Boolean(validUrl(url) && key?.startsWith('sb_publishable_'));

export function sanitizeAnswers(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(lessons.filter(lesson =>
    Number.isInteger(value[lesson.id]) && value[lesson.id] >= 0 && value[lesson.id] <= 2
  ).map(lesson => [lesson.id, value[lesson.id]]));
}
export function localAnswers() {
  try { return sanitizeAnswers(JSON.parse(localStorage.getItem(localKey) || '{}')); }
  catch { return {}; }
}
export function saveLocal(answers) {
  localStorage.setItem(localKey, JSON.stringify(sanitizeAnswers(answers)));
}
export function summarize(answers) {
  const done = lessons.filter(lesson => Object.hasOwn(answers, lesson.id));
  const correct = done.filter(lesson => answers[lesson.id] === lesson.correct).length;
  return { done: done.length, correct, accuracy: done.length ? Math.round(correct / done.length * 100) : 0 };
}
export function nextLesson(answers) {
  return lessons.find(lesson => !Object.hasOwn(answers, lesson.id))?.id ?? null;
}
function api(path, token, options = {}) {
  return fetch(url + path, {
    ...options,
    headers: {
      apikey: key,
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });
}
function readStoredSession() {
  try { return JSON.parse(localStorage.getItem(authKey) || 'null'); }
  catch { return null; }
}
function storeSession(session) {
  localStorage.setItem(authKey, JSON.stringify({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + (session.expires_in || 3600),
  }));
}
async function activeSession() {
  let session = readStoredSession();
  if (!session?.access_token || !session?.refresh_token) return null;
  if (session.expires_at < Math.floor(Date.now() / 1000) + 60) {
    const refreshed = await api('/auth/v1/token?grant_type=refresh_token', null, {
      method: 'POST', body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    if (!refreshed.ok) { localStorage.removeItem(authKey); return null; }
    session = await refreshed.json();
    storeSession(session);
  }
  return session;
}
async function verifyUser(session) {
  const response = await api('/auth/v1/user', session.access_token);
  if (!response.ok) throw new Error('Supabase user verification failed.');
  const user = await response.json();
  if (!user?.id) throw new Error('Cloud session has no learner identity.');
  return user;
}
function checkResponse(response, label) {
  if (!response.ok) throw new Error(label + ' failed (' + response.status + ').');
  return response;
}
export async function openCloud(captchaToken) {
  if (!configured) throw new Error('Cloud storage is not configured.');
  let session = await activeSession();
  if (!session) {
    if (captchaSiteKey && !captchaToken) throw new Error('Complete the security check before connecting.');
    const response = await api('/auth/v1/signup', null, {
      method: 'POST',
      body: JSON.stringify(captchaToken ? { gotrue_meta_security: { captcha_token: captchaToken } } : {}),
    });
    checkResponse(response, 'Anonymous sign-in');
    session = await response.json();
    if (!session.access_token || !session.refresh_token) throw new Error('Supabase did not return a learner session.');
    storeSession(session);
  }
  const user = await verifyUser(session);
  const params = new URLSearchParams({
    select: 'lesson_id,answer_index',
    user_id: 'eq.' + user.id,
    course_version: 'eq.' + COURSE_VERSION,
  });
  const result = await api('/rest/v1/enphisim_training_progress?' + params.toString(), session.access_token);
  checkResponse(result, 'Progress retrieval');
  const rows = await result.json();
  return { userId: user.id, answers: sanitizeAnswers(Object.fromEntries(rows.map(row => [row.lesson_id, row.answer_index]))) };
}
export async function saveCloud(userId, lessonId, answerIndex) {
  const session = await activeSession();
  if (!session) throw new Error('Cloud session expired. Reconnect to continue.');
  const user = await verifyUser(session);
  if (user.id !== userId) throw new Error('Cloud learner identity changed.');
  const response = await api('/rest/v1/enphisim_training_progress?on_conflict=user_id,course_version,lesson_id', session.access_token, {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify({ user_id: userId, course_version: COURSE_VERSION, lesson_id: lessonId, answer_index: answerIndex }),
  });
  checkResponse(response, 'Progress save');
  return response.json();
}
export async function clearCloud(userId) {
  const session = await activeSession();
  if (!session) throw new Error('Cloud session expired. Reconnect to continue.');
  const user = await verifyUser(session);
  if (user.id !== userId) throw new Error('Cloud learner identity changed.');
  const params = new URLSearchParams({ user_id: 'eq.' + userId, course_version: 'eq.' + COURSE_VERSION });
  const response = await api('/rest/v1/enphisim_training_progress?' + params.toString(), session.access_token, { method: 'DELETE' });
  checkResponse(response, 'Progress deletion');
}
export function forgetCloudSession() { localStorage.removeItem(authKey); }
