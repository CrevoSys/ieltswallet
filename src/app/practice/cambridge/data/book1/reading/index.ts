import { TestPart } from "../../types";

// Helper to generate Reading test parts 
function generateReadingTest(testNum: number): TestPart[] {
  return [
    {
      partNumber: 1,
      title: `Part 1: Reading Passage 1`,
      instructions: "Read the passage and answer Questions 1-13.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        label: `${i + 1}. Question ${i + 1}:`,
        type: "gap-fill" as const,
        placeholder: "Enter your answer",
      })),
    },
    {
      partNumber: 2,
      title: `Part 2: Reading Passage 2`,
      instructions: "Read the passage and answer Questions 11-20.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 11,
        label: `${i + 11}. Question ${i + 11}:`,
        type: "gap-fill" as const,
        placeholder: "Enter your answer",
      })),
    },
    {
      partNumber: 3,
      title: `Part 3: Reading Passage 3`,
      instructions: "Read the passage and answer Questions 21-30.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 21,
        label: `${i + 21}. Question ${i + 21}:`,
        type: "gap-fill" as const,
        placeholder: "Enter your answer",
      })),
    },
    {
      partNumber: 4,
      title: `Part 4: Reading Passage 4`,
      instructions: "Read the passage and answer Questions 31-40.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 31,
        label: `${i + 31}. Question ${i + 31}:`,
        type: "gap-fill" as const,
        placeholder: "Enter your answer",
      })),
    },
  ];
}

export const readingTests: Record<string, TestPart[]> = {
  test1: generateReadingTest(1),
  test2: generateReadingTest(2),
  test3: generateReadingTest(3),
  test4: generateReadingTest(4),
};
