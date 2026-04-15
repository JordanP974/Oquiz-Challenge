import { Router } from "express";
import { uploadFile } from "../controllers/upload.controller.ts";

export const router = Router();

router.post("/files", uploadFile);
