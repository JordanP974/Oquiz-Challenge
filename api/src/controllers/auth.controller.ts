import argon2 from "argon2";
import type { Request, Response } from "express";
import { prisma } from "../models/index.ts";
import type { User } from "../models/index.ts";
import z from "zod";
import { ConflictError, UnauthorizedError } from "../lib/errors.ts";
import { generateAuthTokens } from "../lib/tokens.ts";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "../../config.ts";

interface Token {
  token: string;
  type: string;
  expiresInMS: number;
}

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

export async function loginUser(req: Request, res: Response) {
  const loginUserBodySchema = z.object({
    email: z.email(),
    password: z.string(),
  });

  const { email, password } = await loginUserBodySchema.parseAsync(req.body);

  const user = await prisma.user.findFirst({ where: { email } });

  if (!user) {
    throw new UnauthorizedError("Email and password do not match");
  }

  const isMatching = await argon2.verify(user.password, password);

  if (!isMatching) {
    throw new UnauthorizedError("Email and password do not match");
  }

  const { accessToken, refreshToken } = generateAuthTokens(user);

  // stocker/remplacer le token de refresh en db
  replaceRefreshTokenInDatabase(refreshToken, user);
  // ajouter les headers pour définition des cookies
  setAccessTokenCookie(res, accessToken);
  setRefreshTokenCookie(res, refreshToken);
  // renvoyer la réponse au client
  res.json({ accessToken, refreshToken });
}

export async function logoutUser(req: Request, res: Response) {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken", { path: "/api/auth/refresh" });
  res.status(204).json({ status: 204, message: "Sucessfully logged out" });
}

async function replaceRefreshTokenInDatabase(refreshToken: Token, user: User) {
  //effacer tous les refresh tokens de cet utilisateur
  await prisma.refreshToken.deleteMany({ where: { user_id: user.id } });
  //ajouter le nouveau token de l'utilisateur
  await prisma.refreshToken.create({
    data: {
      token: refreshToken.token,
      user_id: user.id,
      issued_at: new Date(),
      expires_at: new Date(new Date().valueOf() + refreshToken.expiresInMS),
    },
  });
}

export async function getAuthenticatedUser(req: Request, res: Response) {
  const accessToken = extractAccessToken(req);
  const payload = verifyAndDecodeJWT(accessToken);

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    omit: { password: true },
  });

  if (!user)
    throw new UnauthorizedError("Token payload doesn't match any user");

  res.json(user);
}

export async function refreshTokens(req: Request, res: Response) {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!token) throw new UnauthorizedError("Refresh token not provided");
  // au choix, on peut récupérer l'id du propriétaire du token dans le payload ou dans la db
  const existingToken = await prisma.refreshToken.findFirst({
    where: { token },
    include: { user: true },
  });
  if (!existingToken) throw new UnauthorizedError("Invalid Refresh token");

  console.log(existingToken);
  if (existingToken.expires_at < new Date()) {
    await prisma.refreshToken.delete({ where: { id: existingToken.id } });
    throw new UnauthorizedError("Invalid Refresh token");
  }
  const { accessToken, refreshToken } = generateAuthTokens(existingToken.user);
  await replaceRefreshTokenInDatabase(refreshToken, existingToken.user);
  setAccessTokenCookie(res, accessToken);
  setRefreshTokenCookie(res, refreshToken);
  res.json({ accessToken, refreshToken });

  /* si on utilise un JWT pour le refresh, on peut le valider et récupérer l'id de l'utilistaeur dedans
  try{
    const payload = jwt.verify(token, config.refreshTokenSecret)
    const user = await prisma.user.findUnique({where:{id:payload.id}});
    if(!user) throw new UnauthorizedError("Invalid Refresh token");
    const { accessToken, refreshToken } = generateAuthTokens(existingToken.user);
    await replaceRefreshTokenInDatabase(refreshToken, existingToken.user);
    setAccessTokenCookie(res, accessToken);
    setRefreshTokenCookie(res, refreshToken);
    res.json({ accessToken, refreshToken });
  } 
  */
}

function setAccessTokenCookie(res: Response, accessToken: Token) {
  res.cookie("accessToken", accessToken.token, {
    httpOnly: true,
    maxAge: accessToken.expiresInMS,
    // secure: true
    sameSite: "none",
  });
}

function setRefreshTokenCookie(res: Response, refreshToken: Token) {
  res.cookie("refreshToken", refreshToken.token, {
    httpOnly: true,
    maxAge: refreshToken.expiresInMS,
    // secure: true
    sameSite: "none",
    path: "/api/auth/refresh",
  });
}

function extractAccessToken(req: Request): string {
  // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Operators/Optional_chaining
  if (typeof req.cookies?.accessToken === "string") {
    return req.cookies.accessToken;
  }

  if (typeof req.headers?.authorization === "string") {
    return req.headers.authorization.split(" ")[1];
  }

  throw new UnauthorizedError("Acces Token not provided");
}

function verifyAndDecodeJWT(accessToken: string): JwtPayload {
  try {
    const payload = jwt.verify(
      accessToken,
      config.accessTokenSecret,
    ) as JwtPayload;
    return payload;
  } catch (error) {
    console.error(error);
    throw new UnauthorizedError("Invalid or expired access token");
  }
}
