import { lessons } from './lessons';

const localKey = 'enphisim.training.v1.local';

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
