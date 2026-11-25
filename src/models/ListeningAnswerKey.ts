import mongoose, { Schema } from "mongoose";

// Separate collection so answers can never ride along with a test query.
// Only read by the submit route (grading); never sent to the client before submission.
export interface IListeningAnswerKey {
  testId: string;
  answers: Map<string, string[]>;
}

const answerKeySchema = new Schema<IListeningAnswerKey>(
  {
    testId: { type: String, required: true, unique: true },
    answers: { type: Map, of: [String], required: true },
  },
  { timestamps: true }
);

export default (mongoose.models.ListeningAnswerKey as mongoose.Model<IListeningAnswerKey>) ||
  mongoose.model<IListeningAnswerKey>("ListeningAnswerKey", answerKeySchema, "listening_answer_keys");
