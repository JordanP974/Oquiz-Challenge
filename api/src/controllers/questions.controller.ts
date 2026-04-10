import type { Request, Response } from "express";
import z from "zod";
import { prisma } from "../models/index.ts";
import { ForbiddenError, NotFoundError } from "../lib/errors.ts";
import { parseIdFromParams } from "./utils.ts";

async function findQuestionWithQuiz(questionId: number) {
  return prisma.question.findUnique({
    where: { id: questionId },
    include: { quiz: true },
  });
}

export async function createQuestion(req: Request, res: Response) {
  const quizId = await parseIdFromParams(req.params.id);
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) throw new NotFoundError("Quiz not found");

  if (req.user.role === "author" && quiz.authorId !== req.user.id) {
    throw new ForbiddenError("You can only add questions to your own quizzes");
  }

  const schema = z.object({
    description: z.string().min(1),
    anecdote: z.string().optional(),
    wikiLink: z.string().url().optional(),
    levelId: z.number().int().min(1),
  });
  const data = await schema.parseAsync(req.body);

  const level = await prisma.level.findUnique({ where: { id: data.levelId } });
  if (!level) throw new NotFoundError("Level not found");

  const question = await prisma.question.create({
    data: { ...data, quizId },
  });
  res.status(201).json(question);
}

export async function updateQuestion(req: Request, res: Response) {
  const questionId = await parseIdFromParams(req.params.id);
  const question = await findQuestionWithQuiz(questionId);
  if (!question) throw new NotFoundError("Question not found");

  if (req.user.role === "author" && question.quiz.authorId !== req.user.id) {
    throw new ForbiddenError(
      "You can only update questions of your own quizzes",
    );
  }

  const schema = z.object({
    description: z.string().min(1).optional(),
    anecdote: z.string().optional(),
    wikiLink: z.string().url().optional(),
    levelId: z.number().int().min(1).optional(),
  });
  const data = await schema.parseAsync(req.body);

  if (data.levelId) {
    const level = await prisma.level.findUnique({ where: { id: data.levelId } });
    if (!level) throw new NotFoundError("Level not found");
  }

  const updatedQuestion = await prisma.question.update({
    where: { id: questionId },
    data,
  });
  res.json(updatedQuestion);
}

export async function deleteQuestion(req: Request, res: Response) {
  const questionId = await parseIdFromParams(req.params.id);
  const question = await findQuestionWithQuiz(questionId);
  if (!question) throw new NotFoundError("Question not found");

  if (req.user.role === "author" && question.quiz.authorId !== req.user.id) {
    throw new ForbiddenError(
      "You can only delete questions of your own quizzes",
    );
  }

  await prisma.question.delete({ where: { id: questionId } });
  res.status(204).end();
}

export async function createChoice(req: Request, res: Response) {
  const questionId = await parseIdFromParams(req.params.id);
  const question = await findQuestionWithQuiz(questionId);
  if (!question) throw new NotFoundError("Question not found");

  if (req.user.role === "author" && question.quiz.authorId !== req.user.id) {
    throw new ForbiddenError(
      "You can only add choices to questions of your own quizzes",
    );
  }

  const schema = z.object({
    description: z.string().min(1),
    isValid: z.boolean().optional(),
  });
  const data = await schema.parseAsync(req.body);

  const choice = await prisma.choice.create({
    data: { ...data, questionId },
  });
  res.status(201).json(choice);
}
