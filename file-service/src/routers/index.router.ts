import { Router } from 'express';
import { router as uploadRouter } from "./upload.router.js";

export const router = Router();

router.use(uploadRouter);

