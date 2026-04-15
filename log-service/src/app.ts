import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { router } from "./routers/index.router.ts";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.ts";
import { globalErrorHandler } from "./middlewares/global-error-handler.ts";

export const app = express();

app.use(express.json());

// app.use((req: Request, res: Response, next: NextFunction) => {
//   console.log("--- requête reçue---");
//   console.log(JSON.stringify(req.body));
//   next();
// });

app.use("/api", router);
app.use(notFoundMiddleware);
app.use(globalErrorHandler);
