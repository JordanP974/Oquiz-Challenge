import { Router } from "express";
import * as usersController from "../controllers/users.controller.ts";
import { checkRoles } from "../middlewares/access-control.middleware.ts";

export const router = Router();

/**
 * @openapi
 * /users:
 *   get:
 *     summary: Lister tous les utilisateurs
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Nombre maximum de résultats
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Accès réservé aux admins
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/users", checkRoles(["admin"]), usersController.getAllUsers);

/**
 * @openapi
 * /users/{id}/profile:
 *   get:
 *     summary: Récupérer le profil d'un utilisateur
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Profil de l'utilisateur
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
 *       404:
 *         description: Utilisateur introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/users/:id/profile",
  checkRoles(["member", "author", "admin"]),
  usersController.getUserProfile,
);

/**
 * @openapi
 * /users/{id}/attempts:
 *   get:
 *     summary: Lister les tentatives d'un utilisateur
 *     tags: [Users]
 *     description: |
 *       Un membre ne peut voir que ses propres tentatives.
 *       Un auteur ne voit que les tentatives sur ses propres quiz.
 *       Un admin voit toutes les tentatives.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Liste des tentatives
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Attempt'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Accès refusé (tentatives d'un autre utilisateur)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/users/:id/attempts",
  checkRoles(["member", "author", "admin"]),
  usersController.getUserAttempts,
);
