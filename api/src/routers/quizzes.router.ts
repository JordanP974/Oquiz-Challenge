import { Router } from "express";
import * as quizzesController from "../controllers/quizzes.controller.ts";
import * as questionsController from "../controllers/questions.controller.ts";
import { checkRoles } from "../middlewares/access-control.middleware.ts";

export const router = Router();

/**
 * @openapi
 * /quizzes/recent:
 *   get:
 *     summary: Récupérer les 10 derniers quiz
 *     tags: [Quizzes]
 *     security: []
 *     responses:
 *       200:
 *         description: Liste des quiz les plus récents
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Quiz'
 */
// Route publique avant /:id pour éviter le conflit de paramètre
router.get("/quizzes/recent", quizzesController.getRecentQuizzes);

/**
 * @openapi
 * /quizzes:
 *   get:
 *     summary: Lister tous les quiz
 *     tags: [Quizzes]
 *     responses:
 *       200:
 *         description: Liste de tous les quiz
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Quiz'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/quizzes",
  checkRoles(["member", "author", "admin"]),
  quizzesController.getAllQuizzes,
);

/**
 * @openapi
 * /quizzes/{id}:
 *   get:
 *     summary: Récupérer un quiz
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Quiz trouvé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quiz'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Quiz introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/quizzes/:id",
  checkRoles(["member", "author", "admin"]),
  quizzesController.getOneQuiz,
);

/**
 * @openapi
 * /quizzes/{id}/questions:
 *   get:
 *     summary: Récupérer les questions d'un quiz
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Liste des questions avec leurs choix et leur niveau
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Question'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Quiz introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/quizzes/:id/questions",
  checkRoles(["member", "author", "admin"]),
  quizzesController.getQuizQuestions,
);

/**
 * @openapi
 * /quizzes:
 *   post:
 *     summary: Créer un quiz
 *     tags: [Quizzes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 1
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Quiz créé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quiz'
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
 *         description: Accès réservé aux auteurs et admins
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/quizzes",
  checkRoles(["author", "admin"]),
  quizzesController.createQuiz,
);

/**
 * @openapi
 * /quizzes/{id}:
 *   patch:
 *     summary: Modifier un quiz
 *     tags: [Quizzes]
 *     description: Un auteur ne peut modifier que ses propres quiz.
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
 *               title:
 *                 type: string
 *                 minLength: 1
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Quiz mis à jour
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quiz'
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
 *         description: Quiz introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch(
  "/quizzes/:id",
  checkRoles(["author", "admin"]),
  quizzesController.updateQuiz,
);

/**
 * @openapi
 * /quizzes/{id}/tags/{tagId}:
 *   put:
 *     summary: Associer un tag à un quiz
 *     tags: [Quizzes]
 *     description: Un auteur ne peut modifier que ses propres quiz.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: tagId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Tag associé
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 quizId:
 *                   type: integer
 *                 tagId:
 *                   type: integer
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
 *         description: Quiz ou tag introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Tag déjà associé à ce quiz
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  "/quizzes/:id/tags/:tagId",
  checkRoles(["author", "admin"]),
  quizzesController.addTagToQuiz,
);

/**
 * @openapi
 * /quizzes/{id}/tags/{tagId}:
 *   delete:
 *     summary: Retirer un tag d'un quiz
 *     tags: [Quizzes]
 *     description: Un auteur ne peut modifier que ses propres quiz.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: tagId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Tag retiré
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
 *         description: Quiz, tag ou association introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  "/quizzes/:id/tags/:tagId",
  checkRoles(["author", "admin"]),
  quizzesController.removeTagFromQuiz,
);

/**
 * @openapi
 * /quizzes/{id}/questions:
 *   post:
 *     summary: Ajouter une question à un quiz
 *     tags: [Questions]
 *     description: Un auteur ne peut ajouter des questions qu'à ses propres quiz.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID du quiz
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [description, levelId]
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
 *       201:
 *         description: Question créée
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
 *         description: Quiz ou niveau introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/quizzes/:id/questions",
  checkRoles(["author", "admin"]),
  questionsController.createQuestion,
);

/**
 * @openapi
 * /quizzes/{id}/attempts:
 *   post:
 *     summary: Enregistrer une tentative
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userScore, maxPossibleScore]
 *             properties:
 *               userScore:
 *                 type: integer
 *                 minimum: 0
 *               maxPossibleScore:
 *                 type: integer
 *                 minimum: 0
 *     responses:
 *       201:
 *         description: Tentative enregistrée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Attempt'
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
 *       404:
 *         description: Quiz introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/quizzes/:id/attempts",
  checkRoles(["member", "author", "admin"]),
  quizzesController.createAttempt,
);

/**
 * @openapi
 * /quizzes/{id}/attempts:
 *   get:
 *     summary: Lister les tentatives d'un quiz
 *     tags: [Quizzes]
 *     description: Un auteur ne peut consulter que les tentatives de ses propres quiz.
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
 *         description: Accès refusé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Quiz introuvable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/quizzes/:id/attempts",
  checkRoles(["author", "admin"]),
  quizzesController.getQuizAttempts,
);
