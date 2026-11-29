import { readFile } from "node:fs/promises";
import path from "node:path";
import { TestSchema, type ListeningTest } from "@/types/listening";

export type LoadResult = { ok: true; test: ListeningTest } | { ok: false; file: string; errors: string[] };

/** Read + validate data/listening/cambridge-{book}/test-{test}.json. Errors name the broken field. */
export async function loadTest(book: number, test: number): Promise<LoadResult> {
  const file = `data/listening/cambridge-${book}/test-${test}.json`;
  let json: unknown;
  try {
    json = JSON.parse(await readFile(path.join(process.cwd(), file), "utf8"));
  } catch (e) {
    return { ok: false, file, errors: [e instanceof Error ? e.message : String(e)] };
  }
  const r = TestSchema.safeParse(json);
  if (r.success) return { ok: true, test: r.data };
  return { ok: false, file, errors: r.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`) };
}
