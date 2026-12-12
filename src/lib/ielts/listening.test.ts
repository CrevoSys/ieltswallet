// Run: node --test src/lib/listening.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { READING_BANDS, bandFromScore, grade, isCorrect, progressFrom } from "./listening.ts";

test("isCorrect: case, spaces, trailing full stop, alternatives", () => {
  assert.equal(isCorrect("  Smith. ", ["smith"]), true);
  assert.equal(isCorrect("fifteen", ["15", "15th", "fifteen"]), true);
  assert.equal(isCorrect("train  station", ["Train station"]), true);
  assert.equal(isCorrect("", ["x"]), false);
  assert.equal(isCorrect(".", ["x"]), false);
  assert.equal(isCorrect("smyth", ["smith"]), false);
});

test("checkbox scores one mark per correct letter, any order, capped at max", () => {
  const t = {
    book: 21, test: 1,
    parts: [{ part: 1, groups: [
      { type: "checkbox", instruction: "x", ids: [21, 22], max: 2, options: ["A a", "B b", "C c"], answer: ["B", "C"] },
      { type: "note-completion", instruction: "x", content: "{{1}}", answers: { "1": ["dog"] } },
    ] }],
  } as never;
  assert.equal(grade(t, { "21": ["C", "B"], "1": "Dog." }).score, 3);
  assert.equal(grade(t, { "21": ["A", "C"] }).score, 1);
  assert.equal(grade(t, { "21": ["C", "C"] }).score, 1);
});

test("checkbox with one question number needs every letter for its mark", () => {
  const t = {
    book: 3, test: 4,
    parts: [{ part: 2, groups: [
      { type: "checkbox", instruction: "x", ids: [16], max: 2, options: ["A a", "B b", "C c"], answer: ["B", "C"] },
    ] }],
  } as never;
  assert.equal(grade(t, { "16": ["C", "B"] }).score, 1);
  assert.equal(grade(t, { "16": ["B", "A"] }).score, 0);
});

test("band edges", () => {
  assert.equal(bandFromScore(0), 0);
  assert.equal(bandFromScore(30), 7);
  assert.equal(bandFromScore(40), 9);
  assert.equal(bandFromScore(33, READING_BANDS), 7.5);
  assert.equal(bandFromScore(27, READING_BANDS), 6.5);
});

test("tfng grades the full word, case-insensitive", () => {
  const t = { parts: [{ groups: [{ type: "tfng", instruction: "x", questions: [{ id: 8, text: "s", answer: ["NOT GIVEN"] }] }] }] } as never;
  assert.equal(grade(t, { "8": "not given" }).score, 1);
  assert.equal(grade(t, { "8": "FALSE" }).score, 0);
});

test("progressFrom keeps the newest result per test and skips foreign ids", () => {
  const p = progressFrom([
    { bookId: "cambridge-21", testId: "test-1", score: 35, bandScore: 8 },
    { bookId: "cambridge-21", testId: "test-1", score: 20, bandScore: 5.5 },
    { bookId: "cambridge-21", testId: "test-2", score: 30, bandScore: 7 },
    { bookId: "book-18", testId: "1", score: 10, bandScore: 4 },
  ]);
  assert.deepEqual(p, { 21: { 1: { score: 35, band: 8 }, 2: { score: 30, band: 7 } } });
});
