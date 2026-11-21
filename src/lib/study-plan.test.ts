// Run: node --test src/lib/study-plan.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildStudyPlan } from "./study-plan.ts";

const stat = (total: number, avgBand: number, targetBand = 7.5) => ({ total, avgBand, targetBand });

test("weakest module gets the most days", () => {
  const plan = buildStudyPlan(
    { listening: stat(3, 7.5), reading: stat(3, 7.0), writing: stat(3, 5.5), speaking: stat(3, 6.5) },
    7.5
  );
  assert.equal(plan.length, 7);
  const count = (m: string) => plan.filter((d) => d.module === m).length;
  assert.equal(count("writing"), 3);
  assert.equal(count("speaking"), 2);
  assert.equal(plan[0].day, "Today");
  assert.equal(plan[0].detail, "Writing: 5.5 → 7.5");
});

test("untested modules come first with a baseline task", () => {
  const plan = buildStudyPlan({ listening: stat(2, 6.0), reading: stat(0, 0) }, 7);
  assert.equal(plan[0].module, "reading");
  assert.match(plan[0].title, /baseline/);
  assert.ok(new Set(plan.map((d) => d.module)).size === 4);
});
