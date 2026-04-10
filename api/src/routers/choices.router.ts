import { Router } from "express";
import * as choicesController from "../controllers/choices.controller.ts";
import { checkRoles } from "../middlewares/access-control.middleware.ts";

export const router = Router();

/**
 * @openapi
 * /choices/{id}:
 *   patch:
 *     summary: Modifier un choix
 *     tags: [Choices]
 *     description: Un auteur ne peut modifier que les choix des questions de ses propres quiz.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               description:
 *                 type: string
 *                 minLength: 1
 *               isValid:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Choix mis à jour
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Choice'
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Accès refusé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Choix introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch(
  "/choices/:id",
  checkRoles(["author", "admin"]),
  choicesController.updateChoice,
);

/**
 * @openapi
 * /choices/{id}:
 *   delete:
 *     summary: Supprimer un choix
 *     tags: [Choices]
 *     description: Un auteur ne peut supprimer que les choix des questions de ses propres quiz.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Choix supprimé
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Accès refusé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Choix introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  "/choices/:id",
  checkRoles(["author", "admin"]),
  choicesController.deleteChoice,
);
