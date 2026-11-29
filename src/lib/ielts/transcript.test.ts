// Run: node --test src/lib/ielts/transcript.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { activeCue, findQuote, splitTranscript } from "./transcript.ts";

const t =
  "Sailing Club\nWOMAN: Hello. How can I help you?\n\nMAN: Oh, hi! I'd like to sail";

test("splits headings and speaker lines into sentences", () => {
  assert.deepEqual(splitTranscript(t), [
    { line: 0, text: "Sailing Club" },
    { line: 1, speaker: "WOMAN", text: "Hello." },
    { line: 1, speaker: "WOMAN", text: "How can I help you?" },
    { line: 3, speaker: "MAN", text: "Oh, hi!" },
    { line: 3, speaker: "MAN", text: "I'd like to sail" },
  ]);
});

test("does not split on a decimal point", () => {
  assert.deepEqual(splitTranscript("MAN: It's £67.50, good value. Yes.").map((s) => s.text), ["It's £67.50, good value.", "Yes."]);
});

test("findQuote is case-insensitive and -1 when absent", () => {
  const s = splitTranscript(t);
  assert.equal(findQuote(s, "how CAN i"), 2);
  assert.equal(findQuote(s, "goodbye"), -1);
});

test("activeCue picks the last cue at or before the time", () => {
  assert.equal(activeCue([0, 5, 9], 0), 0);
  assert.equal(activeCue([0, 5, 9], 7), 1);
  assert.equal(activeCue([0, 5, 9], 99), 2);
  assert.equal(activeCue([2, 5], 1), -1);
});
