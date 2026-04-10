import type { Request, Response } from "express";
import z from "zod";
import { prisma } from "../models/index.ts";
import { ForbiddenError, NotFoundError } from "../lib/errors.ts";
import { parseIdFromParams } from "./utils.ts";

async function findChoiceWithQuiz(choiceId: number) {
  return prisma.choice.findUnique({
    where: { id: choiceId },
    include: { question: { include: { quiz: true } } },
  });
}

export async function updateChoice(req: Request, res: Response) {
  const choiceId = await parseIdFromParams(req.params.id);
  const choice = await findChoiceWithQuiz(choiceId);
  if (!choice) throw new NotFoundError("Choice not found");

  if (
    req.user.role === "author" &&
    choice.question.quiz.authorId !== req.user.id
  ) {
    throw new ForbiddenError("You can only update choices of your own quizzes");
  }

  const schema = z.object({
    description: z.string().min(1).optional(),
    isValid: z.boolean().optional(),
  });
  const data = await schema.parseAsync(req.body);

  const updatedChoice = await prisma.choice.update({
    where: { id: choiceId },
    data,
  });
  res.json(updatedChoice);
}

export async function deleteChoice(req: Request, res: Response) {
  const choiceId = await parseIdFromParams(req.params.id);
  const choice = await findChoiceWithQuiz(choiceId);
  if (!choice) throw new NotFoundError("Choice not found");

  if (
    req.user.role === "author" &&
    choice.question.quiz.authorId !== req.user.id
  ) {
    throw new ForbiddenError("You can only delete choices of your own quizzes");
  }

  await prisma.choice.delete({ where: { id: choiceId } });
  res.status(204).end();
}
