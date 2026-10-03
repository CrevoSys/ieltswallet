import { MongoClient } from "mongodb";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";

// Read .env.local without external dependencies
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx > 0) {
        const key = trimmed.slice(0, eqIdx).trim();
        const value = trimmed.slice(eqIdx + 1).trim();
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    }
  }
}

const uri = process.env.MONGODB_URI;

console.log("\n==================================================");
console.log("🔍 Checking MongoDB Connection...");
console.log("==================================================");

if (!uri) {
  console.error("❌ MONGODB_URI is not defined in .env.local");
  process.exit(1);
}

// Mask password for display
const maskedUri = uri.replace(/:([^:@]+)@/, ":****@");
console.log(`Connecting to: ${maskedUri}\n`);

async function testConnection() {
  try {
    // 1. Test MongoClient
    console.log("Testing native MongoDB Client...");
    const client = new MongoClient(uri);
    await client.connect();
    const admin = client.db().admin();
    const dbs = await admin.listDatabases();
    console.log("✓ MongoDB Client: Connected successfully!");
    console.log("  Available Databases:", dbs.databases.map((d) => d.name).join(", "));
    await client.close();

    // 2. Test Mongoose
    console.log("\nTesting Mongoose ODM...");
    await mongoose.connect(uri);
    console.log(
      "✓ Mongoose: Connected successfully! (Connection state: " +
        mongoose.connection.readyState +
        ")"
    );
    await mongoose.disconnect();

    console.log("\n==================================================");
    console.log("🎉 SUCCESS: MongoDB is connected and operational!");
    console.log("==================================================\n");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ MongoDB Connection Error:\n", error);
    process.exit(1);
  }
}

testConnection();
