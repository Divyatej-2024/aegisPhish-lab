/** Builds the handoff a learner would send to the security team after a case. */
export function buildCaseReport({ lesson, scenario, choice, note = '', date = new Date() }) {
  const safe = choice === lesson.correct;
  const [inspect, verify] = lesson.walkthrough.steps;
  const rows = (items) => items.map(([name, value]) => `- ${name}: ${value}`);
  const cleanNote = note.trim().replace(/\s*\n\s*/g, ' ');
  return [
    `# Case report: ${lesson.title}`,
    '',
    'Training case. Everything in it is made up.',
    '',
    `- Case: ${lesson.id}`,
    `- Date: ${date.toISOString().slice(0, 10)}`,
    `- Role: ${lesson.walkthrough.role}`,
    '',
    '## What was reported',
    '',
    scenario.brief,
    '',
    ...rows(scenario.fields),
    '',
    `## What the trusted record shows: ${scenario.source}`,
    '',
    ...rows(scenario.reference),
    '',
    '## Findings',
    '',
    `- ${inspect.evidence}`,
    `- ${verify.evidence}`,
    '',
    '## Decision',
    '',
    lesson.options[choice],
    '',
    `Result: ${safe ? scenario.safe : scenario.unsafe}`,
    ...(safe ? [] : ['', `Recommended instead: ${lesson.options[lesson.correct]}`]),
    ...(cleanNote ? ['', '## Reasoning', '', cleanNote] : []),
    '',
    '## Handoff',
    '',
    lesson.walkthrough.handoff,
    '',
  ].join('\n');
}
