// This approach is taken from https://github.com/vercel/next.js/tree/canary/examples/with-mongodb
import { MongoClient, ServerApiVersion } from "mongodb"

if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"')
}

const uri = process.env.MONGODB_URI
const options = {
  // Two drivers (this + mongoose in dbConnect.ts) each keep a pool per server instance;
  // cap both so serverless instances don't exhaust the Atlas connection limit.
  maxPoolSize: 10,
  // Fail fast: the driver's 30 s default outlasts Vercel's function limit, so a slow Atlas
  // turned into an HTML 504 that the login form can't read.
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
}

async function connectToMongo(): Promise<MongoClient> {
  try {
    const mongoClient = new MongoClient(uri, options)
    const connectedClient = await mongoClient.connect()
    console.log("\x1b[32m%s\x1b[0m", "✓ MongoDB Client: Connected successfully to MongoDB Atlas!");
    return connectedClient
  } catch (error) {
    console.error("\x1b[31m%s\x1b[0m", "✗ MongoDB Client Connection Error:", error)
    throw error
  }
}

// Kept on global so dev HMR reloads reuse one client (and one pool per serverless instance in prod).
const globalWithMongo = global as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>
}

/**
 * The shared, connected MongoClient. A failed connect is not cached: the next call tries again,
 * so one Atlas blip or cold-start DNS miss can't break every later request until a restart.
 */
export function getMongoClient(): Promise<MongoClient> {
  if (!globalWithMongo._mongoClientPromise) {
    const p = connectToMongo()
    globalWithMongo._mongoClientPromise = p
    p.catch(() => {
      if (globalWithMongo._mongoClientPromise === p) globalWithMongo._mongoClientPromise = undefined
    })
  }
  return globalWithMongo._mongoClientPromise
}
