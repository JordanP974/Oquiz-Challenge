import { MongoClient } from "mongodb";
import process from "node:process";

let cachedClient: MongoClient | null = null;

export async function getClient(): Promise<MongoClient> {
  if (cachedClient) return cachedClient;

  const url =
    process.env.DATABASE_URL || "mongodb://localhost:27017/log_service";
  const client = new MongoClient(url);
  await client.connect();
  cachedClient = client;
  return client;
}

export async function closeClient(): Promise<void> {
  if (cachedClient) {
    try {
      await cachedClient.close();
    } catch {}
    cachedClient = null;
  }
}
