import { Router } from "express";
import * as authController from "../controllers/auth.controller.ts";
import { checkRoles } from "../middlewares/access-control.middleware.ts";
import {
  registerRateLimiter,
  loginRateLimiter,
  refreshRateLimiter,
} from "../middlewares/rate-limit.middleware.ts";

export const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Créer un compte utilisateur
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstname, lastname, email, password, confirm]
 *             properties:
 *               firstname:
 *                 type: string
 *                 minLength: 2
 *               lastname:
 *                 type: string
 *                 minLength: 2
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 12
 *                 maxLength: 100
 *                 description: Doit contenir au moins une minuscule, une majuscule et un chiffre
 *               confirm:
 *                 type: string
 *     responses:
 *       201:
 *         description: Compte créé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Email déjà utilisé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       429:
 *         description: Trop de tentatives (rate limit)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/auth/register", registerRateLimiter, authController.registerUser);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Connexion
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Tokens d'authentification (aussi définis en cookies)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TokenPair'
 *       401:
 *         description: Identifiants incorrects
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       429:
 *         description: Trop de tentatives (rate limit)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/auth/login", loginRateLimiter, authController.loginUser);

/**
 * @openapi
 * /auth/logout:
 *   get:
 *     summary: Déconnexion
 *     tags: [Auth]
 *     responses:
 *       204:
 *         description: Déconnecté avec succès
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/auth/logout",
  checkRoles(["member", "author", "admin"]),
  authController.logoutUser,
);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     summary: Rafraîchir les tokens
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Token de refresh (optionnel si transmis via cookie)
 *     responses:
 *       200:
 *         description: Nouveaux tokens
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TokenPair'
 *       401:
 *         description: Refresh token absent, invalide ou expiré
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       429:
 *         description: Trop de tentatives (rate limit)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/auth/refresh", refreshRateLimiter, authController.refreshTokens);

/**
 * @openapi
 * /auth/me:
 *   get:
 *     summary: Récupérer l'utilisateur actuellement connecté
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Profil de l'utilisateur authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/auth/me",
  checkRoles(["member", "author", "admin"]),
  authController.getAuthenticatedUser,
);
