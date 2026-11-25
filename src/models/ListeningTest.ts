import mongoose, { Schema } from "mongoose";
import type { ListeningTestData } from "@/lib/listening/schema";

// Shape is validated by TestSchema (Zod) before every write; this schema is the second line of defence.
export type IListeningTest = Omit<ListeningTestData, "published"> & { published: boolean };

const partSchema = new Schema(
  {
    partNumber: { type: Number, required: true, enum: [1, 2, 3, 4] },
    transcript: String,
    // Discriminated union of question groups; Zod owns its shape.
    groups: { type: [Schema.Types.Mixed], required: true },
  },
  { _id: false }
);

const listeningTestSchema = new Schema<IListeningTest>(
  {
    testId: { type: String, required: true, unique: true },
    book: { type: Number, required: true },
    testNumber: { type: Number, required: true, min: 1, max: 4 },
    parts: { type: [partSchema], required: true },
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

listeningTestSchema.index({ book: 1, testNumber: 1 }, { unique: true });
listeningTestSchema.index({ published: 1, book: 1 });

export default (mongoose.models.ListeningTest as mongoose.Model<IListeningTest>) ||
  mongoose.model<IListeningTest>("ListeningTest", listeningTestSchema, "listening_tests");
