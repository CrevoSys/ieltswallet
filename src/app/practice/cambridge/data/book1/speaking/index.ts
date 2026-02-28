import { TestPart } from "../../types";

function generateSpeakingTest(testNum: number): TestPart[] {
  return [
    {
      partNumber: 1,
      title: "Part 1: Introduction & Interview",
      instructions:
        "The examiner will ask you general questions about yourself and familiar topics.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        label: `${i + 1}. Question ${i + 1}:`,
        type: "short-answer" as const,
        placeholder: "Record or type your response",
      })),
    },
    {
      partNumber: 2,
      title: "Part 2: Long Turn (Cue Card)",
      instructions:
        "You will be given a topic card. You have 1 minute to prepare and should speak for 1-2 minutes.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 11,
        label: `${i + 11}. Topic point ${i + 1}:`,
        type: "short-answer" as const,
        placeholder: "Record or type your response",
      })),
    },
    {
      partNumber: 3,
      title: "Part 3: Discussion",
      instructions:
        "The examiner will ask deeper discussion questions related to the Part 2 topic.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 21,
        label: `${i + 21}. Discussion point ${i + 1}:`,
        type: "short-answer" as const,
        placeholder: "Record or type your response",
      })),
    },
    {
      partNumber: 4,
      title: "Part 4: Extended Discussion",
      instructions:
        "Additional questions exploring abstract ideas and broader perspectives.",
      questions: Array.from({ length: 10 }, (_, i) => ({
        id: i + 31,
        label: `${i + 31}. Perspective ${i + 1}:`,
        type: "short-answer" as const,
        placeholder: "Record or type your response",
      })),
    },
  ];
}

export const speakingTests: Record<string, TestPart[]> = {
  test1: generateSpeakingTest(1),
  test2: generateSpeakingTest(2),
  test3: generateSpeakingTest(3),
  test4: generateSpeakingTest(4),
};
