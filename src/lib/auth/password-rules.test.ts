// Run: node --test src/lib/password-rules.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { isBcrypt, looksLikeOtherHash, isSessionRevoked } from "./password-rules.ts";

test("bcrypt detection", () => {
  assert.ok(isBcrypt("$2b$10$abcdefghijklmnopqrstuuJ0mR3o7wZxYk0w1q2e3r4t5y6u7i8o9"));
  assert.ok(!isBcrypt("hunter22"));
});

test("other hashes are never treated as plain text", () => {
  assert.ok(looksLikeOtherHash("5f4dcc3b5aa765d61d8327deb882cf99")); // md5
  assert.ok(looksLikeOtherHash("$argon2id$v=19$m=65536"));
  assert.ok(!looksLikeOtherHash("myOldPassword1"));
});

test("session revocation", () => {
  const signedIn = Date.parse("2026-11-20T10:00:00Z");
  assert.equal(isSessionRevoked(null, signedIn), true, "deleted user");
  assert.equal(isSessionRevoked({}, signedIn), false, "never changed");
  assert.equal(isSessionRevoked({ passwordChangedAt: new Date("2026-11-19T00:00:00Z") }, signedIn), false);
  assert.equal(isSessionRevoked({ passwordChangedAt: new Date("2026-11-21T00:00:00Z") }, signedIn), true);
  assert.equal(isSessionRevoked({ passwordChangedAt: "2026-11-21T00:00:00Z" }, undefined), true, "pre-upgrade token");
});
