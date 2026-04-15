import { mongoClient } from "../lib/db.ts";
import { ObjectId } from "mongodb";
import {
  type CreateLogRequest,
  type LogLevel,
  type LogFiltersRequest,
} from "../validations/logs.js";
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

export interface LogsWithPagination {
  logs: LogDocument[];
  total: number;
}

export async function createLog(log: CreateLogRequest) {
  const logData = {
    ...log,
    timestamp: new Date(),
    environment: log.environment || "development",
  };
  await mongoClient.db().collection("logs").insertOne(logData);
}

export async function createMultipleLogs(logs: CreateLogRequest[]) {
  const enhancedLogs = logs.map(log => ({
    ...log,
    timestamp: new Date(),
    environment: log.environment || "development",
  }));
  await mongoClient.db().collection("logs").insertMany(enhancedLogs);
}

export async function getLogs(
  filters: LogFiltersRequest,
): Promise<LogsWithPagination> {
  const mongoFilter: any = {};
  const collection = mongoClient.db().collection("logs");

  if (filters.service) mongoFilter.service = filters.service;
  if (filters.level) mongoFilter.level = filters.level;
  if (filters.environment) mongoFilter.environment = filters.environment;
  if (filters.userId) mongoFilter.userId = filters.userId;
  if (filters.requestId) mongoFilter.requestId = filters.requestId;
  if (filters.sessionId) mongoFilter.sessionId = filters.sessionId;

  if (filters.startDate || filters.endDate) {
    mongoFilter.timestamp = {};
    if (filters.startDate) mongoFilter.timestamp.$gte = filters.startDate;
    if (filters.endDate) mongoFilter.timestamp.$lte = filters.endDate;
  }

  const [logs, total] = await Promise.all([
    collection
      .find<LogDocument>(mongoFilter)
      .sort({ timestamp: -1 })
      .skip(filters.offset)
      .limit(filters.limit)
      .toArray(),
    collection.countDocuments(mongoFilter),
  ]);
  return { logs, total };
}

export async function getLogById(id: string): Promise<LogDocument | null> {
  const log = await mongoClient
    .db()
    .collection("logs")
    .findOne<LogDocument>({ _id: new ObjectId(id) });

  if (!log) throw new NotFoundError(`Il n'existe aucun log avec l'id ${id}`);

  return log;
}
