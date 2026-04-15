import type { Request, Response } from "express";
import {
  CreateLogSchema,
  CreateMultipleLogSchema,
  LogFilterSchema,
  LogStatsFiltersSchema,
} from "../validations/logs.ts";
import { IdParamSchema } from "../validations/utils.ts";
import { NotFoundError } from "../lib/errors.ts";
import * as logService from "../services/logs.service.ts";

export async function createLog(req: Request, res: Response): Promise<void> {
  const logData = await CreateLogSchema.parseAsync(req.body);

  await logService.createLog(logData);

  res.status(201).json({
    message: "Log créé avec succès",
  });
}

export async function createMultipleLogs(
  req: Request,
  res: Response,
): Promise<void> {
  const { logs } = await CreateMultipleLogSchema.parseAsync(req.body);

  await logService.createMultipleLogs(logs);

  res.status(201).json({
    message: `${logs.length} logs créés avec succès`,
  });
}

export async function getLogs(req: Request, res: Response): Promise<void> {
  const filters = await LogFilterSchema.parseAsync(req.query);

  console.log(filters);

  const { logs, total } = await logService.getLogs(filters);

  res.json({
    data: logs,
    pagination: {
      total,
      limit: filters.limit,
      offset: filters.offset,
      hasNext: filters.offset + filters.limit < total,
      hasPrevious: filters.offset > 0,
    },
  });
}

export async function getLogById(req: Request, res: Response): Promise<void> {
  const { id } = IdParamSchema.parse(req.params);

  const log = await logService.getLogById(id);

  if (!log) {
    throw new NotFoundError(`Log avec ID ${id} non trouvé`);
  }

  res.json({
    data: log,
  });
}

export async function getLogStats(req: Request, res: Response): Promise<void> {
  const filters = await LogStatsFiltersSchema.parseAsync(req.query);
  const stats = await logService.getLogStats(filters);

  res.json({ data: stats });
}
