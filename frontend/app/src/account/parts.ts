import { challenges } from '@/app/ctf/challenges';
import { allLessons } from '@/curriculum/catalog';
import { MAX_LEVEL } from '@/inbox/generator';
import { stories } from '@/simulations/stories';
import { lessons as cases } from '@/training/lessons';
import { summarize } from '@/training/store';
import type { Progress } from './cloud';

/** The parts of the lab, and how far a learner has got in each. */
export const parts = ({ answers, inbox, ctf, lessons, stories: stopped }: Progress) => [
  { href: '/inbox', label: 'Inbox', name: 'Inbox level', value: inbox.rounds ? inbox.level : 0, max: MAX_LEVEL },
  { href: '/simulations', label: 'Simulations', name: 'Attacks stopped', value: stopped.length, max: stories.length },
  { href: '/training', label: 'Cases', name: 'Cases handled safely', value: summarize(answers).correct, max: cases.length },
  { href: '/curriculum', label: 'Curriculum', name: 'Lessons finished', value: lessons.length, max: allLessons.length },
  { href: '/ctf', label: 'CTF', name: 'Flags captured', value: ctf.length, max: challenges.length },
] as const;
