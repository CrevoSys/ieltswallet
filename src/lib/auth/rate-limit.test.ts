// Run: node --test src/lib/rate-limit.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { rateLimit, clientIp, isLimited, recordFailure } from "./rate-limit.ts";

test("blocks after the limit, separate keys are independent", () => {
  assert.equal(rateLimit("a", 2, 60_000), true);
  assert.equal(rateLimit("a", 2, 60_000), true);
  assert.equal(rateLimit("a", 2, 60_000), false);
  assert.equal(rateLimit("b", 2, 60_000), true);
});

test("window resets", () => {
  assert.equal(rateLimit("c", 1, -1), true);
  assert.equal(rateLimit("c", 1, -1), true); // expired window starts fresh
});

test("clientIp reads first forwarded address", () => {
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" })), "1.2.3.4");
  assert.equal(clientIp({ "x-real-ip": "5.6.7.8" }), "5.6.7.8");
  assert.equal(clientIp(undefined), "unknown");
});

test("isLimited only counts recorded failures", () => {
  assert.equal(isLimited("f", 2), false); // checking alone never counts
  assert.equal(isLimited("f", 2), false);
  recordFailure("f", 60_000);
  assert.equal(isLimited("f", 2), false);
  recordFailure("f", 60_000);
  assert.equal(isLimited("f", 2), true);
  recordFailure("g", -1); // expired window
  recordFailure("g", -1);
  assert.equal(isLimited("g", 1), false);
});
