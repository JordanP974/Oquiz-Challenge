import { Router, type Request, type Response } from "express";
import { router as usersRouter } from "./users.router.ts";
import { router as levelsRouter } from "./levels.router.ts";
import { router as authRouter } from "./auth.router.ts";
import { router as quizzesRouter } from "./quizzes.router.ts";
import { router as questionsRouter } from "./questions.router.ts";
import { router as choicesRouter } from "./choices.router.ts";
import { router as tagsRouter } from "./tags.router.ts";
import { router as filesRouter } from "./files.router.ts";

export const router = Router();

router.get("/error", (req: Request, res: Response) => {
  throw new Error("je suis une vilaine erreur");
});

router.use(authRouter);
router.use(usersRouter);
router.use(levelsRouter);
router.use(quizzesRouter);
router.use(questionsRouter);
router.use(choicesRouter);
router.use(tagsRouter);
router.use(filesRouter);
