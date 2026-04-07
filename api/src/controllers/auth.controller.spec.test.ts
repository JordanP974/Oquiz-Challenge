import assert from "node:assert";
import { describe, it } from "node:test";
import { prisma, type User } from "../models/index.ts";
import { generateAuthTokens } from "../lib/tokens.ts";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { registerUser } from "./auth.controller.ts";

describe("[POST] /auth/register", () => {
  const user = {
    firstname: "Gaëtan",
    lastname: "Plassard",
    email: "g.plassard@yahoo.fr",
    password: "Password12345",
    confirm: "Password12345",
  };

  it("should register a new user in the database", async () => {
    await fetch("http://localhost:3001/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });

    const registeredUser = await prisma.user.findFirstOrThrow({
      where: { email: user.email },
    });

    assert.ok(registeredUser.id);
    assert.strictEqual(registeredUser.firstname, user.firstname);
    assert.strictEqual(registeredUser.lastname, user.lastname);
    assert.strictEqual(registeredUser.email, user.email);
    assert.match(registeredUser.password, /$\$argon2id/);
  });

  it("should return the created user with the right properties and without the password", async () => {
    const httpResponse = await fetch(
      "http://localhost:3001/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      },
    );
    const retrievedUser = await httpResponse.json();

    assert.strictEqual(httpResponse.status, 201);
    assert.ok(retrievedUser.id);
    assert.strictEqual(retrievedUser.firstname, user.firstname);
    assert.strictEqual(retrievedUser.lastname, user.lastname);
    assert.strictEqual(retrievedUser.email, user.email);
    assert.ok(registerUser.password === undefined);
  });
});
