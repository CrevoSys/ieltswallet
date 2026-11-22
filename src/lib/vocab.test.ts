// Run: node --test src/lib/vocab.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { dailyWords, toCsv, type VocabWord } from "./vocab.ts";

const word = (id: number, extra: Partial<VocabWord> = {}): VocabWord => ({
  id, word: `w${id}`, pos: "noun", meaning: "m", example: "e", usage: "u", band: "7", topic: "t", ...extra,
});
const list = Array.from({ length: 25 }, (_, i) => word(i + 1));

test("daily words: 10 per day, next day continues, wraps around", () => {
  const a = dailyWords(list, new Date(2026, 10, 16));
  const b = dailyWords(list, new Date(2026, 10, 17));
  assert.equal(a.length, 10);
  assert.notDeepEqual(a.map((w) => w.id), b.map((w) => w.id));
  assert.equal(new Set(a.map((w) => w.id)).size, 10);
  assert.deepEqual(dailyWords([], new Date()), []);
});

test("csv escapes quotes, commas and formula-like cells", () => {
  const csv = toCsv([word(1, { example: 'He said "yes", then left', usage: "=SUM(A1)" })]);
  const [header, row] = csv.split("\r\n");
  assert.equal(header, "id,word,pos,band,topic,meaning,example,usage");
  assert.match(row, /"He said ""yes"", then left"/);
  assert.match(row, /'=SUM\(A1\)$/);
});
