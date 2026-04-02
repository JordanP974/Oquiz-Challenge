import cors from "cors";
import express, { type NextFunction } from "express";
import { router as apiRouter } from "./routers/index.router.ts";
import { config } from "../config.ts";
import { globalErrorHandler } from "./middlewares/global-error-handler.ts";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.ts";

// Créer une app Express
export const app = express();

// Autoriser les requêtes cross-origin
app.use(cors({ origin: config.allowedOrigins }));

// Body parser pour récupérer les body "application/json" dans req.body
app.use(express.json());

// Brancher le routeur de l'API
app.use("/api", apiRouter);

// Intercepter favicon
app.get("/favicon.ico", (req, res) => {
  res.status(204).end(); // No Content
});

// Not found middleware
app.use(notFoundMiddleware);

// Global error middleware
app.use(globalErrorHandler);