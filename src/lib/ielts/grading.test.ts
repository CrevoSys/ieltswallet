// Run: node --test src/lib/grading.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateIELTSBand, isCorrect, latestPerTest } from "./grading.ts";

test("isCorrect ignores case/spacing and accepts alternatives", () => {
  assert.equal(isCorrect("  Train  Station ", "train station"), true);
  assert.equal(isCorrect("12", "12|twelfth"), true);
  assert.equal(isCorrect("twelfth", "12|twelfth"), true);
  assert.equal(isCorrect("a", "train station"), false);
  assert.equal(isCorrect("", "x"), false);
  assert.equal(isCorrect(undefined, "x"), false);
});

test("band conversion edges", () => {
  assert.equal(calculateIELTSBand(0, 0), 0);
  assert.equal(calculateIELTSBand(39, 40), 9.0);
  assert.equal(calculateIELTSBand(30, 40), 7.0);
  assert.equal(calculateIELTSBand(0, 40), 3.5);
});

test("latestPerTest keeps the newest attempt per module/book/test", () => {
  const r = latestPerTest([
    { id: 1, moduleId: "listening", bookId: "cambridge-21", testId: "test-1" },
    { id: 2, moduleId: "listening", bookId: "cambridge-21", testId: "test-1" },
    { id: 3, moduleId: "reading", bookId: "cambridge-21", testId: "test-1" },
    { id: 4, moduleId: "listening" },
    { id: 5, moduleId: "listening" },
  ]);
  assert.deepEqual(r.map((x) => x.id), [1, 3, 4, 5]);
});
