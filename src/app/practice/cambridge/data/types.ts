// Static question data type definitions
export interface StaticQuestion {
  id: number;
  label: string;
  type: "gap-fill" | "multiple-choice" | "matching" | "short-answer";
  placeholder: string;
  options?: string[];
  correctAnswer?: string;
}

export interface TestPart {
  partNumber: number;
  title: string;
  instructions: string;
  questions: StaticQuestion[];
}

export interface TestData {
  testNumber: number;
  parts: TestPart[];
}

export interface ModuleData {
  moduleId: string;
  moduleName: string;
  tests: TestData[];
}

export interface BookData {
  bookId: number;
  bookTitle: string;
  modules: ModuleData[];
}
