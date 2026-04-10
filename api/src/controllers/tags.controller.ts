import type { Request, Response } from "express";
import z from "zod";
import { prisma } from "../models/index.ts";
import { NotFoundError } from "../lib/errors.ts";
import { parseIdFromParams } from "./utils.ts";

export async function getAllTags(req: Request, res: Response) {
  const tags = await prisma.tag.findMany({
    include: { parentTag: true },
  });
  res.json(tags);
}

export async function getOneTag(req: Request, res: Response) {
  const tagId = await parseIdFromParams(req.params.id);
  const tag = await prisma.tag.findUnique({
    where: { id: tagId },
    include: { parentTag: true, children: true },
  });
  if (!tag) throw new NotFoundError("Tag not found");
  res.json(tag);
}

export async function createTag(req: Request, res: Response) {
  const schema = z.object({
    name: z.string().min(1),
    color: z.string().optional(),
    parentTagId: z.number().int().min(1).optional(),
  });
  const data = await schema.parseAsync(req.body);

  if (data.parentTagId) {
    const parent = await prisma.tag.findUnique({ where: { id: data.parentTagId } });
    if (!parent) throw new NotFoundError("Parent tag not found");
  }

  const tag = await prisma.tag.create({ data });
  res.status(201).json(tag);
}

export async function updateTag(req: Request, res: Response) {
  const tagId = await parseIdFromParams(req.params.id);
  const tag = await prisma.tag.findUnique({ where: { id: tagId } });
  if (!tag) throw new NotFoundError("Tag not found");

  const schema = z.object({
    name: z.string().min(1).optional(),
    color: z.string().optional(),
    // null pour retirer le parent
    parentTagId: z.number().int().min(1).nullable().optional(),
  });
  const data = await schema.parseAsync(req.body);

  const updatedTag = await prisma.tag.update({ where: { id: tagId }, data });
  res.json(updatedTag);
}

export async function deleteTag(req: Request, res: Response) {
  const tagId = await parseIdFromParams(req.params.id);
  const tag = await prisma.tag.findUnique({ where: { id: tagId } });
  if (!tag) throw new NotFoundError("Tag not found");

  await prisma.tag.delete({ where: { id: tagId } });
  res.status(204).end();
}
