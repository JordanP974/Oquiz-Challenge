import { describe, it } from "node:test";
import { prisma } from "../models/index.ts";
import assert from "node:assert";
import {
  adminRequester,
  memberRequester,
  authorRequester,
  anonymousRequester,
} from "../../test/index.ts";

describe("[GET] /api/levels", () => {
  it("should return all levels from the database", async () => {
    // Arrange
    const levels = await prisma.level.createManyAndReturn({
      data: [{ name: "Level 1" }, { name: "Level 2" }],
    });

    // Act
    const { data: body } = await adminRequester.get("/levels");

    // Assert
    assert.strictEqual(body.length, levels.length);
    assert.strictEqual(body[0].name, "Level 1");
    assert.strictEqual(body[1].name, "Level 2");
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.get("/levels");
    assert.strictEqual(status, 401);
  });

  it("should return 200 if authenticated as member", async () => {
    const { status } = await memberRequester.get("/levels");
    assert.strictEqual(status, 200);
  });

  it("should return 200 if authenticated as author", async () => {
    const { status } = await authorRequester.get("/levels");
    assert.strictEqual(status, 200);
  });
});

describe("[GET] /api/levels/:id", () => {
  it("should return the level from the database", async () => {
    const LEVEL = { name: "Mon niveau" };
    const databaseLevel = await prisma.level.create({ data: LEVEL });

    const { data: level } = await adminRequester.get(
      `/levels/${databaseLevel.id}`,
    );

    assert.partialDeepStrictEqual(level, LEVEL);
  });

  it("should return a 404 when the requested level does not exist", async () => {
    const UNEXISTING_LEVEL_ID = 42;

    const { status } = await adminRequester.get(
      `/levels/${UNEXISTING_LEVEL_ID}`,
    );

    assert.equal(status, 404);
  });

  it("should return 401 if no token", async () => {
    const level = await prisma.level.create({ data: { name: "Level auth" } });
    const { status } = await anonymousRequester.get(`/levels/${level.id}`);
    assert.strictEqual(status, 401);
  });

  it("should return 200 if authenticated as member", async () => {
    const level = await prisma.level.create({ data: { name: "Level member" } });
    const { status } = await memberRequester.get(`/levels/${level.id}`);
    assert.strictEqual(status, 200);
  });

  it("should return 200 if authenticated as author", async () => {
    const level = await prisma.level.create({ data: { name: "Level author" } });
    const { status } = await authorRequester.get(`/levels/${level.id}`);
    assert.strictEqual(status, 200);
  });
});

describe("[POST] /api/levels", () => {
  it("should create a level in the databse", async () => {
    // Arrange
    const body = { name: "mon nouveau level" };

    // Act
    await adminRequester.post("/levels", body);

    // Assert
    const createdLevel = await prisma.level.findFirst({
      where: { name: "mon nouveau level" },
    });
    assert.ok(createdLevel);
  });

  it("should return the created level with the right properties", async () => {
    // Arrange
    const body = { name: "mon nouveau level" };

    // Act
    const { data: createdLevel } = await adminRequester.post("/levels", body);

    // Assert
    assert.ok(createdLevel.id);
    assert.ok(createdLevel.createdAt);
    assert.ok(createdLevel.updatedAt);
    assert.strictEqual(createdLevel.name, "mon nouveau level");
  });

  it("should return a 409 if the level to create is already taken", async () => {
    // Arrange
    // - créer un level en BDD
    const NAME = "DEJA PRIS";
    await prisma.level.create({ data: { name: NAME } });

    // Act
    // - tenter de creer le même
    const httpResponse = await adminRequester.post("/levels", { name: NAME });

    // Assert
    // - 409
    assert.strictEqual(httpResponse.status, 409);
    // - body explicatif
    assert.match(httpResponse.data.error, /Level name already taken/);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.post("/levels", { name: "test" });
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.post("/levels", { name: "test" });
    assert.strictEqual(status, 403);
  });

  it("should return 403 if authenticated as author", async () => {
    const { status } = await authorRequester.post("/levels", { name: "test" });
    assert.strictEqual(status, 403);
  });

  it("should return 400 if name is missing", async () => {
    const { status } = await adminRequester.post("/levels", {});
    assert.strictEqual(status, 400);
  });

  it("should return 400 if name is empty", async () => {
    const { status } = await adminRequester.post("/levels", { name: "" });
    assert.strictEqual(status, 400);
  });
});

describe("[PATCH] /api/levels/:id", () => {
  it("should update the level name in the database", async () => {
    // Arrange
    const levelToUpdate = await prisma.level.create({
      data: { name: "A mettre à jour" },
    });
    const NEW_NAME = "Nouveau nom du niveau";

    // Act
    const httpResponse = await adminRequester.patch(
      `/levels/${levelToUpdate.id}`,
      {
        name: NEW_NAME,
      },
    );

    // Assert
    assert.strictEqual(httpResponse.status, 200);
    assert.strictEqual(httpResponse.data.name, NEW_NAME);
    assert.notEqual(httpResponse.data.createdAt, levelToUpdate.updatedAt);
  });

  it("should return 404 if level does not exist", async () => {
    const UNEXISTING_LEVEL_ID = 42;
    const { status } = await adminRequester.patch(
      `/levels/${UNEXISTING_LEVEL_ID}`,
      { name: "Nouveau nom" },
    );
    assert.strictEqual(status, 404);
  });

  it("should return 409 if new name is already taken", async () => {
    const existingLevel = await prisma.level.create({ data: { name: "Nom existant" } });
    const levelToUpdate = await prisma.level.create({ data: { name: "A renommer" } });

    const { status } = await adminRequester.patch(
      `/levels/${levelToUpdate.id}`,
      { name: existingLevel.name },
    );
    assert.strictEqual(status, 409);
  });

  it("should return 400 if body is invalid", async () => {
    const level = await prisma.level.create({ data: { name: "Level valide" } });
    const { status } = await adminRequester.patch(`/levels/${level.id}`, {});
    assert.strictEqual(status, 400);
  });

  it("should return 401 if no token", async () => {
    const level = await prisma.level.create({ data: { name: "Level 401" } });
    const { status } = await anonymousRequester.patch(
      `/levels/${level.id}`,
      { name: "Nouveau" },
    );
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const level = await prisma.level.create({ data: { name: "Level 403 member" } });
    const { status } = await memberRequester.patch(
      `/levels/${level.id}`,
      { name: "Nouveau" },
    );
    assert.strictEqual(status, 403);
  });

  it("should return 403 if authenticated as author", async () => {
    const level = await prisma.level.create({ data: { name: "Level 403 author" } });
    const { status } = await authorRequester.patch(
      `/levels/${level.id}`,
      { name: "Nouveau" },
    );
    assert.strictEqual(status, 403);
  });
});

describe("[DELETE] /api/levels/:id", () => {
  it("should delete the levels from the database", async () => {
    const level = await prisma.level.create({
      data: { name: "Niveau à supprimer" },
    });

    const { status } = await adminRequester.delete(`/levels/${level.id}`);

    assert.equal(status, 204);
    const remainingNumberOfLevels = await prisma.level.count();
    assert.equal(remainingNumberOfLevels, 0);
  });

  it("should return a 404 when the level to delete does not exist", async () => {
    const UNEXISTING_LEVEL_ID = 42;

    const { status } = await adminRequester.delete(
      `/levels/${UNEXISTING_LEVEL_ID}`,
    );

    assert.equal(status, 404);
  });

  it("should return 401 if no token", async () => {
    const level = await prisma.level.create({ data: { name: "Level delete 401" } });
    const { status } = await anonymousRequester.delete(`/levels/${level.id}`);
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const level = await prisma.level.create({ data: { name: "Level delete 403 member" } });
    const { status } = await memberRequester.delete(`/levels/${level.id}`);
    assert.strictEqual(status, 403);
  });

  it("should return 403 if authenticated as author", async () => {
    const level = await prisma.level.create({ data: { name: "Level delete 403 author" } });
    const { status } = await authorRequester.delete(`/levels/${level.id}`);
    assert.strictEqual(status, 403);
  });
});
