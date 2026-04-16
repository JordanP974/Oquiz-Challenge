import { Router } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { config } from "../../config.ts";

export const router = Router();

const fileServiceProxyMiddleware = createProxyMiddleware({
  target: `http://${config.fileServiceHost}:${config.fileServicePort}/api/files`,
});

router.use("/files", fileServiceProxyMiddleware);
