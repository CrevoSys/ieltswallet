import { readFile } from "node:fs/promises";
import path from "node:path";
import type { z } from "zod";
import { TestSchema, type ListeningTest } from "@/types/listening";
import { ReadingTestSchema, type ReadingTest } from "@/types/reading";

export type LoadResult<T = ListeningTest> = { ok: true; test: T } | { ok: false; file: string; errors: string[] };

/** Read + validate a test JSON file. Errors name the broken field. */
async function load<T>(file: string, schema: z.ZodType<T>): Promise<LoadResult<T>> {
  let json: unknown;
  try {
    json = JSON.parse(await readFile(path.join(process.cwd(), file), "utf8"));
  } catch (e) {
    return { ok: false, file, errors: [e instanceof Error ? e.message : String(e)] };
  }
  const r = schema.safeParse(json);
  if (r.success) return { ok: true, test: r.data };
  return { ok: false, file, errors: r.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`) };
}

/** data/listening/cambridge-{book}/test-{test}.json */
export const loadTest = (book: number, test: number) => load(`data/listening/cambridge-${book}/test-${test}.json`, TestSchema);

/** data/reading/cambridge-{book}/test-{test}.json */
export const loadReadingTest = (book: number, test: number): Promise<LoadResult<ReadingTest>> =>
  load(`data/reading/cambridge-${book}/test-${test}.json`, ReadingTestSchema);
