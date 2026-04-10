import { describe, it } from "node:test";
import { prisma } from "../models/index.ts";
import assert from "node:assert";
import {
  adminRequester,
  memberRequester,
  authorRequester,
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
      email: `test_quiz_${emailCounter}@test.io`,
      password: "hashed_password",
      role,
    },
  });
}

// ---------------------------------------------------------------------------
// GET /api/quizzes
// ---------------------------------------------------------------------------

describe("[GET] /api/quizzes", () => {
  it("should return all quizzes", async () => {
    const author = await makeUser("author");
    await prisma.quiz.create({ data: { title: "Quiz 1", authorId: author.id } });

    const { data: quizzes, status } = await adminRequester.get("/quizzes");
    assert.strictEqual(status, 200);
    assert.ok(Array.isArray(quizzes));
    assert.strictEqual(quizzes[0].title, "Quiz 1");
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.get("/quizzes");
    assert.strictEqual(status, 401);
  });

  it("should return 200 if authenticated as member", async () => {
    const { status } = await memberRequester.get("/quizzes");
    assert.strictEqual(status, 200);
  });

  it("should return 200 if authenticated as author", async () => {
    const { status } = await authorRequester.get("/quizzes");
    assert.strictEqual(status, 200);
  });
});

// ---------------------------------------------------------------------------
// GET /api/quizzes/recent
// ---------------------------------------------------------------------------

describe("[GET] /api/quizzes/recent", () => {
  it("should return recent quizzes without authentication", async () => {
    const author = await makeUser("author");
    await prisma.quiz.create({ data: { title: "Recent Quiz", authorId: author.id } });

    const { data: quizzes, status } = await anonymousRequester.get(
      "/quizzes/recent",
    );
    assert.strictEqual(status, 200);
    assert.ok(Array.isArray(quizzes));
    assert.strictEqual(quizzes[0].title, "Recent Quiz");
  });

  it("should return at most 10 quizzes", async () => {
    const author = await makeUser("author");
    await prisma.quiz.createMany({
      data: Array.from({ length: 12 }, (_, i) => ({
        title: `Quiz ${i}`,
        authorId: author.id,
      })),
    });

    const { data: quizzes } = await anonymousRequester.get("/quizzes/recent");
    assert.ok(quizzes.length <= 10);
  });
});

// ---------------------------------------------------------------------------
// GET /api/quizzes/:id
// ---------------------------------------------------------------------------

describe("[GET] /api/quizzes/:id", () => {
  it("should return the quiz by id", async () => {
    const author = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz One", authorId: author.id },
    });

    const { data, status } = await memberRequester.get(`/quizzes/${quiz.id}`);
    assert.strictEqual(status, 200);
    assert.strictEqual(data.title, "Quiz One");
  });

  it("should return 404 if quiz does not exist", async () => {
    const { status } = await adminRequester.get("/quizzes/99999");
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.get("/quizzes/1");
    assert.strictEqual(status, 401);
  });
});

// ---------------------------------------------------------------------------
// GET /api/quizzes/:id/questions
// ---------------------------------------------------------------------------

describe("[GET] /api/quizzes/:id/questions", () => {
  it("should return questions for a quiz", async () => {
    const author = await makeUser("author");
    const level = await prisma.level.create({ data: { name: "Easy" } });
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz Questions", authorId: author.id },
    });
    await prisma.question.create({
      data: { description: "Q1", quizId: quiz.id, levelId: level.id },
    });

    const { data: questions, status } = await memberRequester.get(
      `/quizzes/${quiz.id}/questions`,
    );
    assert.strictEqual(status, 200);
    assert.strictEqual(questions.length, 1);
    assert.strictEqual(questions[0].description, "Q1");
  });

  it("should return 404 if quiz does not exist", async () => {
    const { status } = await adminRequester.get("/quizzes/99999/questions");
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.get("/quizzes/1/questions");
    assert.strictEqual(status, 401);
  });
});

// ---------------------------------------------------------------------------
// POST /api/quizzes
// ---------------------------------------------------------------------------

describe("[POST] /api/quizzes", () => {
  it("should create a quiz as author", async () => {
    const author = await makeUser("author");
    const req = buildAuthedRequester(author);

    const { data: quiz, status } = await req.post("/quizzes", {
      title: "New Quiz",
    });
    assert.strictEqual(status, 201);
    assert.strictEqual(quiz.title, "New Quiz");
    assert.strictEqual(quiz.authorId, author.id);
  });

  it("should create a quiz as admin", async () => {
    const admin = await makeUser("admin");
    const req = buildAuthedRequester(admin);

    const { status } = await req.post("/quizzes", { title: "Admin Quiz" });
    assert.strictEqual(status, 201);
  });

  it("should return 400 if title is missing", async () => {
    const author = await makeUser("author");
    const req = buildAuthedRequester(author);

    const { status } = await req.post("/quizzes", {});
    assert.strictEqual(status, 400);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.post("/quizzes", {
      title: "Test",
    });
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.post("/quizzes", { title: "Test" });
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// PATCH /api/quizzes/:id
// ---------------------------------------------------------------------------

describe("[PATCH] /api/quizzes/:id", () => {
  it("should allow admin to update any quiz", async () => {
    const owner = await makeUser("author");
    const admin = await makeUser("admin");
    const quiz = await prisma.quiz.create({
      data: { title: "Old Title", authorId: owner.id },
    });
    const adminReq = buildAuthedRequester(admin);

    const { data, status } = await adminReq.patch(`/quizzes/${quiz.id}`, {
      title: "New Title",
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.title, "New Title");
  });

  it("should allow author to update their own quiz", async () => {
    const owner = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Old Title", authorId: owner.id },
    });
    const ownerReq = buildAuthedRequester(owner);

    const { data, status } = await ownerReq.patch(`/quizzes/${quiz.id}`, {
      title: "Updated",
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(data.title, "Updated");
  });

  it("should return 403 if author tries to update another's quiz", async () => {
    const owner = await makeUser("author");
    const other = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Title", authorId: owner.id },
    });
    const otherReq = buildAuthedRequester(other);

    const { status } = await otherReq.patch(`/quizzes/${quiz.id}`, {
      title: "Hacked",
    });
    assert.strictEqual(status, 403);
  });

  it("should return 404 if quiz does not exist", async () => {
    const { status } = await adminRequester.patch("/quizzes/99999", {
      title: "Test",
    });
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.patch("/quizzes/1", {
      title: "Test",
    });
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.patch("/quizzes/1", {
      title: "Test",
    });
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// PUT /api/quizzes/:id/tags/:tagId
// ---------------------------------------------------------------------------

describe("[PUT] /api/quizzes/:id/tags/:tagId", () => {
  it("should add a tag to a quiz", async () => {
    const owner = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz Tag", authorId: owner.id },
    });
    const tag = await prisma.tag.create({ data: { name: "Science" } });
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.put(
      `/quizzes/${quiz.id}/tags/${tag.id}`,
    );
    assert.strictEqual(status, 201);

    const association = await prisma.quizHasTag.findUnique({
      where: { quizId_tagId: { quizId: quiz.id, tagId: tag.id } },
    });
    assert.ok(association);
  });

  it("should return 409 if tag already added", async () => {
    const owner = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz Tag 409", authorId: owner.id },
    });
    const tag = await prisma.tag.create({ data: { name: "History" } });
    await prisma.quizHasTag.create({
      data: { quizId: quiz.id, tagId: tag.id },
    });
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.put(
      `/quizzes/${quiz.id}/tags/${tag.id}`,
    );
    assert.strictEqual(status, 409);
  });

  it("should return 403 if author tries to update another's quiz", async () => {
    const owner = await makeUser("author");
    const other = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz", authorId: owner.id },
    });
    const tag = await prisma.tag.create({ data: { name: "Math" } });
    const otherReq = buildAuthedRequester(other);

    const { status } = await otherReq.put(
      `/quizzes/${quiz.id}/tags/${tag.id}`,
    );
    assert.strictEqual(status, 403);
  });

  it("should return 404 if quiz does not exist", async () => {
    const { status } = await adminRequester.put("/quizzes/99999/tags/1");
    assert.strictEqual(status, 404);
  });

  it("should return 404 if tag does not exist", async () => {
    const owner = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz", authorId: owner.id },
    });
    const admin = await makeUser("admin");
    const adminReq = buildAuthedRequester(admin);

    const { status } = await adminReq.put(`/quizzes/${quiz.id}/tags/99999`);
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.put("/quizzes/1/tags/1");
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.put("/quizzes/1/tags/1");
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/quizzes/:id/tags/:tagId
// ---------------------------------------------------------------------------

describe("[DELETE] /api/quizzes/:id/tags/:tagId", () => {
  it("should remove a tag from a quiz", async () => {
    const owner = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz Remove Tag", authorId: owner.id },
    });
    const tag = await prisma.tag.create({ data: { name: "Biology" } });
    await prisma.quizHasTag.create({ data: { quizId: quiz.id, tagId: tag.id } });
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.delete(
      `/quizzes/${quiz.id}/tags/${tag.id}`,
    );
    assert.strictEqual(status, 204);
  });

  it("should return 404 if tag not associated with quiz", async () => {
    const owner = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz", authorId: owner.id },
    });
    const ownerReq = buildAuthedRequester(owner);

    const { status } = await ownerReq.delete(`/quizzes/${quiz.id}/tags/99999`);
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.delete("/quizzes/1/tags/1");
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.delete("/quizzes/1/tags/1");
    assert.strictEqual(status, 403);
  });
});

// ---------------------------------------------------------------------------
// POST /api/quizzes/:id/attempts
// ---------------------------------------------------------------------------

describe("[POST] /api/quizzes/:id/attempts", () => {
  it("should create an attempt for an authenticated user", async () => {
    const author = await makeUser("author");
    const member = await makeUser("member");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz Attempt", authorId: author.id },
    });
    const memberReq = buildAuthedRequester(member);

    const { data: attempt, status } = await memberReq.post(
      `/quizzes/${quiz.id}/attempts`,
      { userScore: 8, maxPossibleScore: 10 },
    );
    assert.strictEqual(status, 201);
    assert.strictEqual(attempt.userScore, 8);
    assert.strictEqual(attempt.userId, member.id);
    assert.strictEqual(attempt.quizId, quiz.id);
  });

  it("should return 404 if quiz does not exist", async () => {
    const member = await makeUser("member");
    const memberReq = buildAuthedRequester(member);

    const { status } = await memberReq.post("/quizzes/99999/attempts", {
      userScore: 5,
      maxPossibleScore: 10,
    });
    assert.strictEqual(status, 404);
  });

  it("should return 400 if body is invalid", async () => {
    const author = await makeUser("author");
    const member = await makeUser("member");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz", authorId: author.id },
    });
    const memberReq = buildAuthedRequester(member);

    const { status } = await memberReq.post(
      `/quizzes/${quiz.id}/attempts`,
      {},
    );
    assert.strictEqual(status, 400);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.post(
      "/quizzes/1/attempts",
      { userScore: 5, maxPossibleScore: 10 },
    );
    assert.strictEqual(status, 401);
  });
});

// ---------------------------------------------------------------------------
// GET /api/quizzes/:id/attempts
// ---------------------------------------------------------------------------

describe("[GET] /api/quizzes/:id/attempts", () => {
  it("should return attempts for quiz as admin", async () => {
    const admin = await makeUser("admin");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz Attempts", authorId: admin.id },
    });
    const member = await makeUser("member");
    await prisma.attempt.create({
      data: {
        quizId: quiz.id,
        userId: member.id,
        userScore: 5,
        maxPossibleScore: 10,
      },
    });
    const adminReq = buildAuthedRequester(admin);

    const { data: attempts, status } = await adminReq.get(
      `/quizzes/${quiz.id}/attempts`,
    );
    assert.strictEqual(status, 200);
    assert.strictEqual(attempts.length, 1);
  });

  it("should allow quiz author to see attempts on their quiz", async () => {
    const author = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz", authorId: author.id },
    });
    const member = await makeUser("member");
    await prisma.attempt.create({
      data: {
        quizId: quiz.id,
        userId: member.id,
        userScore: 3,
        maxPossibleScore: 10,
      },
    });
    const authorReq = buildAuthedRequester(author);

    const { data: attempts, status } = await authorReq.get(
      `/quizzes/${quiz.id}/attempts`,
    );
    assert.strictEqual(status, 200);
    assert.strictEqual(attempts.length, 1);
  });

  it("should return 403 if author is not the quiz owner", async () => {
    const owner = await makeUser("author");
    const other = await makeUser("author");
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz", authorId: owner.id },
    });
    const otherReq = buildAuthedRequester(other);

    const { status } = await otherReq.get(`/quizzes/${quiz.id}/attempts`);
    assert.strictEqual(status, 403);
  });

  it("should return 404 if quiz does not exist", async () => {
    const admin = await makeUser("admin");
    const adminReq = buildAuthedRequester(admin);

    const { status } = await adminReq.get("/quizzes/99999/attempts");
    assert.strictEqual(status, 404);
  });

  it("should return 401 if no token", async () => {
    const { status } = await anonymousRequester.get("/quizzes/1/attempts");
    assert.strictEqual(status, 401);
  });

  it("should return 403 if authenticated as member", async () => {
    const { status } = await memberRequester.get("/quizzes/1/attempts");
    assert.strictEqual(status, 403);
  });
});
