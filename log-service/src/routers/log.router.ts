import { Router } from "express";
import {
  createLog,
  getLogs,
  getLogById,
} from "../controllers/logs.controller.ts";

export const router = Router();

// Création de logs
router.post("/logs", createLog);

// Récupération de logs
router.get("/logs", getLogs);
router.get("/logs/:id", getLogById);
