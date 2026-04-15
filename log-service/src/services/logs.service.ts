import { mongoClient } from "../lib/db.ts";
import { ObjectId } from "mongodb";
import type {
  CreateLogRequest,
  LogLevel,
  LogFiltersRequest,
  LogStatsFiltersRequest,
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

export interface LogStats {
  totalLogs: number;
  logsByLevel: Record<string, number>;
  logsByService: Record<string, number>;
  logsByEnvironment: Record<string, number>;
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

export async function getLogStats(
  filters: LogStatsFiltersRequest,
): Promise<LogStats> {
  const collection = mongoClient.db().collection("logs");
  const { startDate, endDate, ...activeFilters } = filters;
  const mongoFilter: any = { ...activeFilters };
  if (startDate || endDate) {
    mongoFilter.timestamp = {};
    if (startDate) mongoFilter.timestamp.$gte = startDate;
    if (endDate) mongoFilter.timestamp.$lte = endDate;
  }

  const [totalLogs, logsByLevel, logsByService, logsByEnvironment] =
    await Promise.all([
      // total des logs
      collection.countDocuments(mongoFilter),
      // répartition par niveau
      collection
        .aggregate([
          { $match: mongoFilter },
          { $group: { _id: "$level", count: { $sum: 1 } } },
        ])
        .toArray(),
      // répartition par service
      collection
        .aggregate([
          { $match: mongoFilter },
          { $group: { _id: "$service", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ])
        .toArray(),
      // répartition par environement
      collection
        .aggregate([
          { $match: mongoFilter },
          { $group: { _id: "$environment", count: { $sum: 1 } } },
        ])
        .toArray(),
    ]);

  const stats: LogStats = {
    totalLogs,
    logsByLevel: logsByLevel.reduce((acc, value) => {
      acc[value._id] = value.count;
      return acc;
    }, {}),
    logsByService: logsByService.reduce((acc, value) => {
      acc[value._id] = value.count;
      return acc;
    }, {}),
    logsByEnvironment: logsByEnvironment.reduce((acc, value) => {
      acc[value._id] = value.count;
      return acc;
    }, {}),
  };

  return stats;
}
