import { Router } from "express";
import { uploadFile, getFile } from "../controllers/upload.controller.ts";

export const router = Router();

router.post("/files", uploadFile);
router.get("/files/:id", getFile);
