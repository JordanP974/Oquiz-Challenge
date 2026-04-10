import swaggerJsdoc from "swagger-jsdoc";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "OQuiz API",
      version: "1.0.0",
      description: "API REST pour l'application OQuiz",
    },
    servers: [{ url: "/api", description: "Serveur courant" }],
    tags: [
      { name: "Auth", description: "Authentification et gestion de session" },
      { name: "Users", description: "Gestion des utilisateurs" },
      { name: "Levels", description: "Niveaux de difficulté" },
      { name: "Quizzes", description: "Quiz et tentatives" },
      { name: "Questions", description: "Questions d'un quiz" },
      { name: "Choices", description: "Choix de réponse" },
      { name: "Tags", description: "Tags de catégorisation" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "integer" },
            firstname: { type: "string" },
            lastname: { type: "string" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["member", "author", "admin"] },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Quiz: {
          type: "object",
          properties: {
            id: { type: "integer" },
            title: { type: "string" },
            description: { type: "string", nullable: true },
            authorId: { type: "integer" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Question: {
          type: "object",
          properties: {
            id: { type: "integer" },
            description: { type: "string" },
            anecdote: { type: "string", nullable: true },
            wikiLink: { type: "string", nullable: true },
            quizId: { type: "integer" },
            levelId: { type: "integer" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Choice: {
          type: "object",
          properties: {
            id: { type: "integer" },
            description: { type: "string" },
            isValid: { type: "boolean" },
            questionId: { type: "integer" },
          },
        },
        Level: {
          type: "object",
          properties: {
            id: { type: "integer" },
            name: { type: "string" },
          },
        },
        Tag: {
          type: "object",
          properties: {
            id: { type: "integer" },
            name: { type: "string" },
            color: { type: "string", nullable: true },
            parentTagId: { type: "integer", nullable: true },
            children: {
              type: "array",
              items: { $ref: "#/components/schemas/Tag" },
            },
          },
        },
        Attempt: {
          type: "object",
          properties: {
            id: { type: "integer" },
            userScore: { type: "integer" },
            maxPossibleScore: { type: "integer" },
            userId: { type: "integer" },
            quizId: { type: "integer" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        Token: {
          type: "object",
          properties: {
            token: { type: "string" },
            expiresInMS: { type: "integer" },
          },
        },
        TokenPair: {
          type: "object",
          properties: {
            accessToken: { $ref: "#/components/schemas/Token" },
            refreshToken: { $ref: "#/components/schemas/Token" },
          },
        },
        Error: {
          type: "object",
          properties: {
            error: { type: "string" },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: [join(__dirname, "../routers/*.router.ts")],
};

export const swaggerSpec = swaggerJsdoc(options);
