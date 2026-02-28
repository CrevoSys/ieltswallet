// Master data lookup for all Cambridge books
// Currently Book 1 has full data; other books use generated placeholder data
import { book1Data } from "./book1";
import { TestPart } from "./types";

// Generate placeholder test parts for books that don't have manual data yet
function generatePlaceholderParts(
  bookNum: number,
  moduleId: string,
  testNum: number
): TestPart[] {
  const moduleNames: Record<string, string> = {
    listening: "Listening",
    reading: "Reading",
    writing: "Writing",
    speaking: "Speaking",
  };

  const moduleName = moduleNames[moduleId] || "Module";

  return [1, 2, 3, 4].map((partNum) => ({
    partNumber: partNum,
    title: `Part ${partNum}: ${moduleName} Section ${partNum}`,
    instructions: `Complete the questions below for Cambridge ${bookNum} - ${moduleName} Test ${testNum}, Part ${partNum}. Write NO MORE THAN THREE WORDS for each answer.`,
    questions: Array.from({ length: 10 }, (_, i) => {
      const questionId = (partNum - 1) * 10 + i + 1;
      return {
        id: questionId,
        label: `${questionId}. Question ${questionId}:`,
        type: "gap-fill" as const,
        placeholder: "Enter your answer",
      };
    }),
  }));
}

/**
 * Get test data for a specific book, module, and test.
 * Returns the array of TestPart objects.
 */
export function getTestData(
  bookId: string,
  moduleId: string,
  testId: string
): TestPart[] {
  const bookNumber = parseInt(bookId.replace("book", ""), 10);
  const testKey = testId; // e.g. "test1"

  // Book 1 has full manual data
  if (bookNumber === 1 && book1Data[moduleId]?.[testKey]) {
    return book1Data[moduleId][testKey];
  }

  // For other books, generate placeholder data
  const testNumber = parseInt(testId.replace("test", ""), 10) || 1;
  return generatePlaceholderParts(bookNumber, moduleId, testNumber);
}

/**
 * Get all available test IDs for a module within a book
 */
export function getAvailableTests(): string[] {
  return ["test1", "test2", "test3", "test4"];
}
