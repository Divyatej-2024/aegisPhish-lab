export const LEVELS = ['Foundation', 'Beginner', 'Intermediate', 'Advanced', 'Expert'] as const;
export type SkillLevel = (typeof LEVELS)[number];

/** Rows are "cell | cell". The first row holds the column headings. */
export type Evidence = { caption: string; rows: string[] };
export type LessonSource = { title: string; objectives?: readonly string[]; text: string[]; evidence?: Evidence; question: string; answers: string[]; hint?: string; explanation: string };
/** Five lessons, one for each level in order. */
export type AreaSource = { slug: string; name: string; about: string; note?: string; lessons: LessonSource[] };

export type Lesson = LessonSource & { id: string; level: SkillLevel };
export type Area = Omit<AreaSource, 'lessons'> & { lessons: Lesson[] };
