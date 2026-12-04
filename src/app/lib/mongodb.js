import { MongoClient } from "mongodb";

const DB_NAME = "groupdb";

const globalForMongo = globalThis;

/**
 * Return the connected MongoDB database instance, reusing the global client
 * across hot reloads in development.
 */
export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set.");
  }

  const client = globalForMongo._mongoClient ?? new MongoClient(uri);
  if (process.env.NODE_ENV !== "production") {
    globalForMongo._mongoClient = client;
  }

  if (!globalForMongo._mongoConnectPromise) {
    globalForMongo._mongoConnectPromise = client.connect().catch((err) => {
      globalForMongo._mongoConnectPromise = null;
      throw err;
    });
  }

  await globalForMongo._mongoConnectPromise;
  return client.db(DB_NAME);
}
