import express from "express";
import { router } from "./routers/index.router.js";

const app = express();

app.use("/api", router);

export default app;
