import { z } from "zod";

export const LogLevelSchema = z.enum([
  "error",
  "warn",
  "info",
  "http",
  "verbose",
  "debug",
  "silly",
]);

export const CreateLogSchema = z.looseObject({
  level: LogLevelSchema,
  message: z
    .string()
    .min(1, "Le message est requis")
    .max(10000, "Message trop long"),
  service: z.string().min(1, "Le nom du service est requis").max(100),
  version: z.string().max(50).optional(),
  environment: z.string().max(50).default("development"),
  userId: z.string().max(100).optional(),
  requestId: z.string().max(100).optional(),
  sessionId: z.string().max(100).optional(),
  hostname: z.string().max(255).optional(),
  ip: z.string().optional(),
  userAgent: z.string().max(1000).optional(),
  stackTrace: z.string().max(50000).optional(),
  timestamp: z.coerce.date().default(new Date()),
});

export const CreateMultipleLogsSchema = z.object({
  logs: z
    .array(CreateLogSchema)
    .min(1)
    .max(1000, "Maximum 1000 logs par batch"),
});

export const LogFiltersSchema = z.object({
  service: z.string().optional(),
  level: LogLevelSchema.optional(),
  environment: z.string().optional(),
  userId: z.string().optional(),
  requestId: z.string().optional(),
  sessionId: z.string().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  limit: z.coerce.number().min(1).max(1000).default(100),
  offset: z.coerce.number().min(0).default(0),
});

export const LogStatsFiltersSchema = z.object({
  service: z.string().optional(),
  environment: z.string().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

export type CreateLogRequest = z.infer<typeof CreateLogSchema>;
export type InputCreateLogRequest = z.input<typeof CreateLogSchema>;
export type CreateMultipleLogsRequest = z.infer<
  typeof CreateMultipleLogsSchema
>;
export type LogFiltersRequest = z.infer<typeof LogFiltersSchema>;
export type LogStatsFiltersRequest = z.infer<typeof LogStatsFiltersSchema>;
