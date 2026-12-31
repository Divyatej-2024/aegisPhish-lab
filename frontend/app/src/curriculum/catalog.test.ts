import { describe, expect, it } from 'vitest';
import { matchesAnswer } from '@/lib/short-answer';
import { stories } from '@/simulations/stories';
import { challenges } from '@/app/ctf/challenges';
import { allLessons, areas, isLesson } from './catalog';
import { LEVELS } from './types';

describe('curriculum', () => {
  it('has a real lesson at every level of every area', () => {
    expect(areas).toHaveLength(16);
    for (const area of areas) {
      expect(new Set(area.lessons.map((l) => l.level)), area.name).toEqual(new Set(LEVELS));
      for (const l of area.lessons) expect(l.text.join(' ').split(' ').length, l.id).toBeGreaterThan(35);
    }
  });

  it('never repeats a lesson, and keeps lesson and flag ids apart', () => {
    for (const field of ['id', 'title', 'explanation'] as const) {
      expect(new Set(allLessons.map((l) => l[field])).size, field).toBe(allLessons.length);
    }
    expect(challenges.some((c) => isLesson(c.id))).toBe(false);
    // The database keeps at most 200 solved ids for each learner.
    expect(allLessons.length + challenges.length + stories.length).toBeLessThanOrEqual(200);
  });

  it('accepts its own answers, and hints do not give them away', () => {
    for (const l of allLessons) {
      for (const answer of l.answers) expect(matchesAnswer(answer, l.answers), `${l.id}: ${answer}`).toBe(true);
      const words = (l.hint ?? '').toLowerCase().split(/[^a-z0-9-]+/);
      expect(words, l.id).not.toContain(l.answers[0].toLowerCase());
    }
  });

  it('has complete evidence tables', () => {
    for (const { id, evidence } of allLessons) {
      if (!evidence) continue;
      const widths = new Set(evidence.rows.map((row) => row.split(' | ').length));
      expect(widths.size, id).toBe(1);
      expect(evidence.rows.length, id).toBeGreaterThan(2);
    }
  });
});
