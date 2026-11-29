// Run: node --test src/lib/study-plan.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildStudyPlan, buildFullPlan, addDays } from "./study-plan.ts";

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

test("full plan length follows the chosen duration", () => {
  assert.equal(buildFullPlan({}, 7, "1 month", "2026-11-16").length, 28);
  assert.equal(buildFullPlan({}, 7, "1 year", "2026-11-16").length, 364);
  assert.equal(buildFullPlan({}, 7, null, "2026-11-16").length, 28);
});

test("days are consecutive calendar dates across month/DST boundaries", () => {
  const plan = buildFullPlan({}, 7, "1 month", "2026-10-30");
  assert.equal(plan[0].date, "2026-10-30");
  assert.equal(plan[2].date, "2026-11-01");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});

test("each day links to an exact test, skipping tests already taken", () => {
  const plan = buildFullPlan({}, 7, "3 months", "2026-11-16", new Set(["book1/reading/test1"]));
  const reading = plan.filter((d) => d.module === "reading");
  assert.equal(reading[0].href, "/practice/cambridge/book1/reading/test2");
  assert.equal(new Set(reading.map((d) => d.href)).size, reading.length); // no repeats while tests remain
  assert.equal(plan.at(-1)!.phase, "Mock & review");
  assert.equal(plan.at(-1)!.href, "/mock-tests");
});

test("exam date caps the plan at the day before the exam", () => {
  const plan = buildFullPlan({}, 7, "6 months", "2026-11-16", new Set(), "2026-11-26");
  assert.equal(plan.length, 10);
  assert.equal(plan.at(-1)!.date, "2026-11-25");
  assert.equal(plan.at(-1)!.week, 2);
  // past or missing exam date falls back to duration
  assert.equal(buildFullPlan({}, 7, "1 month", "2026-11-16", new Set(), "2026-11-01").length, 28);
});
