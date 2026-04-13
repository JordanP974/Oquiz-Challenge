import express from "express";
import { router } from "./routers/index.router.ts";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.ts";
import { globalErrorHandler } from "./middlewares/global-error-handler.ts";

export const app = express();

app.use(express.json());
app.use("/api", router);
app.use(notFoundMiddleware);
app.use(globalErrorHandler);
