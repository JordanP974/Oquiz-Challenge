import { MongoClient } from "mongodb";
import process from "node:process";

const url =
  process.env.LOG_DATABASE_URL || "mongodb://localhost:27017/log_service";
export const mongoClient = new MongoClient(url);
await mongoClient.connect();
