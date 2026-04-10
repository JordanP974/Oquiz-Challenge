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
      email: `test_question_${emailCounter}@test.io`,
      password: "hashed_password",
      role,
    },
  });
}

async function makeQuizWithOwner() {
  const owner = await makeUser("author");
  const quiz = await prisma.quiz.create({
    data: { title: "Quiz", authorId: owner.id },
  });
  return { owner, quiz };
}

async function makeLevel() {
  return prisma.level.create({ data: { name: `Level_${emailCounter}` } });
}

// ---------------------------------------------------------------------------
// POST /api/quizzes/:id/questions
// ---------------------------------------------------------------------------

describe("[POST] /api/quizzes/:id/questions", () => {
  it("should create a question in a quiz as author owner", async () => {
    const { owner, quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const ownerReq = buildAuthedRequester(owner);

    const { data: question, status } = await ownerReq.post(
      `/quizzes/${quiz.id}/questions`,
      { description: "What is 2+2?", levelId: level.id },
    );
    assert.strictEqual(status, 201);
    assert.strictEqual(question.description, "What is 2+2?");
    assert.strictEqual(question.quizId, quiz.id);
  });

  it("should return 403 if author tries to add to another's quiz", async () => {
    const { quiz } = await makeQuizWithOwner();
    const other = await makeUser("author");
    const otherReq = buildAuthedRequester(other);
    const level = await makeLevel();

    const { status } = await otherReq.post(`/quizzes/${quiz.id}/questions`, {
      description: "Hack?",
      levelId: level.id,
    });
    assert.strictEqual(status, 403);
  });

  it("should return 404 if quiz does not exist", async () => {
    const owner = await makeUser("author");
    const level = await makeLevel();
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.post("/quizzes/99999/questions", {
      description: "Q?",
      levelId: level.id,
    });
    assert.strictEqual(status, 404);
  });

  it("should return 404 if level does not exist", async () => {
    const { owner, quiz } = await makeQuizWithOwner();
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.post(`/quizzes/${quiz.id}/questions`, {
      description: "Q?",
      levelId: 99999,
    });
    assert.strictEqual(status, 404);
  });

  it("should return 400 if description is missing", async () => {
    const { owner, quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.post(`/quizzes/${quiz.id}/questions`, {
      levelId: level.id,
    });
    assert.strictEqual(status, 400);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.post("/quizzes/1/questions", {
      description: "Q?",
      levelId: 1,
    });
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.post("/quizzes/1/questions", {
      description: "Q?",
      levelId: 1,
    });
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// PATCH /api/questions/:id
// ---------------------------------------------------------------------------

describe("[PATCH] /api/questions/:id", () => {
  it("should update a question as author owner", async () => {
    const { owner, quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const question = await prisma.question.create({
      data: { description: "Old desc", quizId: quiz.id, levelId: level.id },
    });
    const ownerReq = buildAuthedRequester(owner);

    const { data, status } = await ownerReq.patch(`/questions/${question.id}`, {
      description: "New desc",
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.description, "New desc");
  });

  it("should allow admin to update any question", async () => {
    const { quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const question = await prisma.question.create({
      data: { description: "Old desc", quizId: quiz.id, levelId: level.id },
    });
    const admin = await makeUser("admin");
    const adminReq = buildAuthedRequester(admin);

    const { status } = await adminReq.patch(`/questions/${question.id}`, {
      description: "Admin update",
    });
    assert.strictEqual(status, 200);
  });

  it("should return 403 if author tries to update another's question", async () => {
    const { quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const question = await prisma.question.create({
      data: { description: "Q", quizId: quiz.id, levelId: level.id },
    });
    const other = await makeUser("author");
    const otherReq = buildAuthedRequester(other);

    const { status } = await otherReq.patch(`/questions/${question.id}`, {
      description: "Hacked",
    });
    assert.strictEqual(status, 403);
  });

  it("should return 404 if question does not exist", async () => {
    const { status } = await adminRequester.patch("/questions/99999", {
      description: "Test",
    });
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.patch("/questions/1", {
      description: "Test",
    });
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.patch("/questions/1", {
      description: "Test",
    });
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/questions/:id
// ---------------------------------------------------------------------------

describe("[DELETE] /api/questions/:id", () => {
  it("should delete a question as author owner", async () => {
    const { owner, quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const question = await prisma.question.create({
      data: { description: "To delete", quizId: quiz.id, levelId: level.id },
    });
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.delete(`/questions/${question.id}`);
    assert.strictEqual(status, 204);

    const remaining = await prisma.question.findUnique({
      where: { id: question.id },
    });
    assert.strictEqual(remaining, null);
  });

  it("should return 403 if author tries to delete another's question", async () => {
    const { quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const question = await prisma.question.create({
      data: { description: "Q", quizId: quiz.id, levelId: level.id },
    });
    const other = await makeUser("author");
    const otherReq = buildAuthedRequester(other);

    const { status } = await otherReq.delete(`/questions/${question.id}`);
    assert.strictEqual(status, 403);
  });

  it("should return 404 if question does not exist", async () => {
    const { status } = await adminRequester.delete("/questions/99999");
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.delete("/questions/1");
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.delete("/questions/1");
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// POST /api/questions/:id/choices
// ---------------------------------------------------------------------------

describe("[POST] /api/questions/:id/choices", () => {
  it("should create a choice as author owner", async () => {
    const { owner, quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const question = await prisma.question.create({
      data: { description: "Q?", quizId: quiz.id, levelId: level.id },
    });
    const ownerReq = buildAuthedRequester(owner);

    const { data: choice, status } = await ownerReq.post(
      `/questions/${question.id}/choices`,
      { description: "Choice A", isValid: true },
    );
    assert.strictEqual(status, 201);
    assert.strictEqual(choice.description, "Choice A");
    assert.strictEqual(choice.isValid, true);
    assert.strictEqual(choice.questionId, question.id);
  });

  it("should return 403 if author tries to add to another's question", async () => {
    const { quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const question = await prisma.question.create({
      data: { description: "Q?", quizId: quiz.id, levelId: level.id },
    });
    const other = await makeUser("author");
    const otherReq = buildAuthedRequester(other);

    const { status } = await otherReq.post(
      `/questions/${question.id}/choices`,
      { description: "Hack" },
    );
    assert.strictEqual(status, 403);
  });

  it("should return 404 if question does not exist", async () => {
    const { status } = await adminRequester.post("/questions/99999/choices", {
      description: "Choice",
    });
    assert.strictEqual(status, 404);
  });

  it("should return 400 if description is missing", async () => {
    const { owner, quiz } = await makeQuizWithOwner();
    const level = await makeLevel();
    const question = await prisma.question.create({
      data: { description: "Q?", quizId: quiz.id, levelId: level.id },
    });
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.post(
      `/questions/${question.id}/choices`,
      {},
    );
    assert.strictEqual(status, 400);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.post("/questions/1/choices", {
      description: "Choice",
    });
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.post("/questions/1/choices", {
      description: "Choice",
    });
    assert.strictEqual(status, 403);
  });
});
