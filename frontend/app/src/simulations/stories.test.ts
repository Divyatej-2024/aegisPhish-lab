import { expect, it } from 'vitest';
import { stories } from './stories';

it('gives every step one safe, one slow and one harmful choice', () => {
  for (const story of stories) {
    expect(story.steps, story.id).toHaveLength(3);
    for (const step of story.steps) expect(step.choices.map((c) => c.outcome).sort(), `${story.id}: ${step.title}`).toEqual(['harm', 'safe', 'slow']);
  }
  expect(new Set(stories.map((s) => s.id)).size).toBe(stories.length);
});

it('does not put the safe choice in a predictable place', () => {
  const places = stories.flatMap((s) => s.steps.map((step) => step.choices.findIndex((c) => c.outcome === 'safe')));
  for (const place of [0, 1, 2]) expect(places.filter((p) => p === place).length).toBeGreaterThanOrEqual(6);
});

it('uses only addresses that can never be real', () => {
  const text = JSON.stringify(stories);
  for (const [, host] of text.matchAll(/(?:@|https?:\/\/)([a-z0-9.-]+)/g)) expect(host).toMatch(/\.example$/);
});
