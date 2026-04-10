import { Router } from "express";
import * as questionsController from "../controllers/questions.controller.ts";
import { checkRoles } from "../middlewares/access-control.middleware.ts";

export const router = Router();

/**
 * @openapi
 * /questions/{id}:
 *   patch:
 *     summary: Modifier une question
 *     tags: [Questions]
 *     description: Un auteur ne peut modifier que les questions de ses propres quiz.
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
 *               anecdote:
 *                 type: string
 *               wikiLink:
 *                 type: string
 *                 format: uri
 *               levelId:
 *                 type: integer
 *                 minimum: 1
 *     responses:
 *       200:
 *         description: Question mise à jour
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Question'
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
 *         description: Question ou niveau introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch(
  "/questions/:id",
  checkRoles(["author", "admin"]),
  questionsController.updateQuestion,
);

/**
 * @openapi
 * /questions/{id}:
 *   delete:
 *     summary: Supprimer une question
 *     tags: [Questions]
 *     description: Un auteur ne peut supprimer que les questions de ses propres quiz.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Question supprimée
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
 *         description: Question introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  "/questions/:id",
  checkRoles(["author", "admin"]),
  questionsController.deleteQuestion,
);

/**
 * @openapi
 * /questions/{id}/choices:
 *   post:
 *     summary: Ajouter un choix à une question
 *     tags: [Choices]
 *     description: Un auteur ne peut ajouter des choix qu'aux questions de ses propres quiz.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la question
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [description]
 *             properties:
 *               description:
 *                 type: string
 *                 minLength: 1
 *               isValid:
 *                 type: boolean
 *                 default: false
 *     responses:
 *       201:
 *         description: Choix créé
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
 *         description: Question introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/questions/:id/choices",
  checkRoles(["author", "admin"]),
  questionsController.createChoice,
);
