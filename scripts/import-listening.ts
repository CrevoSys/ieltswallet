/**
 * Validate and upsert listening tests + answer keys into MongoDB.
 *
 *   npm run listening:import                       # every content/listening/*.json
 *   npm run listening:import -- content/listening/cam18-test1.json
 *
 * Each test file `X.json` needs a sibling `X.answers.json`. Everything is validated first;
 * nothing is written unless every file passes.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import type { z } from "zod";
import dbConnect from "@/lib/dbConnect";
import { AnswerKeySchema, TestSchema, groupNumbers, type AnswerKey, type ListeningTestData } from "@/lib/listening/schema";
import ListeningTest from "@/models/ListeningTest";
import ListeningAnswerKey from "@/models/ListeningAnswerKey";
import Book from "@/models/Book";

const DIR = "content/listening";
const ALL = Array.from({ length: 40 }, (_, i) => i + 1);

function fail(file: string, msg: string): never {
  throw new Error(`✗ ${file}: ${msg}`);
}

function zodFail(file: string, err: z.ZodError): never {
  const lines = err.issues.map((i) => `    at ${i.path.join(".") || "(root)"}: ${i.message}`);
  fail(file, `invalid\n${lines.join("\n")}`);
}

async function readJson(file: string): Promise<unknown> {
  let raw: string;
  try {
    raw = await readFile(file, "utf8");
  } catch {
    fail(file, "file not found");
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    fail(file, `not valid JSON (${(e as Error).message})`);
  }
}

function checkNumbers(file: string, seen: number[]) {
  const counts = new Map<number, number>();
  for (const n of seen) counts.set(n, (counts.get(n) ?? 0) + 1);
  const missing = ALL.filter((n) => !counts.has(n));
  const dupes = [...counts].filter(([, c]) => c > 1).map(([n]) => n);
  if (missing.length) fail(file, `questions missing: ${missing.join(", ")}`);
  if (dupes.length) fail(file, `questions appear more than once: ${dupes.join(", ")}`);
}

async function load(file: string): Promise<{ test: ListeningTestData; answers: AnswerKey }> {
  const t = TestSchema.safeParse(await readJson(file));
  if (!t.success) zodFail(file, t.error);
  const test = t.data;

  if (test.testId !== `cam${test.book}-test${test.testNumber}`) {
    fail(file, `testId "${test.testId}" does not match book ${test.book} / test ${test.testNumber}`);
  }
  test.parts.forEach((p, i) => {
    if (p.partNumber !== i + 1) fail(file, `parts.${i}.partNumber should be ${i + 1}`);
  });
  checkNumbers(file, test.parts.flatMap((p) => p.groups.flatMap(groupNumbers)));

  const answersFile = file.replace(/\.json$/, ".answers.json");
  const a = AnswerKeySchema.safeParse(await readJson(answersFile));
  if (!a.success) zodFail(answersFile, a.error);
  checkNumbers(answersFile, Object.keys(a.data).map(Number));

  return { test, answers: a.data };
}

async function main() {
  const args = process.argv.slice(2);
  const files = args.length
    ? args
    : (await readdir(DIR)).filter((f) => f.endsWith(".json") && !f.endsWith(".answers.json")).map((f) => path.join(DIR, f));
  if (!files.length) throw new Error(`No test files found in ${DIR}`);

  const loaded = [];
  for (const f of files) loaded.push(await load(f));
  console.log(`✓ ${loaded.length} file(s) valid`);

  await dbConnect();
  for (const { test, answers } of loaded) {
    const { published, ...rest } = test;
    await Book.updateOne(
      { number: test.book },
      { $setOnInsert: { number: test.book, title: `Cambridge IELTS ${test.book}` } },
      { upsert: true }
    );
    await ListeningTest.updateOne(
      { testId: test.testId },
      { $set: { ...rest, published: published ?? false } },
      { upsert: true, runValidators: true }
    );
    await ListeningAnswerKey.updateOne({ testId: test.testId }, { $set: { answers } }, { upsert: true });
    console.log(`✓ imported ${test.testId}${published ? "" : " (unpublished)"}`);
  }
}

main()
  .then(() => mongoose.disconnect())
  .catch(async (e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    await mongoose.disconnect();
    process.exit(1);
  });
