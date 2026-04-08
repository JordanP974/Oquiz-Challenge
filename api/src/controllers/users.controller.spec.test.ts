import assert from "node:assert";
import { describe, it } from "node:test";
import { prisma } from "../models/index.ts";
import { authedRequester } from "../../test/index.ts";

describe("[GET] /api/users", () => {
  it("should return an array containing the users from the database", async () => {
    // Arrange
    // - utiliser prisma pour insérer un user en BDD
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

    // Act
    // - appel API
    const { data: responseUsers } = await authedRequester.get("/users"); // data = le body jsonifié

    // Assert
    // - s'assurer que le retour de l'API correspond bien à l'utilisateur qu'on a inséré en base avec prisma
    assert.strictEqual(responseUsers.length, 2); // On vérifie que c'est un tableau avec 3 éléments
    assert.strictEqual(responseUsers[0].id, databaseUsers[0].id); // On vérifie que l'ID reçu pour Alice est bien le même que celui la BDD
    assert.strictEqual(responseUsers[1].id, databaseUsers[1].id);
    assert.strictEqual(responseUsers[0].email, "alice@oclock.io");
    assert.strictEqual(responseUsers[1].email, "bobby@oclock.io");
  });
});
