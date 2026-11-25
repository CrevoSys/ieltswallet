import mongoose, { Schema, Types } from "mongoose";
import type { Mode } from "@/lib/listening/schema";

export interface IPerQuestion {
  number: number;
  correct: boolean;
  given: string;
  accepted: string[];
}

export interface IListeningAttempt {
  userId: Types.ObjectId;
  testId: string;
  mode: Mode;
  responses: Map<string, string | string[]>;
  score: number;
  band: number;
  perQuestion: IPerQuestion[];
  startedAt: Date;
  submittedAt: Date;
}

const attemptSchema = new Schema<IListeningAttempt>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  testId: { type: String, required: true },
  mode: { type: String, enum: ["practice", "exam"], required: true },
  responses: { type: Map, of: Schema.Types.Mixed, default: {} },
  score: { type: Number, required: true, min: 0, max: 40 },
  band: { type: Number, required: true },
  perQuestion: [
    new Schema(
      { number: Number, correct: Boolean, given: String, accepted: [String] },
      { _id: false }
    ),
  ],
  startedAt: { type: Date, required: true },
  submittedAt: { type: Date, required: true },
});

attemptSchema.index({ userId: 1, testId: 1, submittedAt: -1 });

export default (mongoose.models.ListeningAttempt as mongoose.Model<IListeningAttempt>) ||
  mongoose.model<IListeningAttempt>("ListeningAttempt", attemptSchema, "listening_attempts");
