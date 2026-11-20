import mongoose, { Schema, Document } from "mongoose";

export interface ITestResult extends Document {
  userId: string;
  bookId: string;
  moduleId: "listening" | "reading" | "writing" | "speaking";
  testId: string;
  answers: Record<string, string>;
  score: number;
  totalQuestions: number;
  bandScore: number;
  graded: boolean;
  timeSpentSeconds?: number;
  completedAt: Date;
}

const testResultSchema = new Schema<ITestResult>(
  {
    userId: { type: String, required: true, index: true },
    bookId: { type: String, required: true },
    moduleId: { 
      type: String, 
      enum: ["listening", "reading", "writing", "speaking"], 
      required: true 
    },
    testId: { type: String, required: true },
    answers: { type: Schema.Types.Mixed, default: {} },
    score: { type: Number, required: true, default: 0 },
    totalQuestions: { type: Number, required: true, default: 0 },
    bandScore: { type: Number, required: true, default: 0 },
    // false when the test has no answer key yet; score/bandScore are then meaningless
    graded: { type: Boolean, default: false },
    timeSpentSeconds: { type: Number, default: 0 },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.TestResult || mongoose.model<ITestResult>("TestResult", testResultSchema, "test_results");
