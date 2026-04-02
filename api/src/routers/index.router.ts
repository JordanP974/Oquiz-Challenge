import { Router } from "express";
import { router as usersRouter } from "./users.router.ts";
import { router as levelsRouter } from "./levels.router.ts";

export const router = Router();

router.use(usersRouter);
router.use(levelsRouter);