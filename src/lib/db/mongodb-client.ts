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

let clientPromise: Promise<MongoClient>

if (process.env.NODE_ENV === "development") {
  // In development mode, use a global variable so that the value
  // is preserved across module reloads caused by HMR (Hot Module Replacement).
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>
  }

  if (!globalWithMongo._mongoClientPromise) {
    globalWithMongo._mongoClientPromise = connectToMongo()
  }
  clientPromise = globalWithMongo._mongoClientPromise
} else {
  // In production mode, it's best to not use a global variable.
  clientPromise = connectToMongo()
}

// Export a module-scoped MongoClient promise. By doing this in a
// separate module, the client can be shared across functions.
export default clientPromise
