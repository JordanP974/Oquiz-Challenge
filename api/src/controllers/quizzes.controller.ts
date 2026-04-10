import type { Request, Response } from "express";
import z from "zod";
import { prisma } from "../models/index.ts";
import { ConflictError, ForbiddenError, NotFoundError } from "../lib/errors.ts";
import { parseIdFromParams } from "./utils.ts";

const authorSelect = {
  id: true,
  firstname: true,
  lastname: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

export async function getAllQuizzes(req: Request, res: Response) {
  const quizzes = await prisma.quiz.findMany({
    include: {
      author: { select: authorSelect },
      tags: { include: { tag: true } },
    },
  });
  res.json(quizzes);
}

export async function getRecentQuizzes(req: Request, res: Response) {
  const quizzes = await prisma.quiz.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      author: { select: authorSelect },
      tags: { include: { tag: true } },
    },
  });
  res.json(quizzes);
}

export async function getOneQuiz(req: Request, res: Response) {
  const quizId = await parseIdFromParams(req.params.id);
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      author: { select: authorSelect },
      tags: { include: { tag: true } },
    },
  });
  if (!quiz) throw new NotFoundError("Quiz not found");
  res.json(quiz);
}

export async function getQuizQuestions(req: Request, res: Response) {
  const quizId = await parseIdFromParams(req.params.id);
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) throw new NotFoundError("Quiz not found");

  const questions = await prisma.question.findMany({
    where: { quizId },
    include: { choices: true, level: true },
  });
  res.json(questions);
}

export async function createQuiz(req: Request, res: Response) {
  const schema = z.object({
    title: z.string().min(1),
    description: z.string().optional(),
  });
  const data = await schema.parseAsync(req.body);
  const quiz = await prisma.quiz.create({
    data: { ...data, authorId: req.user.id },
  });
  res.status(201).json(quiz);
}

export async function updateQuiz(req: Request, res: Response) {
  const quizId = await parseIdFromParams(req.params.id);
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) throw new NotFoundError("Quiz not found");

  if (req.user.role === "author" && quiz.authorId !== req.user.id) {
    throw new ForbiddenError("You can only update your own quizzes");
  }

  const schema = z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
  });
  const data = await schema.parseAsync(req.body);
  const updatedQuiz = await prisma.quiz.update({ where: { id: quizId }, data });
  res.json(updatedQuiz);
}

export async function addTagToQuiz(req: Request, res: Response) {
  const quizId = await parseIdFromParams(req.params.id);
  const tagId = await parseIdFromParams(req.params.tagId);

  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) throw new NotFoundError("Quiz not found");

  if (req.user.role === "author" && quiz.authorId !== req.user.id) {
    throw new ForbiddenError("You can only update your own quizzes");
  }

  const tag = await prisma.tag.findUnique({ where: { id: tagId } });
  if (!tag) throw new NotFoundError("Tag not found");

  const existing = await prisma.quizHasTag.findUnique({
    where: { quizId_tagId: { quizId, tagId } },
  });
  if (existing) throw new ConflictError("Tag already added to this quiz");

  await prisma.quizHasTag.create({ data: { quizId, tagId } });
  res.status(201).json({ quizId, tagId });
}

export async function removeTagFromQuiz(req: Request, res: Response) {
  const quizId = await parseIdFromParams(req.params.id);
  const tagId = await parseIdFromParams(req.params.tagId);

  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) throw new NotFoundError("Quiz not found");

  if (req.user.role === "author" && quiz.authorId !== req.user.id) {
    throw new ForbiddenError("You can only update your own quizzes");
  }

  const existing = await prisma.quizHasTag.findUnique({
    where: { quizId_tagId: { quizId, tagId } },
  });
  if (!existing) throw new NotFoundError("Tag not associated with this quiz");

  await prisma.quizHasTag.delete({ where: { quizId_tagId: { quizId, tagId } } });
  res.status(204).end();
}

export async function createAttempt(req: Request, res: Response) {
  const quizId = await parseIdFromParams(req.params.id);
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) throw new NotFoundError("Quiz not found");

  const schema = z.object({
    userScore: z.number().int().min(0),
    maxPossibleScore: z.number().int().min(0),
  });
  const data = await schema.parseAsync(req.body);

  const attempt = await prisma.attempt.create({
    data: { ...data, userId: req.user.id, quizId },
  });
  res.status(201).json(attempt);
}

export async function getQuizAttempts(req: Request, res: Response) {
  const quizId = await parseIdFromParams(req.params.id);
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) throw new NotFoundError("Quiz not found");

  if (req.user.role === "author" && quiz.authorId !== req.user.id) {
    throw new ForbiddenError("You can only view attempts for your own quizzes");
  }

  const attempts = await prisma.attempt.findMany({ where: { quizId } });
  res.json(attempts);
}
