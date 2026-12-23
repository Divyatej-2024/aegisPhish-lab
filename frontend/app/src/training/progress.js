import { lessons, modules } from './lessons';

/** 'new', 'safe' or 'review' for one case. */
export const caseStatus = (answers, lesson) =>
  !Object.hasOwn(answers, lesson.id) ? 'new' : answers[lesson.id] === lesson.correct ? 'safe' : 'review';

export const statusLabel = { new: 'Not started', safe: 'Safe choice', review: 'Needs another look' };

export const byModule = () => modules.map((name, i) => ({ name, cases: lessons.filter((l) => l.module === i + 1) }));

export const toReview = (answers) => lessons.filter((l) => caseStatus(answers, l) === 'review');
