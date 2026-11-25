/**
 * Writes placeholder listening tests to data/listening/cambridge-{10..21}/test-{1..4}.json.
 * Existing files are kept (so real tests and the hand-written 21/1 demo survive); pass --force to overwrite.
 *
 *   npm run listening:demo
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const force = process.argv.includes("--force");
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const notes = (from: number, to: number, title: string) => ({
  type: "note-completion",
  instruction: `Questions ${from}–${to}. Complete the notes below.\nWrite ONE WORD AND/OR A NUMBER for each answer.`,
  title,
  content: range(from, to).map((n) => `- Placeholder note ${n}: {{${n}}}`).join("\n"),
  answers: Object.fromEntries(range(from, to).map((n) => [n, [`answer${n}`]])),
});

const demo = (book: number, test: number) => ({
  book,
  test,
  parts: [
    { part: 1, groups: [notes(1, 10, `Cambridge ${book} Test ${test} – demo form`)] },
    {
      part: 2,
      groups: [
        {
          type: "mcq",
          instruction: "Questions 11–20. Choose the correct letter, A, B or C.",
          questions: range(11, 20).map((id) => ({
            id,
            text: `Placeholder question ${id}`,
            options: ["A first option", "B second option", "C third option"],
            answer: ["A"],
          })),
        },
      ],
    },
    {
      part: 3,
      groups: [
        {
          type: "checkbox",
          instruction: "Questions 21 and 22. Choose TWO letters, A–E.",
          ids: [21, 22],
          max: 2,
          text: "Which TWO placeholder statements are correct?",
          options: ["A option", "B option", "C option", "D option", "E option"],
          answer: ["A", "B"],
        },
        {
          type: "matching",
          instruction: "Questions 23–30. Choose the correct letter, A–F, next to Questions 23–30.",
          options: ["A choice", "B choice", "C choice", "D choice", "E choice", "F choice"],
          questions: range(23, 30).map((id) => ({ id, text: `Placeholder item ${id}`, answer: ["A"] })),
        },
      ],
    },
    { part: 4, groups: [notes(31, 40, "Demo lecture notes")] },
  ],
});

let written = 0;
for (const book of range(10, 21)) {
  const dir = `data/listening/cambridge-${book}`;
  mkdirSync(dir, { recursive: true });
  for (const test of range(1, 4)) {
    const file = `${dir}/test-${test}.json`;
    if (existsSync(file) && !force) continue;
    writeFileSync(file, JSON.stringify(demo(book, test), null, 2) + "\n");
    written++;
  }
}
console.log(`wrote ${written} file(s)`);
