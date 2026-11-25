// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { grade, normalize } from "./grading.ts";
import { bandFromScore } from "./bands.ts";
import type { Part } from "./schema.ts";

const parts = [
  {
    partNumber: 1,
    audio: {},
    groups: [
      { type: "form_completion", instruction: "x", content: "Name: {{1}}\nTime: {{2}}" },
      { type: "short_answer", instruction: "x", questions: [{ number: 3, text: "q" }] },
      {
        type: "mcq_multi",
        instruction: "x",
        numbers: [4, 5],
        text: "Which TWO?",
        options: ["A", "B", "C", "D", "E"].map((key) => ({ key, text: key })),
      },
    ],
  },
] as Part[];

const key = { "1": ["Jamieson"], "2": ["7.30", "seven thirty"], "3": ["car park"], "4": ["B", "D"], "5": ["B", "D"] };

const byNum = (r: ReturnType<typeof grade>, n: number) => r.perQuestion.find((q) => q.number === n)!;

test("normalize: case, whitespace, trailing punctuation, time separators", () => {
  assert.equal(normalize("  Car   PARK. "), "car park");
  assert.equal(normalize("7.30"), normalize("7:30"));
  assert.equal(normalize("hello!?"), "hello");
});

test("accepts any alternative, ignoring case and spacing", () => {
  const r = grade(parts, key, { "1": " jamieson ", "2": "Seven  Thirty", "3": "CAR PARK." });
  assert.equal(byNum(r, 1).correct, true);
  assert.equal(byNum(r, 2).correct, true);
  assert.equal(byNum(r, 3).correct, true);
  assert.equal(grade(parts, key, { "2": "7:30" }).score, 1);
});

test("blank and wrong answers score zero", () => {
  const r = grade(parts, key, { "1": "   ", "3": "bus stop" });
  assert.equal(r.score, 0);
  assert.equal(r.perQuestion.length, 5);
  assert.equal(byNum(r, 2).given, "");
});

test("mcq_multi: order does not matter, partial credit, duplicates count once", () => {
  assert.equal(grade(parts, key, { "4": ["D", "B"], "5": ["D", "B"] }).score, 2);
  assert.equal(grade(parts, key, { "4": ["B", "C"], "5": ["B", "C"] }).score, 1);
  assert.equal(grade(parts, key, { "4": ["B", "B"], "5": ["B", "B"] }).score, 1);
  assert.equal(grade(parts, key, { "4": ["A", "C"] }).score, 0);
  // Picking more letters than allowed doesn't game extra marks.
  assert.equal(grade(parts, key, { "4": ["A", "C", "B", "D"] }).score, 0);
});

test("band boundaries", () => {
  const cases: [number, number][] = [
    [40, 9], [39, 9], [38, 8.5], [37, 8.5], [36, 8], [35, 8], [34, 7.5], [32, 7.5], [31, 7], [30, 7],
    [29, 6.5], [26, 6.5], [25, 6], [23, 6], [22, 5.5], [18, 5.5], [17, 5], [16, 5], [15, 4.5], [13, 4.5],
    [12, 4], [10, 4], [9, 3.5], [8, 3.5], [7, 3], [6, 3], [5, 2.5], [4, 2.5], [3, 2], [1, 1], [0, 0],
  ];
  for (const [score, band] of cases) assert.equal(bandFromScore(score), band, `score ${score}`);
});
