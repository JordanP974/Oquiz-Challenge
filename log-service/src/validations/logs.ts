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

export type CreateLogRequest = z.infer<typeof CreateLogSchema>;
export type InputCreateLogRequest = z.input<typeof CreateLogSchema>;
export type LogLevel = z.infer<typeof LogLevelSchema>;
