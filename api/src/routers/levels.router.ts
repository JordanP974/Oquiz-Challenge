import { Router } from "express";
import * as levelsController from "../controllers/levels.controller.ts"

export const router = Router();

/* 
| Verbe  | Chemin        | Request  | Response                       | Description         | Notes                                       | Pages |
| ------ | ------------- | -------- | ------------------------------ | ------------------- | ------------------------------------------- | ----- |
| GET    | `/levels`     | -        | `Array<{level, nb_questions}>` | Liste des niveaux   |                                             | Jouer |
| GET    | `/levels/:id` | -        | `{level, question_ids[]}`      | Infos d’un niveau   |                                             | Jouer |
| POST   | `/levels`     | `{name}` | -                              | Créer un niveau     | S'assurer que le nom est unique             | Admin |
| PATCH  | `/levels/:id` | `{name}` | -                              | Modifier un niveau  | S'assurer que le nom est unique             | Admin |
| DELETE | `/levels/:id` | -        | -                              | Supprimer un niveau | Uniquement s’il n’est lié à aucune question | Admin | 
*/


router.get("/levels", levelsController.getAllLevels);
router.get("/levels/:id", levelsController.getOneLevel);
router.post("/levels", levelsController.createLevel);