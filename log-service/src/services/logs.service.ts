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
  const collection = mongoClient.db().collection("logs");
  const { limit, offset, startDate, endDate, ...activeFilters } = filters;
  const mongoFilter: any = { ...activeFilters };

  if (startDate || endDate) {
    mongoFilter.timestamp = {};
    if (startDate) mongoFilter.timestamp.$gte = startDate;
    if (endDate) mongoFilter.timestamp.$lte = endDate;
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
