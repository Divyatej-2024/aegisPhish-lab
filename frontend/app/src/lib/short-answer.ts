const normalise = (value: string) => value.trim().toLowerCase().replace(/[-–]/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/^(?:an?|the) /, '').replace(/\s+/g, ' ').trim();

/** Compares short answers, ignoring case, punctuation, hyphens and a leading "a" or "the". */
export const matchesAnswer = (given: string, accepted: readonly string[]) => {
  const answer = normalise(given);
  return answer !== '' && accepted.some((item) => normalise(item) === answer);
};
