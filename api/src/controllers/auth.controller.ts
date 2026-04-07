import argon2 from "argon2";
import type { Request, Response } from "express";
import { prisma } from "../models/index.ts";
import type { User } from "../models/index.ts";
import z from "zod";
import { ConflictError } from "../lib/errors.ts";

export async function registerUser(req: Request, res: Response) {
  const registerUserBodySchema = z
    .object({
      firstname: z.string().min(2),
      lastname: z.string().min(2),
      email: z.email(),
      password: z
        .string()
        .min(12)
        .max(100)
        .regex(/[a-z]/, "Password must contain at least one lowercase caracter")
        .regex(/[A-Z]/, "Password must contain at least one uppercase caracter")
        .regex(/[0-9]/, "Password must contain at least one number"),
      confirm: z.string(),
    })
    // https://v3.zod.dev/?id=refine
    .refine(data => data.password === data.confirm, {
      message: "Passwords don't match",
      path: ["confirm"], // l'erreur sera attachée à ce champ
    });

  const { firstname, lastname, email, password } =
    await registerUserBodySchema.parseAsync(req.body);

  const existingUser = await prisma.user.findFirst({ where: { email } });
  if (existingUser) {
    throw new ConflictError("Email already used");
  }

  const passwordHash = await argon2.hash(password);

  const user = await prisma.user.create({
    data: {
      firstname,
      lastname,
      email,
      password: passwordHash,
    },
  });

  res.status(201).json({
    id: user.id,
    firstname: user.firstname,
    lastname: user.lastname,
    email: user.email,
    created_at: user.created_at,
    updated_at: user.updated_at,
  });
}
