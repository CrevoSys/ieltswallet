import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  email: string;
  name?: string;
  password?: string;
  image?: string;
  role: string;
  phone?: string;
  bio?: string;
  credits: number;
  plan: string;
  renewalDate: Date;
  lastLogin?: Date;
  onboardingData?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, index: true },
    name: { type: String },
    password: { type: String },
    image: { type: String },
    role: { type: String, default: "Individual" },
    phone: { type: String },
    bio: { type: String },
    credits: { type: Number, default: 5 },
    plan: { type: String, default: "Free" },
    renewalDate: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
    lastLogin: { type: Date, default: Date.now },
    onboardingData: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUser>("User", userSchema, "users");
