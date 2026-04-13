import { z } from 'zod'
import { ObjectId } from 'mongodb'

/**
 * Schéma pour les paramètres d'ID (string pour cuid)
 */
export const IdParamSchema = z.object({
  id: z.string().min(1, 'L\'ID doit être une chaîne non vide').refine((id) => ObjectId.isValid(id), {
    message: 'L\'ID doit être un ObjectId valide'
  })
})

/**
 * Schéma pour les paramètres de requestId
 */
export const RequestIdParamSchema = z.object({
  requestId: z.string().min(1, 'Le requestId doit être une chaîne non vide')
})
