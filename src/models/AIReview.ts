import mongoose, { Schema, Document } from "mongoose";

export interface IAIReview extends Document {
  userId: string;
  type: "writing" | "speaking";
  title?: string;
  inputContent: string;
  bandScore: number;
  taskResponseScore?: number;
  coherenceScore?: number;
  lexicalScore?: number;
  grammarScore?: number;
  feedback: string;
  suggestions?: string[];
  createdAt: Date;
}

const aiReviewSchema = new Schema<IAIReview>(
  {
    userId: { type: String, required: true, index: true },
    type: { type: String, enum: ["writing", "speaking"], required: true },
    title: { type: String },
    inputContent: { type: String, required: true },
    bandScore: { type: Number, required: true },
    taskResponseScore: { type: Number },
    coherenceScore: { type: Number },
    lexicalScore: { type: Number },
    grammarScore: { type: Number },
    feedback: { type: String, required: true },
    suggestions: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.AIReview || mongoose.model<IAIReview>("AIReview", aiReviewSchema, "ai_reviews");
