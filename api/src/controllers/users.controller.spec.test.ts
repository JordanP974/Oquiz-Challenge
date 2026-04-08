import assert from "node:assert";
import { describe, it } from "node:test";
import { prisma } from "../models/index.ts";
import {
  adminRequester,
  memberRequester,
  authorRequester,
} from "../../test/index.ts";

describe("[GET] /api/users", () => {
  it("should return an array containing the users from the database", async () => {
    // ARRANGE
    const databaseUsers = await prisma.user.createManyAndReturn({
      data: [
        {
          firstname: "Alice",
          lastname: "Oclock",
          email: "alice@oclock.io",
          password: "P4$$word!",
        },
        {
          firstname: "Bobby",
          lastname: "Oclock",
          email: "bobby@oclock.io",
          password: "P4$$word!",
        },
      ],
    });

    // ACT
    const { data: responseUsers } = await adminRequester.get("/users");

    // ASSERT
    assert.strictEqual(responseUsers.length, 2);
    assert.strictEqual(responseUsers[0].id, databaseUsers[0].id);
    assert.strictEqual(responseUsers[1].id, databaseUsers[1].id);
    assert.strictEqual(responseUsers[0].email, "alice@oclock.io");
    assert.strictEqual(responseUsers[1].email, "bobby@oclock.io");
  });

  it("should not include the password field in the response", async () => {
    // ARRANGE
    await prisma.user.create({
      data: {
        firstname: "Alice",
        lastname: "Oclock",
        email: "alice@oclock.io",
        password: "P4$$word!",
      },
    });

    // ACT
    const { data: responseUsers } = await adminRequester.get("/users");

    // ASSERT
    assert.ok(responseUsers[0].password === undefined);
  });

  it("should return only the requested number of users when ?limit is provided", async () => {
    // ARRANGE
    await prisma.user.createMany({
      data: [
        {
          firstname: "Alice",
          lastname: "Oclock",
          email: "alice@oclock.io",
          password: "P4$$word!",
        },
        {
          firstname: "Bobby",
          lastname: "Oclock",
          email: "bobby@oclock.io",
          password: "P4$$word!",
        },
        {
          firstname: "Carol",
          lastname: "Oclock",
          email: "carol@oclock.io",
          password: "P4$$word!",
        },
      ],
    });

    // ACT
    const { data: responseUsers } = await adminRequester.get("/users?limit=2");

    // ASSERT
    assert.strictEqual(responseUsers.length, 2);
  });

  it("should return 401 if not authenticated", async () => {
    // ACT
    const httpResponse = await fetch("http://localhost:7357/api/users");

    // ASSERT
    assert.strictEqual(httpResponse.status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    // ACT
    const httpResponse = await memberRequester.get("/users");

    // ASSERT
    assert.strictEqual(httpResponse.status, 403);
  });

  it("should return 403 if authenticated as author", async () => {
    // ACT
    const httpResponse = await authorRequester.get("/users");

    // ASSERT
    assert.strictEqual(httpResponse.status, 403);
  });
});
