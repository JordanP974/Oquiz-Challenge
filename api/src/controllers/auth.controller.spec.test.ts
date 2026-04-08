import assert from "node:assert";
import { beforeEach, describe, it } from "node:test";
import argon2 from "argon2";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { prisma, type User } from "../models/index.ts";
import { adminRequester, buildAuthedRequester } from "../../test/index.ts";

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

  it("should return 409 if email is already used", async () => {
    // ARRANGE
    await prisma.user.create({
      data: {
        firstname: USER.firstname,
        lastname: USER.lastname,
        email: USER.email,
        password: "alreadyhashed",
      },
    });

    // ACT
    const httpResponse = await fetch(
      "http://localhost:7357/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(USER),
      },
    );

    // ASSERT
    assert.strictEqual(httpResponse.status, 409);
  });

  it("should return 400 if password is too short", async () => {
    // ACT
    const httpResponse = await fetch(
      "http://localhost:7357/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...USER,
          password: "Short1!",
          confirm: "Short1!",
        }),
      },
    );

    // ASSERT
    assert.strictEqual(httpResponse.status, 400);
  });

  it("should return 400 if confirm does not match password", async () => {
    // ACT
    const httpResponse = await fetch(
      "http://localhost:7357/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...USER, confirm: "DifferentPassword123!" }),
      },
    );

    // ASSERT
    assert.strictEqual(httpResponse.status, 400);
  });

  it("should return 400 if email is invalid", async () => {
    // ACT
    const httpResponse = await fetch(
      "http://localhost:7357/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...USER, email: "not-an-email" }),
      },
    );

    // ASSERT
    assert.strictEqual(httpResponse.status, 400);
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

  it("should return 401 if password is wrong", async () => {
    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password: "wrongpassword" }),
    });

    // ASSERT
    assert.strictEqual(httpResponse.status, 401);
  });

  it("should return 401 if email does not exist", async () => {
    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "unknown@nobody.io", password: PASSWORD }),
    });

    // ASSERT
    assert.strictEqual(httpResponse.status, 401);
  });

  it("should store the refresh token in the database", async () => {
    // ACT
    await fetch("http://localhost:7357/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    });

    // ASSERT
    const storedToken = await prisma.refreshToken.findFirst({
      where: { user_id: user.id },
    });
    assert.ok(storedToken);
    assert.ok(storedToken.token);
    assert.ok(storedToken.expires_at > new Date());
  });
});

describe("[GET] /auth/logout", () => {
  it("should return a 204 status code and unset existing cookies", async () => {
    const httpResponse = await adminRequester.get("/auth/logout");
    const setCookieHeader = httpResponse.headers["set-cookie"];

    assert.strictEqual(httpResponse.status, 204);
    assert.ok(Array.isArray(setCookieHeader));
    assert.match(setCookieHeader[0]!, /accessToken=;/);
    assert.match(setCookieHeader[1]!, /refreshToken=;/);
  });

  it("should return 401 if not authenticated", async () => {
    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/logout");

    // ASSERT
    assert.strictEqual(httpResponse.status, 401);
  });
});

describe("[POST] /auth/refresh", () => {
  const EMAIL = "john@doe.io";
  const PASSWORD = "password";
  let refreshToken: string;

  beforeEach(async () => {
    await prisma.user.create({
      data: {
        firstname: "John",
        lastname: "Doe",
        email: EMAIL,
        password: await argon2.hash(PASSWORD),
      },
    });

    const loginResponse = await fetch("http://localhost:7357/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    });
    const body = await loginResponse.json();
    refreshToken = body.refreshToken.token;
  });

  it("should generate new access and refresh tokens when given a valid refresh token", async () => {
    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    const body = await httpResponse.json();

    // ASSERT
    assert.strictEqual(httpResponse.status, 200);
    assert.match(
      body.accessToken.token,
      /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/,
    );
    assert.ok(body.refreshToken.token);
  });

  it("should update the refresh token cookie in the response", async () => {
    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    // ASSERT
    assert.strictEqual(httpResponse.status, 200);
    assert.match(httpResponse.headers.get("set-cookie") ?? "", /refreshToken=/);
  });

  it("should return 401 if no refresh token is provided", async () => {
    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/refresh", {
      method: "POST",
    });

    // ASSERT
    assert.strictEqual(httpResponse.status, 401);
  });

  it("should return 401 if the refresh token does not exist in the database", async () => {
    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: "fake.invalid.token" }),
    });

    // ASSERT
    assert.strictEqual(httpResponse.status, 401);
  });
});

describe("[GET] /auth/me", () => {
  it("should return the authenticated user without the password field", async () => {
    // ARRANGE
    const dbUser = await prisma.user.create({
      data: {
        firstname: "Jane",
        lastname: "Smith",
        email: "jane@smith.io",
        password: await argon2.hash("SecurePassword1!"),
      },
    });
    const requester = buildAuthedRequester(dbUser);

    // ACT
    const httpResponse = await requester.get("/auth/me");

    // ASSERT
    assert.strictEqual(httpResponse.status, 200);
    assert.strictEqual(httpResponse.data.id, dbUser.id);
    assert.strictEqual(httpResponse.data.email, dbUser.email);
    assert.ok(httpResponse.data.password === undefined);
  });

  it("should return 401 if not authenticated", async () => {
    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/auth/me");

    // ASSERT
    assert.strictEqual(httpResponse.status, 401);
  });
});
