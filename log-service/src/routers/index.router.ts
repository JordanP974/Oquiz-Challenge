import { Router } from "express";
import { router as logRouter } from "./log.router.js";

export const router = Router();

router.use(logRouter);
