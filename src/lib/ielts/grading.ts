// IELTS Band Conversion Matrix (Listening & Reading General Standards)
export function calculateIELTSBand(rawScore: number, totalQuestions: number): number {
  if (totalQuestions === 0) return 0;
  const percentage = (rawScore / totalQuestions) * 100;

  if (percentage >= 97.5) return 9.0;
  if (percentage >= 92.5) return 8.5;
  if (percentage >= 87.5) return 8.0;
  if (percentage >= 80.0) return 7.5;
  if (percentage >= 75.0) return 7.0;
  if (percentage >= 65.0) return 6.5;
  if (percentage >= 57.5) return 6.0;
  if (percentage >= 45.0) return 5.5;
  if (percentage >= 37.5) return 5.0;
  if (percentage >= 30.0) return 4.5;
  if (percentage >= 20.0) return 4.0;
  return 3.5;
}

const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** "a|b" in an answer key means either answer is accepted. */
export function isCorrect(given: unknown, key: string): boolean {
  if (typeof given !== "string" || !given.trim()) return false;
  return key.split("|").some((k) => normalize(k) === normalize(given));
}

/** Keep only the newest attempt of each module/book/test. Input must be sorted newest first; results without ids are all kept. */
export function latestPerTest<T extends { moduleId: string; bookId?: string; testId?: string }>(results: T[]): T[] {
  const seen = new Set<string>();
  return results.filter((r) => {
    if (!r.bookId || !r.testId) return true;
    const key = `${r.moduleId}|${r.bookId}|${r.testId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
