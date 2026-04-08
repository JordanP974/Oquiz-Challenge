import jwt from "jsonwebtoken";
import type { User } from "../models/index.ts";
import { config } from "../../config.ts";

export function generateAuthTokens(user: User) {
  const payload = {
    id: user.id,
    role: user.role,
  };

  const accessToken = jwt.sign(payload, config.accessTokenSecret, {
    expiresIn: "15m",
  });

  const refreshToken = jwt.sign(payload, config.refreshTokenSecret, {
    expiresIn: "7d",
  });

  return {
    accessToken: {
      token: accessToken,
      type: "Bearer",
      expiresInMS: 15 * 60 * 1000,
    },
    refreshToken: {
      token: refreshToken,
      type: "Bearer",
      expiresInMS: 7 * 24 * 60 * 60 * 1000,
    },
  };
}
