import mongoose from "mongoose";
import { env } from "./env";

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  await mongoose.connect(env.mongoUri, {
    dbName: env.mongoDbName,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[db] Connected to MongoDB database: ${env.mongoDbName}`);
}
