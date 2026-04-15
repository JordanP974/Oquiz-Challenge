import { Router } from "express";
import {
  createLog,
  createMultipleLogs,
  getLogs,
  getLogById,
  getLogStats,
} from "../controllers/logs.controller.ts";

export const router = Router();

// Création de logs
router.post("/logs", createLog);
router.post("/logs/batch", createMultipleLogs);

// Récupération de logs
router.get("/logs", getLogs);
router.get("/logs/stats", getLogStats);
router.get("/logs/:id", getLogById);
