// Run: node --test src/lib/otp.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateOtp, hashOtp, checkOtp, OTP_MAX_ATTEMPTS } from "./otp.ts";

const SECRET = "test-secret";
const now = Date.parse("2026-11-21T10:00:00Z");
const record = (code: string, extra = {}) => ({
  emailVerifyCodeHash: hashOtp("a@b.com", code, SECRET),
  emailVerifyExpires: new Date(now + 60_000),
  emailVerifyAttempts: 0,
  ...extra,
});

test("codes are 6 digits", () => {
  for (let i = 0; i < 200; i++) assert.match(generateOtp(), /^\d{6}$/);
});

test("hash is bound to email and secret", () => {
  assert.notEqual(hashOtp("a@b.com", "123456", SECRET), hashOtp("c@d.com", "123456", SECRET));
  assert.notEqual(hashOtp("a@b.com", "123456", SECRET), hashOtp("a@b.com", "123456", "other"));
  assert.equal(hashOtp("A@B.com", "123456", SECRET), hashOtp("a@b.com", "123456", SECRET));
});

test("checkOtp outcomes", () => {
  assert.equal(checkOtp(record("123456"), "verify", "a@b.com", "123456", SECRET, now), "ok");
  assert.equal(checkOtp(record("123456"), "verify", "a@b.com", "654321", SECRET, now), "invalid");
  assert.equal(checkOtp(record("123456"), "verify", "c@d.com", "123456", SECRET, now), "invalid", "other email");
  assert.equal(checkOtp(record("123456"), "verify", "a@b.com", "12345x", SECRET, now), "invalid");
  assert.equal(checkOtp(record("123456"), "verify", "a@b.com", "123456", SECRET, now + 61_000), "expired");
  assert.equal(checkOtp(record("123456", { emailVerifyAttempts: OTP_MAX_ATTEMPTS }), "verify", "a@b.com", "123456", SECRET, now), "locked");
  assert.equal(checkOtp({}, "verify", "a@b.com", "123456", SECRET, now), "expired", "no code issued");
  assert.equal(checkOtp(record("123456"), "reset", "a@b.com", "123456", SECRET, now), "expired", "verify code can't reset a password");
});
