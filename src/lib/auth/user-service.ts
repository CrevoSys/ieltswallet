import { WithId, Document } from "mongodb";
import { getMongoClient } from "@/lib/db/mongodb-client";

export interface UserUpdateData {
  credits?: number;
  renewalDate?: Date;
  plan?: string;
  lastLogin?: Date;
  name?: string;
  image?: string;
  role?: string;
  phone?: string;
  bio?: string;
  onboardingData?: Record<string, unknown>;
  "onboardingData.examDate"?: string;
  password?: string;
  passwordChangedAt?: Date;
  emailVerified?: Date | null;
}

export interface UserDocument extends WithId<Document> {
  email: string;
  name?: string;
  password?: string;
  image?: string;
  role?: string;
  phone?: string;
  bio?: string;
  credits?: number;
  plan?: string;
  renewalDate?: Date;
  lastLogin?: Date;
  onboardingData?: Record<string, unknown>;
  passwordChangedAt?: Date;
  emailVerified?: Date | null;
}

export const DEFAULT_USER_DATA = {
  credits: 5,
  plan: 'Free',
  renewalDateOffset: 30 * 24 * 60 * 60 * 1000, // 30 days
};

export async function syncUserData(email: string, partialData: UserUpdateData = {}): Promise<UserDocument | null> {
  const client = await getMongoClient();
  const db = client.db();
  
  const user = await db.collection("users").findOne({ email }) as UserDocument | null;
  if (!user) return null;

  const updateData: UserUpdateData = {
    ...partialData,
    lastLogin: new Date(),
  };

  // Ensure default fields exist if they are missing
  if (!user.role && !updateData.role) {
    updateData.role = "Individual";
  }
  if (user.credits === undefined && updateData.credits === undefined) {
    updateData.credits = DEFAULT_USER_DATA.credits;
  }
  if (!user.plan && !updateData.plan) {
    updateData.plan = DEFAULT_USER_DATA.plan;
  }
  if (!user.renewalDate && !updateData.renewalDate) {
    updateData.renewalDate = new Date(Date.now() + DEFAULT_USER_DATA.renewalDateOffset);
  }

  if (Object.keys(updateData).length > 0) {
    await db.collection("users").updateOne(
      { _id: user._id },
      { $set: updateData }
    );
  }

  return {
    ...user,
    ...updateData,
  };
}

export async function getUserProfile(email: string): Promise<UserDocument | null> {
  const client = await getMongoClient();
  const db = client.db();
  return await db.collection("users").findOne({ email }) as UserDocument | null;
}

export async function updateUserProfile(email: string, data: UserUpdateData) {
  const client = await getMongoClient();
  const db = client.db();
  return await db.collection("users").updateOne(
    { email },
    { $set: data }
  );
}

export async function createUser(data: UserUpdateData & { email: string }) {
  const client = await getMongoClient();
  const db = client.db();
  
  const newUser = {
    ...data,
    role: data.role || "Individual",
    credits: DEFAULT_USER_DATA.credits,
    plan: DEFAULT_USER_DATA.plan,
    renewalDate: new Date(Date.now() + DEFAULT_USER_DATA.renewalDateOffset),
    lastLogin: new Date(),
    createdAt: new Date(),
  };

  return await db.collection("users").insertOne(newUser);
}
