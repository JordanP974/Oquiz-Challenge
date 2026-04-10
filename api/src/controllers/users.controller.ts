import type { Request, Response } from "express";
import { prisma } from "../models/index.ts";
import z from "zod";
import { ForbiddenError, NotFoundError } from "../lib/errors.ts";
import { parseIdFromParams } from "./utils.ts";

export async function getAllUsers(req: Request, res: Response) {
  // Query param : ?limit=5
  const { success, data } = await z.coerce
    .number()
    .safeParseAsync(req.query.limit); // { success: true, data: 1 }   |   { success: false, error: ... }
  const limit = success ? data : null;

  // Appel la BDD
  const users = await prisma.user.findMany({
    omit: { password: true },
    ...(limit ? { take: limit } : {}), // Sucre syntaxique
  });

  // Réponse au client
  res.json(users);
}

export async function getUserProfile(req: Request, res: Response) {
  const userId = await parseIdFromParams(req.params.id);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    omit: { password: true },
  });
  if (!user) throw new NotFoundError("User not found");
  res.json(user);
}

export async function getUserAttempts(req: Request, res: Response) {
  const userId = await parseIdFromParams(req.params.id);
  const { id: requesterId, role } = req.user;

  // Un membre ne peut voir que ses propres tentatives
  if (role === "member" && userId !== requesterId) {
    throw new ForbiddenError("You can only view your own attempts");
  }

  // Un auteur voit uniquement les tentatives sur ses propres quiz
  const where =
    role === "author"
      ? { userId, quiz: { authorId: requesterId } }
      : { userId };

  const attempts = await prisma.attempt.findMany({
    where,
    include: {
      quiz: { select: { id: true, title: true, authorId: true } },
    },
  });
  res.json(attempts);
}
