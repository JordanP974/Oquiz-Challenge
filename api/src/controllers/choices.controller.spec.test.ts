import { describe, it } from "node:test";
import { prisma } from "../models/index.ts";
import assert from "node:assert";
import {
  adminRequester,
  memberRequester,
  anonymousRequester,
  buildAuthedRequester,
} from "../../test/index.ts";

let emailCounter = 0;
function makeUser(role: "member" | "author" | "admin" = "member") {
  emailCounter++;
  return prisma.user.create({
    data: {
      firstname: "Test",
      lastname: "User",
      email: `test_choice_${emailCounter}@test.io`,
      password: "hashed_password",
      role,
    },
  });
}

async function makeChoiceWithOwner() {
  const owner = await makeUser("author");
  const quiz = await prisma.quiz.create({
    data: { title: "Quiz", authorId: owner.id },
  });
  const level = await prisma.level.create({
    data: { name: `Level_${emailCounter}` },
  });
  const question = await prisma.question.create({
    data: { description: "Q?", quizId: quiz.id, levelId: level.id },
  });
  const choice = await prisma.choice.create({
    data: { description: "Choice A", questionId: question.id },
  });
  return { owner, quiz, question, choice };
}

// ---------------------------------------------------------------------------
// PATCH /api/choices/:id
// ---------------------------------------------------------------------------

describe("[PATCH] /api/choices/:id", () => {
  it("should update a choice as author owner", async () => {
    const { owner, choice } = await makeChoiceWithOwner();
    const ownerReq = buildAuthedRequester(owner);

    const { data, status } = await ownerReq.patch(`/choices/${choice.id}`, {
      description: "Updated Choice",
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.description, "Updated Choice");
  });

  it("should update isValid as author owner", async () => {
    const { owner, choice } = await makeChoiceWithOwner();
    const ownerReq = buildAuthedRequester(owner);

    const { data, status } = await ownerReq.patch(`/choices/${choice.id}`, {
      isValid: true,
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.isValid, true);
  });

  it("should allow admin to update any choice", async () => {
    const { choice } = await makeChoiceWithOwner();
    const admin = await makeUser("admin");
    const adminReq = buildAuthedRequester(admin);

    const { status } = await adminReq.patch(`/choices/${choice.id}`, {
      description: "Admin update",
    });
    assert.strictEqual(status, 200);
  });

  it("should return 403 if author tries to update another's choice", async () => {
    const { choice } = await makeChoiceWithOwner();
    const other = await makeUser("author");
    const otherReq = buildAuthedRequester(other);

    const { status } = await otherReq.patch(`/choices/${choice.id}`, {
      description: "Hacked",
    });
    assert.strictEqual(status, 403);
  });

  it("should return 404 if choice does not exist", async () => {
    const { status } = await adminRequester.patch("/choices/99999", {
      description: "Test",
    });
    assert.strictEqual(status, 404);
  });

  it("should return 400 if description is empty", async () => {
    const { owner, choice } = await makeChoiceWithOwner();
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.patch(`/choices/${choice.id}`, {
      description: "",
    });
    assert.strictEqual(status, 400);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.patch("/choices/1", {
      description: "Test",
    });
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.patch("/choices/1", {
      description: "Test",
    });
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/choices/:id
// ---------------------------------------------------------------------------

describe("[DELETE] /api/choices/:id", () => {
  it("should delete a choice as author owner", async () => {
    const { owner, choice } = await makeChoiceWithOwner();
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.delete(`/choices/${choice.id}`);
    assert.strictEqual(status, 204);

    const remaining = await prisma.choice.findUnique({
      where: { id: choice.id },
    });
    assert.strictEqual(remaining, null);
  });

  it("should allow admin to delete any choice", async () => {
    const { choice } = await makeChoiceWithOwner();
    const admin = await makeUser("admin");
    const adminReq = buildAuthedRequester(admin);

    const { status } = await adminReq.delete(`/choices/${choice.id}`);
    assert.strictEqual(status, 204);
  });

  it("should return 403 if author tries to delete another's choice", async () => {
    const { choice } = await makeChoiceWithOwner();
    const other = await makeUser("author");
    const otherReq = buildAuthedRequester(other);

    const { status } = await otherReq.delete(`/choices/${choice.id}`);
    assert.strictEqual(status, 403);
  });

  it("should return 404 if choice does not exist", async () => {
    const { status } = await adminRequester.delete("/choices/99999");
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.delete("/choices/1");
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.delete("/choices/1");
    assert.strictEqual(status, 403);
  });
});
