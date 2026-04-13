import type { NextFunction, Request, Response } from "express";
import z from "zod";
import { HttpClientError } from "../lib/errors.ts";

export function globalErrorHandler(
  error: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction,
) {
  const stackTraceObject = { stack: error.stack };

  // 1) Gérer les erreurs de validation Zod -> 400 (note : techniquement il faudrait 422, mais on trouve très souvent 400)
  if (error instanceof z.ZodError) {
    console.log("ZodError", error);

    return res.status(400).json({
      status: 400,
      error: z.prettifyError(error),
      ...stackTraceObject,
    });
  }

  if (error instanceof HttpClientError) {
    console.log("HttpClientError", error); // Niveau info pour la traçabilité

    return res.status(error.status).json({
      status: error.status,
      error: error.message,
      ...stackTraceObject,
    });
  }

  // Si l'erreur arrive à ce stade, il faut la logger avec un niveau approprié
  console.log("Internal server error", error);

  res.status(500).json({
    error: "Internal server error",
    status: 500,
    ...stackTraceObject,
  });
}
