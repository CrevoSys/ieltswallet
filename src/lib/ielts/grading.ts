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
