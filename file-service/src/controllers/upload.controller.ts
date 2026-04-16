import type { Request, Response } from "express";
import { formParser, uploadDir } from "../lib/upload.ts";
import { prisma } from "../models/index.ts";
import z from "zod";
import path from "node:path";
import { existsSync } from "node:fs";
import sharp from "sharp";

const idParamsSchema = z.object({
  id: z.coerce.number().positive().int(),
});

const queryParamsGetFileSchema = z.object({
  resize: z
    .string()
    .regex(/^[0-9]+x\d+$/)
    .transform(value => {
      const [width, height] = value.split("x").map(Number); // idem val => Number (val)
      return { width, height };
    })
    .optional(),
  quality: z.coerce.number().min(1).max(100).optional(),
  rotate: z.coerce.number().min(-180).max(180).optional(),
  blur: z.coerce.number().min(1).max(100).optional(),
  format: z.enum(["webp", "jpg", "png", "jpeg"]).optional(),
  negate: z
    .enum(["true", "false"])
    .transform(value => value === "true")
    .optional(),
  tint: z
    .string()
    .regex(/^[0-9A-Fa-f]{3,6}$/)
    .optional(),
  crop: z
    .string()
    .regex(/^\d+,\d+,\d+,\d+$/)
    .transform(value => {
      const [left, top, width, height] = value.split(",").map(Number);
      return {
        left,
        top,
        width,
        height,
      };
    })
    .optional(),
});

export async function uploadFile(req: Request, res: Response): Promise<void> {
  const [, files] = await formParser.parse(req);
  const filesToSave = Object.entries(files).flatMap(
    ([key, files]) => files || [],
  );

  const filesCreated = await prisma.file.createManyAndReturn({
    data: filesToSave.map(file => ({
      size: file.size,
      newFilename: file.newFilename,
      originalFilename: file.originalFilename || "",
      mimetype: file.mimetype || "",
    })),
  });

  res.json({ data: filesCreated });
}

export async function getFile(req: Request, res: Response): Promise<void> {
  const { id } = idParamsSchema.parse(req.params);
  const queryParams = queryParamsGetFileSchema.parse(req.query);

  const file = await prisma.file.findUnique({ where: { id } });
  if (!file) {
    res.status(404).json({ error: "File not found" });
    return;
  }

  const filePath = path.join(uploadDir, file.newFilename);
  if (!existsSync(filePath)) {
    res.status(404).json({ error: "File not found on disk" });
    return;
  }

  if (
    !file.mimetype.startsWith("image/") ||
    Object.keys(queryParams).length === 0
  ) {
    res.sendFile(filePath);
    return;
  }

  const image = sharp(filePath);

  if (queryParams.resize) {
    image.resize(queryParams.resize.width, queryParams.resize.height);
  }

  if (queryParams.quality) {
    const format = file.mimetype.split("/")[1];
    image.toFormat(format as keyof sharp.FormatEnum, {
      quality: queryParams.quality,
    });
  }

  if (queryParams.rotate) {
    image.rotate(queryParams.rotate);
  }

  if (queryParams.blur) {
    image.blur(queryParams.blur);
  }

  if (queryParams.format) {
    image.toFormat(queryParams.format);
  }

  if (queryParams.negate) {
    image.negate();
  }

  if (queryParams.tint) {
    image.tint(`#${queryParams.tint}`);
  }

  if (queryParams.crop) {
    image.extract(queryParams.crop);
  }

  const buffer = await image.toBuffer();

  res.setHeader(
    "Content-type",
    queryParams.format ? `image/${queryParams.format}` : file.mimetype,
  );
  res.setHeader("Content-Length", buffer.length.toString());

  res.send(buffer);
}
