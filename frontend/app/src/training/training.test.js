import { beforeEach, describe, expect, it } from 'vitest';
import { lessons, modules } from './lessons';
import { scenarios, scenarioThemes } from './scenarios';
import { byModule, caseStatus, toReview } from './progress';
import { buildCaseReport } from './case-report';
import { localAnswers, saveLocal, sanitizeAnswers, summarize, nextLesson } from './store';

describe('Aegis defensive learning catalogue', () => {
  it('contains 126 stable, complete lessons across 21 modules', () => {
    expect(lessons).toHaveLength(126);
    expect(modules).toHaveLength(21);
    expect(new Set(lessons.map(item => item.id)).size).toBe(126);
    lessons.forEach((lesson, index) => {
      expect(lesson.id).toBe(index + 1);
      expect(lesson.options).toHaveLength(3);
      expect(lesson.correct).toBe((lesson.id - 1) % 3);
      expect(lesson.question).toBeTruthy();
      expect(lesson.explanation).toBeTruthy();
      expect(lesson.walkthrough.id).toBe(lesson.id);
      expect(lesson.walkthrough.steps).toHaveLength(2);
      expect(lesson.walkthrough.handoff).toBeTruthy();
      expect(JSON.stringify(lesson)).not.toMatch(/https?:\/\/|<script|<form/i);
    });
  });

  it('contains one synthetic, non-interactive evidence scenario for each lesson', () => {
    expect(scenarios).toHaveLength(126);
    expect(new Set(scenarios.map(item => item.artifact)).size).toBe(126);
    scenarios.forEach((scenario, index) => {
      expect(scenario.id).toBe(lessons[index].id);
      expect(scenarioThemes[scenario.type]).toBeTruthy();
      expect(scenario.fields).toHaveLength(4);
      expect(scenario.reference).toHaveLength(3);
      expect(scenario.safe).not.toBe(scenario.unsafe);
      expect(JSON.stringify(scenario)).not.toMatch(/https?:\/\/|<script|<form|mailto:|javascript:/i);
    });
  });
});

describe('learner progress validation', () => {
  beforeEach(() => localStorage.clear());

  it('accepts only valid lesson IDs and answer indexes', () => {
    expect(sanitizeAnswers({ 1: 0, 2: 2, 3: 3, 4: '0', 40: 1, 126: 2, 127: 0, other: 1 }))
      .toEqual({ 1: 0, 2: 2, 40: 1, 126: 2 });
  });

  it('saves locally, calculates honest results and resumes at the next unanswered case', () => {
    expect(summarize({})).toEqual({ done: 0, correct: 0, accuracy: 0 });
    saveLocal({ 1: 0, 2: 0 });
    const saved = localAnswers();
    expect(summarize(saved)).toEqual({ done: 2, correct: 1, accuracy: 50 });
    expect(nextLesson(saved)).toBe(3);
    saveLocal({ ...saved, 2: 1 });
    expect(summarize(localAnswers())).toEqual({ done: 2, correct: 2, accuracy: 100 });
    saveLocal(Object.fromEntries(lessons.map(item => [item.id, item.correct])));
    expect(nextLesson(localAnswers())).toBeNull();
    saveLocal({});
    expect(nextLesson(localAnswers())).toBe(1);
  });

  it('treats corrupt local storage as empty progress', () => {
    localStorage.setItem('enphisim.training.v1.local', '{invalid');
    expect(localAnswers()).toEqual({});
  });
});

describe('progress by topic', () => {
  it('puts every case in exactly one topic and none is empty', () => {
    const topics = byModule();
    expect(topics.flatMap((topic) => topic.cases)).toHaveLength(126);
    expect(topics.every((topic) => topic.cases.length > 0)).toBe(true);
  });

  it('separates safe, risky and unanswered cases', () => {
    const answers = { 1: lessons[0].correct, 2: (lessons[1].correct + 1) % 3 };
    expect(lessons.slice(0, 3).map((lesson) => caseStatus(answers, lesson))).toEqual(['safe', 'review', 'new']);
    expect(toReview(answers).map((lesson) => lesson.id)).toEqual([2]);
  });
});

describe('case report', () => {
  const build = (choice, note) => buildCaseReport({ lesson: lessons[1], scenario: scenarios[1], choice, note, date: new Date('2026-12-23') });

  it('records the evidence and a safe decision', () => {
    const report = build(lessons[1].correct, '');
    expect(report).toContain('- Date: 2026-12-23');
    expect(report).toContain('Everything in it is made up.');
    expect(report).toContain(scenarios[1].safe);
    expect(report).not.toContain('Recommended instead');
    expect(report).not.toContain('## Reasoning');
  });

  it('adds the safer option after a risky choice, and keeps a note on one line', () => {
    const report = build((lessons[1].correct + 1) % 3, 'No order\n# Not a heading');
    expect(report).toContain('Recommended instead: ' + lessons[1].options[lessons[1].correct]);
    expect(report).toContain('No order # Not a heading');
    expect(report).not.toMatch(/^# Not a heading/m);
  });
});
