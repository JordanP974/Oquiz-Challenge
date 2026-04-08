import assert from "node:assert";
import { beforeEach, describe, it } from "node:test";
import argon2 from "argon2";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { prisma, type User } from "../models/index.ts";
import { authedRequester } from "../../test/index.ts";

describe("[POST] /auth/register", () => {
  // ARRANGE
  const USER = {
    firstname: "John",
    lastname: "Doe",
    email: "john@doe.io",
    password: "Password123!",
    confirm: "Password123!",
  };

  it("should register a new user in the database", async () => {
    // Act
    await fetch("http://localhost:7357/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(USER),
    });

    // Assert (état de la BDD)
    const dbUser = await prisma.user.findFirstOrThrow({
      where: { email: USER.email },
    });

    assert.ok(dbUser.id);
    assert.strictEqual(dbUser.firstname, USER.firstname);
    assert.strictEqual(dbUser.lastname, USER.lastname);
    assert.strictEqual(dbUser.email, USER.email);
    assert.match(dbUser.password, /\$argon2id/); // on s'assure que le mot de passe est bien haché
  });

  it("should return the created user with the right properties", async () => {
    // Act
    const httpResponse = await fetch(
      "http://localhost:7357/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(USER),
      },
    );
    const retrievedUser = await httpResponse.json();

    // Assert (réponse HTTP)
    assert.strictEqual(httpResponse.status, 201);

    assert.ok(retrievedUser.id);
    assert.strictEqual(retrievedUser.firstname, USER.firstname);
    assert.strictEqual(retrievedUser.lastname, USER.lastname);
    assert.strictEqual(retrievedUser.email, USER.email);
    assert.ok(retrievedUser.password === undefined);
  });
});

describe("[POST] /auth/login", () => {
  const EMAIL = "john@doe.io";
  const PASSWORD = "password";
  let user: User;

  // Avant chaque test, pour alléger la partie ARRANGE de chaque test, on exécute ce bloc
  beforeEach(async () => {
    user = await prisma.user.create({
      data: {
        firstname: "John",
        lastname: "Doe",
        email: EMAIL,
        password: await argon2.hash(PASSWORD),
      },
    });
  });

  it("should generate a JWT when the user authenticate correctly", async () => {
    // ARRANGE
    const credentials = { email: EMAIL, password: PASSWORD };

    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const body = await httpResponse.json();

    // ASSERT
    assert.strictEqual(httpResponse.status, 200);
    assert.match(
      body.accessToken.token,
      /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/,
    ); // On s'assure d'avoir le token dans le body
    assert.match(
      httpResponse.headers.get("set-cookie")!,
      /accessToken=[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+/,
    ); // On s'assure d'avoir le token dans le header set-cookie
  });

  it("should generate a refresh token when the user authenticate correctly", async () => {
    // ARRANGE
    const credentials = { email: EMAIL, password: PASSWORD };

    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const body = await httpResponse.json();

    // ASSERT
    assert.strictEqual(httpResponse.status, 200);
    assert.ok(body.refreshToken.token); // On s'assure d'avoir le token dans le body
    assert.match(httpResponse.headers.get("set-cookie")!, /refreshToken=/); // On s'assure d'avoir le token dans le header set-cookie
  });

  it("should generate a JWT with useful information about the user", async () => {
    // ARRANGE
    const credentials = { email: EMAIL, password: PASSWORD };

    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const body = await httpResponse.json();

    // ASSERT
    const token = body.accessToken.token;
    const payload = jwt.decode(token) as JwtPayload;
    assert.strictEqual(payload.id, user.id);
  });
});

describe("[GET] /auth/logout", () => {
  it("should return a 204 status code and unset existing cookies", async () => {
    const httpResponse = await authedRequester.get("/auth/logout");
    const setCookieHeader = httpResponse.headers["set-cookie"];

    assert.strictEqual(httpResponse.status, 204);
    assert.ok(Array.isArray(setCookieHeader));
    assert.match(setCookieHeader[0]!, /accessToken=;/);
    assert.match(setCookieHeader[1]!, /refreshToken=;/);
  });
});
