import { describe, it } from "node:test";
import { prisma } from "../models/index.ts";
import assert from "node:assert";
import {
  adminRequester,
  memberRequester,
  authorRequester,
  anonymousRequester,
} from "../../test/index.ts";

// ---------------------------------------------------------------------------
// GET /api/tags
// ---------------------------------------------------------------------------

describe("[GET] /api/tags", () => {
  it("should return all tags", async () => {
    await prisma.tag.createMany({
      data: [{ name: "Tag A" }, { name: "Tag B" }],
    });

    const { data: tags, status } = await adminRequester.get("/tags");
    assert.strictEqual(status, 200);
    assert.ok(Array.isArray(tags));
    assert.strictEqual(tags.length, 2);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.get("/tags");
    assert.strictEqual(status, 401);
  });

  it("should return 200 if authenticated as member", async () => {
    const { status } = await memberRequester.get("/tags");
    assert.strictEqual(status, 200);
  });

  it("should return 200 if authenticated as author", async () => {
    const { status } = await authorRequester.get("/tags");
    assert.strictEqual(status, 200);
  });
});

// ---------------------------------------------------------------------------
// GET /api/tags/:id
// ---------------------------------------------------------------------------

describe("[GET] /api/tags/:id", () => {
  it("should return a tag by id", async () => {
    const tag = await prisma.tag.create({ data: { name: "Science" } });

    const { data, status } = await memberRequester.get(`/tags/${tag.id}`);
    assert.strictEqual(status, 200);
    assert.strictEqual(data.name, "Science");
  });

  it("should include parent tag and children", async () => {
    const parent = await prisma.tag.create({ data: { name: "Parent" } });
    const child = await prisma.tag.create({
      data: { name: "Child", parentTagId: parent.id },
    });

    const { data } = await memberRequester.get(`/tags/${parent.id}`);
    assert.strictEqual(data.children.length, 1);
    assert.strictEqual(data.children[0].id, child.id);
  });

  it("should return 404 if tag does not exist", async () => {
    const { status } = await adminRequester.get("/tags/99999");
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.get("/tags/1");
    assert.strictEqual(status, 401);
  });
});

// ---------------------------------------------------------------------------
// POST /api/tags
// ---------------------------------------------------------------------------

describe("[POST] /api/tags", () => {
  it("should create a tag as author", async () => {
    const { data: tag, status } = await authorRequester.post("/tags", {
      name: "New Tag",
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(tag.name, "New Tag");
    assert.ok(tag.id);
  });

  it("should create a tag with color", async () => {
    const { data: tag, status } = await authorRequester.post("/tags", {
      name: "Colored Tag",
      color: "#ff0000",
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(tag.color, "#ff0000");
  });

  it("should create a tag with a parent", async () => {
    const parent = await prisma.tag.create({ data: { name: "Parent Tag" } });

    const { data: tag, status } = await authorRequester.post("/tags", {
      name: "Child Tag",
      parentTagId: parent.id,
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(tag.parentTagId, parent.id);
  });

  it("should return 404 if parent tag does not exist", async () => {
    const { status } = await authorRequester.post("/tags", {
      name: "Orphan",
      parentTagId: 99999,
    });
    assert.strictEqual(status, 404);
  });

  it("should return 400 if name is missing", async () => {
    const { status } = await authorRequester.post("/tags", {});
    assert.strictEqual(status, 400);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.post("/tags", { name: "Tag" });
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.post("/tags", { name: "Tag" });
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// PATCH /api/tags/:id
// ---------------------------------------------------------------------------

describe("[PATCH] /api/tags/:id", () => {
  it("should update a tag name as author", async () => {
    const tag = await prisma.tag.create({ data: { name: "Old Name" } });

    const { data, status } = await authorRequester.patch(`/tags/${tag.id}`, {
      name: "New Name",
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.name, "New Name");
  });

  it("should update a tag color as admin", async () => {
    const tag = await prisma.tag.create({ data: { name: "Tag Color" } });

    const { data, status } = await adminRequester.patch(`/tags/${tag.id}`, {
      color: "#00ff00",
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.color, "#00ff00");
  });

  it("should return 404 if tag does not exist", async () => {
    const { status } = await adminRequester.patch("/tags/99999", {
      name: "Test",
    });
    assert.strictEqual(status, 404);
  });

  it("should return 400 if name is empty", async () => {
    const tag = await prisma.tag.create({ data: { name: "Tag" } });

    const { status } = await adminRequester.patch(`/tags/${tag.id}`, {
      name: "",
    });
    assert.strictEqual(status, 400);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.patch("/tags/1", {
      name: "Test",
    });
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.patch("/tags/1", { name: "Test" });
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/tags/:id
// ---------------------------------------------------------------------------

describe("[DELETE] /api/tags/:id", () => {
  it("should delete a tag as admin", async () => {
    const tag = await prisma.tag.create({ data: { name: "To Delete" } });

    const { status } = await adminRequester.delete(`/tags/${tag.id}`);
    assert.strictEqual(status, 204);

    const remaining = await prisma.tag.findUnique({ where: { id: tag.id } });
    assert.strictEqual(remaining, null);
  });

  it("should delete a tag as author", async () => {
    const tag = await prisma.tag.create({ data: { name: "Author Delete" } });

    const { status } = await authorRequester.delete(`/tags/${tag.id}`);
    assert.strictEqual(status, 204);
  });

  it("should return 404 if tag does not exist", async () => {
    const { status } = await adminRequester.delete("/tags/99999");
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.delete("/tags/1");
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.delete("/tags/1");
    assert.strictEqual(status, 403);
  });
});
