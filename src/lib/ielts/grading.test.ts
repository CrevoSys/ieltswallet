// Run: node --test src/lib/grading.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateIELTSBand, isCorrect } from "./grading.ts";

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
