import { getClient } from "../lib/db.ts";
import { ObjectId } from "mongodb";
import {
  type CreateLogRequest,
  type LogFiltersRequest,
  LogLevelSchema,
} from "../validations/logs.ts";
import { z } from "zod";

type LogLevel = z.infer<typeof LogLevelSchema>;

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

export interface LogsWithPagination {
  logs: LogDocument[];
  total: number;
}

export async function createLog(data: CreateLogRequest) {
  const logData = {
    ...data,
    timestamp: new Date(),
    environment: data.environment || "development",
  };

  const client = await getClient();
  await client.db().collection("logs").insertOne(logData);
}

export async function getLogs(
  filters: LogFiltersRequest,
): Promise<LogsWithPagination> {
  const client = await getClient();
  const collection = client.db().collection("logs");

  // Construction du filtre MongoDB
  const mongoFilter: any = {};

  if (filters.service) mongoFilter.service = filters.service;
  if (filters.level) mongoFilter.level = filters.level;
  if (filters.environment) mongoFilter.environment = filters.environment;
  if (filters.userId) mongoFilter.userId = filters.userId;
  if (filters.requestId) mongoFilter.requestId = filters.requestId;
  if (filters.sessionId) mongoFilter.sessionId = filters.sessionId;

  // Filtres de date
  if (filters.startDate || filters.endDate) {
    mongoFilter.timestamp = {};
    if (filters.startDate) mongoFilter.timestamp.$gte = filters.startDate;
    if (filters.endDate) mongoFilter.timestamp.$lte = filters.endDate;
  }

  // Exécution des requêtes en parallèle
  const [logs, total] = await Promise.all([
    collection
      .find<LogDocument>(mongoFilter)
      .sort({ timestamp: -1 })
      .skip(filters.offset)
      .limit(filters.limit)
      .toArray(),
    collection.countDocuments(mongoFilter),
  ]);

  return {
    logs,
    total,
  };
}

export async function getLogById(id: string): Promise<LogDocument | null> {
  const client = await getClient();
  const collection = client.db().collection("logs");

  const log = await collection.findOne<LogDocument>({ _id: new ObjectId(id) });

  if (!log) return null;

  return log;
}

export async function getLogsByRequestId(
  requestId: string,
): Promise<LogDocument[]> {
  const client = await getClient();
  const collection = client.db().collection("logs");

  const logs = await collection
    .find<LogDocument>({ requestId })
    .sort({ timestamp: 1 })
    .toArray();

  return logs;
}
