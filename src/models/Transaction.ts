import mongoose, { Schema, Document } from "mongoose";

export interface ITransaction extends Document {
  userId: string;
  provider: "stripe" | "bkash" | "nagad";
  transactionId: string;
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed";
  plan?: string;
  creditsAdded?: number;
  createdAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    userId: { type: String, required: true, index: true },
    provider: { type: String, enum: ["stripe", "bkash", "nagad"], required: true },
    transactionId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    status: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
    plan: { type: String },
    creditsAdded: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Transaction || mongoose.model<ITransaction>("Transaction", transactionSchema, "transactions");
