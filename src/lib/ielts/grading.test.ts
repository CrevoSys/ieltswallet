// Run: node --test src/lib/grading.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { latestPerTest } from "./grading.ts";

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
