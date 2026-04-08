import { Router } from "express";
import * as authController from "../controllers/auth.controller.ts";
import { checkRoles } from "../middlewares/access-control.middleware.ts";

export const router = Router();

router.post("/auth/register", authController.registerUser);
router.post("/auth/login", authController.loginUser);
router.get(
  "/auth/logout",
  checkRoles(["member", "author", "admin"]),
  authController.logoutUser,
);
router.post("/auth/refresh", authController.refreshTokens);
router.get(
  "/auth/me",
  checkRoles(["member", "author", "admin"]),
  authController.getAuthenticatedUser,
);
