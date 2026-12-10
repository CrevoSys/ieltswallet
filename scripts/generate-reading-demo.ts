/**
 * Writes placeholder reading tests to data/reading/cambridge-{10..21}/test-{1..4}.json.
 * Same group shapes as listening (note-completion, mcq, matching); each part adds a `title` and `passage`.
 * Existing files are kept so real tests survive; pass --force to overwrite.
 *
 *   npm run reading:demo
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const force = process.argv.includes("--force");
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const passage = (n: number) =>
  ["A", "B", "C", "D", "E"].map((p) => `${p} Placeholder paragraph ${p} of reading passage ${n}. Replace with the real text.`).join("\n\n");

const tfng = (from: number, to: number) => ({
  type: "mcq",
  instruction: `Questions ${from}–${to}. Do the following statements agree with the information given in the passage?\nChoose TRUE, FALSE or NOT GIVEN.`,
  questions: range(from, to).map((id) => ({
    id,
    text: `Placeholder statement ${id}`,
    options: ["TRUE", "FALSE", "NOT GIVEN"],
    answer: ["TRUE"],
  })),
});

const notes = (from: number, to: number) => ({
  type: "note-completion",
  instruction: `Questions ${from}–${to}. Complete the notes below.\nChoose ONE WORD ONLY from the passage for each answer.`,
  content: range(from, to).map((n) => `- Placeholder note ${n}: {{${n}}}`).join("\n"),
  answers: Object.fromEntries(range(from, to).map((n) => [n, [`answer${n}`]])),
});

const headings = (from: number, to: number) => ({
  type: "matching",
  instruction: `Questions ${from}–${to}. Choose the correct heading for each paragraph from the list of headings below.`,
  options: ["i first heading", "ii second heading", "iii third heading", "iv fourth heading", "v fifth heading", "vi sixth heading", "vii seventh heading"],
  questions: range(from, to).map((id, i) => ({ id, text: `Paragraph ${"ABCDE"[i]}`, answer: ["i"] })),
});

const mcq = (from: number, to: number) => ({
  type: "mcq",
  instruction: `Questions ${from}–${to}. Choose the correct letter, A, B, C or D.`,
  questions: range(from, to).map((id) => ({
    id,
    text: `Placeholder question ${id}`,
    options: ["A first option", "B second option", "C third option", "D fourth option"],
    answer: ["A"],
  })),
});

const demo = (book: number, test: number) => ({
  book,
  test,
  parts: [
    { part: 1, title: `Cambridge ${book} Test ${test} – demo passage 1`, passage: passage(1), groups: [tfng(1, 7), notes(8, 13)] },
    { part: 2, title: `Cambridge ${book} Test ${test} – demo passage 2`, passage: passage(2), groups: [headings(14, 18), mcq(19, 22), notes(23, 26)] },
    { part: 3, title: `Cambridge ${book} Test ${test} – demo passage 3`, passage: passage(3), groups: [mcq(27, 31), tfng(32, 36), notes(37, 40)] },
  ],
});

let written = 0;
for (const book of range(10, 21)) {
  const dir = `data/reading/cambridge-${book}`;
  mkdirSync(dir, { recursive: true });
  for (const test of range(1, 4)) {
    const file = `${dir}/test-${test}.json`;
    if (existsSync(file) && !force) continue;
    writeFileSync(file, JSON.stringify(demo(book, test), null, 2) + "\n");
    written++;
  }
}
console.log(`wrote ${written} file(s)`);
