import { Router } from "express";
import * as levelsController from "../controllers/levels.controller.ts";
import { checkRoles } from "../middlewares/access-control.middleware.ts";

export const router = Router();

router.get(
  "/levels",
  checkRoles(["member", "author", "admin"]),
  levelsController.getAllLevels,
);

router.get(
  "/levels/:id",
  checkRoles(["member", "author", "admin"]),
  levelsController.getOneLevel,
);

router.post("/levels", checkRoles(["admin"]), levelsController.createLevel);

router.patch(
  "/levels/:id",
  checkRoles(["admin"]),
  levelsController.updateLevel,
);

router.delete(
  "/levels/:id",
  checkRoles(["admin"]),
  levelsController.deleteLevel,
);
