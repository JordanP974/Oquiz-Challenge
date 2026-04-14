import { mongoClient } from "../lib/db.ts";
import { ObjectId } from "mongodb";
import type { CreateLogRequest, LogLevel } from "../validations/logs.ts";
import { NotFoundError } from "../lib/errors.ts";

// Types pour les réponses
export interface LogDocument {
  _id: ObjectId;
  timestamp: Date;
  level: LogLevel;
  message: string;
  service: string;
  version?: string;
  environment: string;
  userId?: string;
  requestId?: string;
  sessionId?: string;
  hostname?: string;
  ip?: string;
  userAgent?: string;
  metadata?: any;
  stackTrace?: string;
}

export async function createLog(data: CreateLogRequest) {
  const logData = {
    ...data,
    timestamp: new Date(),
    environment: data.environment || "development",
  };
  await mongoClient.db().collection("logs").insertOne(logData);
}

export async function getLogs(): Promise<LogDocument[]> {
  const logs = await mongoClient
    .db()
    .collection("logs")
    .find<LogDocument>({})
    .toArray();
  return logs;
}

export async function getLogById(id: string): Promise<LogDocument | null> {
  const log = await mongoClient
    .db()
    .collection("logs")
    .findOne<LogDocument>({ _id: new ObjectId(id) });

  if (!log) throw new NotFoundError(`Il n'existe aucun log avec l'id ${id}`);

  return log;
}
