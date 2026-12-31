import { coreAreas } from './areas-core';
import { practiceAreas } from './areas-practice';
import { attackLessons } from './attacks';
import { cryptographyUnits } from './cryptography';
import { LEVELS, type Area, type AreaSource } from './types';

const withIds = ({ lessons, ...area }: AreaSource): Area => ({
  ...area,
  lessons: lessons.map((lesson, i) => ({ ...lesson, id: `${area.slug}-${i + 1}`, level: LEVELS[i] })),
});

const cryptography: Area = {
  slug: 'cryptography', name: 'Applied cryptography', about: 'From encoding to managing keys.',
  note: 'For real projects, use well-maintained cryptography libraries and get a qualified review. Never design your own algorithm.',
  lessons: cryptographyUnits.map(({ lesson, exercise, answer, ...unit }) => ({ ...unit, text: [lesson], question: exercise, answers: [answer] })),
};

const attacks: Area = {
  slug: 'phishing', name: 'Kinds of phishing', about: 'Twenty ways the same trick is played, and the check that beats each one.',
  lessons: attackLessons.map((lesson, i) => ({ ...lesson, id: `phishing-${i + 1}` })),
};

const [fundamentals, networking, endpoints, ...rest] = coreAreas.map(withIds);
export const areas: Area[] = [attacks, fundamentals, networking, endpoints, cryptography, ...rest, ...practiceAreas.map(withIds)];
export const allLessons = areas.flatMap((area) => area.lessons);

const known = new Set(allLessons.map((lesson) => lesson.id));
export const isLesson = (id: unknown): id is string => typeof id === 'string' && known.has(id);
