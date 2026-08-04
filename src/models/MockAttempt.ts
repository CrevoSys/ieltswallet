import mongoose, { Schema, Document } from "mongoose";

export interface IMockAttempt extends Document {
  userId: string;
  testTitle: string;
  listeningBand?: number;
  readingBand?: number;
  writingBand?: number;
  speakingBand?: number;
  overallBand?: number;
  status: "in-progress" | "completed";
  completedAt?: Date;
}

const mockAttemptSchema = new Schema<IMockAttempt>(
  {
    userId: { type: String, required: true, index: true },
    testTitle: { type: String, required: true },
    listeningBand: { type: Number },
    readingBand: { type: Number },
    writingBand: { type: Number },
    speakingBand: { type: Number },
    overallBand: { type: Number },
    status: { type: String, enum: ["in-progress", "completed"], default: "in-progress" },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.models.MockAttempt || mongoose.model<IMockAttempt>("MockAttempt", mockAttemptSchema, "mock_attempts");
