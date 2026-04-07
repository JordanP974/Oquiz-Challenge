export const config = {
  port: parseInt(process.env.PORT || "3000"),
  databaseUrl: process.env.DATABASE_URL || "",
  allowedOrigins: process.env.ALLOWED_ORIGINS || "*",
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET || "access-secret",
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || "refresh-secret",
};
