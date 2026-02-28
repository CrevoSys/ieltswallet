import { TestPart } from "../../types";

function generateWritingTest(testNum: number): TestPart[] {
  return [
    {
      partNumber: 1,
      title: "Part 1: Task 1 - Report Writing",
      instructions:
        "You should spend about 20 minutes on this task. Write at least 150 words.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        label: `${i + 1}. Paragraph ${i + 1}:`,
        type: "short-answer" as const,
        placeholder: "Write your response here",
      })),
    },
    {
      partNumber: 2,
      title: "Part 2: Task 2 - Essay Writing",
      instructions:
        "You should spend about 40 minutes on this task. Write at least 250 words.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 11,
        label: `${i + 11}. Section ${i + 1}:`,
        type: "short-answer" as const,
        placeholder: "Write your response here",
      })),
    },
    {
      partNumber: 3,
      title: "Part 3: Task 1 Vocabulary",
      instructions:
        "Complete the sentences using appropriate academic vocabulary.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 21,
        label: `${i + 21}. Sentence ${i + 1}:`,
        type: "gap-fill" as const,
        placeholder: "Enter the missing word",
      })),
    },
    {
      partNumber: 4,
      title: "Part 4: Essay Structure Practice",
      instructions:
        "Arrange the following elements in the correct order for a Task 2 essay.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 31,
        label: `${i + 31}. Element ${i + 1}:`,
        type: "gap-fill" as const,
        placeholder: "Enter your answer",
      })),
    },
  ];
}

export const writingTests: Record<string, TestPart[]> = {
  test1: generateWritingTest(1),
  test2: generateWritingTest(2),
  test3: generateWritingTest(3),
  test4: generateWritingTest(4),
};
