import assert from "node:assert";
import { describe, it } from "node:test";
import { prisma } from "../models/index.ts";
import {
  adminRequester,
  memberRequester,
  authorRequester,
  buildAuthedRequester,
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

// ---------------------------------------------------------------------------
// GET /api/users/:id/profile
// ---------------------------------------------------------------------------

describe("[GET] /api/users/:id/profile", () => {
  it("should return a user profile without password", async () => {
    const user = await prisma.user.create({
      data: {
        firstname: "Alice",
        lastname: "Profile",
        email: "alice_profile@test.io",
        password: "hashed",
      },
    });

    const { data, status } = await memberRequester.get(
      `/users/${user.id}/profile`,
    );
    assert.strictEqual(status, 200);
    assert.strictEqual(data.email, "alice_profile@test.io");
    assert.strictEqual(data.password, undefined);
  });

  it("should return 404 if user does not exist", async () => {
    const { status } = await adminRequester.get("/users/99999/profile");
    assert.strictEqual(status, 404);
  });

  it("should return 200 if authenticated as author", async () => {
    const user = await prisma.user.create({
      data: {
        firstname: "Bob",
        lastname: "Profile",
        email: "bob_profile@test.io",
        password: "hashed",
      },
    });

    const { status } = await authorRequester.get(`/users/${user.id}/profile`);
    assert.strictEqual(status, 200);
  });

  it("should return 401 if no token", async () => {
    const { status } = await fetch("http://localhost:7357/api/users/1/profile");
    assert.strictEqual(status, 401);
  });
});

// ---------------------------------------------------------------------------
// GET /api/users/:id/attempts
// ---------------------------------------------------------------------------

describe("[GET] /api/users/:id/attempts", () => {
  it("should return a member's own attempts", async () => {
    const member = await prisma.user.create({
      data: {
        firstname: "Member",
        lastname: "Test",
        email: "member_attempts@test.io",
        password: "hashed",
        role: "member",
      },
    });
    const author = await prisma.user.create({
      data: {
        firstname: "Author",
        lastname: "Test",
        email: "author_attempts@test.io",
        password: "hashed",
        role: "author",
      },
    });
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz", authorId: author.id },
    });
    await prisma.attempt.create({
      data: { userId: member.id, quizId: quiz.id, userScore: 5, maxPossibleScore: 10 },
    });
    const memberReq = buildAuthedRequester(member);

    const { data: attempts, status } = await memberReq.get(
      `/users/${member.id}/attempts`,
    );
    assert.strictEqual(status, 200);
    assert.strictEqual(attempts.length, 1);
    assert.strictEqual(attempts[0].userScore, 5);
  });

  it("should return 403 if member tries to see another user's attempts", async () => {
    const member = await prisma.user.create({
      data: {
        firstname: "Member",
        lastname: "Restricted",
        email: "member_restricted@test.io",
        password: "hashed",
        role: "member",
      },
    });
    const otherUser = await prisma.user.create({
      data: {
        firstname: "Other",
        lastname: "User",
        email: "other_user@test.io",
        password: "hashed",
      },
    });
    const memberReq = buildAuthedRequester(member);

    const { status } = await memberReq.get(`/users/${otherUser.id}/attempts`);
    assert.strictEqual(status, 403);
  });

  it("should return admin's view of any user attempts", async () => {
    const targetUser = await prisma.user.create({
      data: {
        firstname: "Target",
        lastname: "User",
        email: "target_user@test.io",
        password: "hashed",
      },
    });
    const admin = await prisma.user.create({
      data: {
        firstname: "Admin",
        lastname: "Test",
        email: "admin_attempts@test.io",
        password: "hashed",
        role: "admin",
      },
    });
    const quiz = await prisma.quiz.create({
      data: { title: "Quiz", authorId: admin.id },
    });
    await prisma.attempt.create({
      data: { userId: targetUser.id, quizId: quiz.id, userScore: 7, maxPossibleScore: 10 },
    });
    const adminReq = buildAuthedRequester(admin);

    const { data: attempts, status } = await adminReq.get(
      `/users/${targetUser.id}/attempts`,
    );
    assert.strictEqual(status, 200);
    assert.strictEqual(attempts.length, 1);
  });

  it("should return author's view limited to their quiz attempts", async () => {
    const author = await prisma.user.create({
      data: {
        firstname: "Author",
        lastname: "View",
        email: "author_view@test.io",
        password: "hashed",
        role: "author",
      },
    });
    const otherAuthor = await prisma.user.create({
      data: {
        firstname: "Other",
        lastname: "Author",
        email: "other_author@test.io",
        password: "hashed",
        role: "author",
      },
    });
    const member = await prisma.user.create({
      data: {
        firstname: "Member",
        lastname: "Attempted",
        email: "member_attempted@test.io",
        password: "hashed",
      },
    });
    const myQuiz = await prisma.quiz.create({
      data: { title: "My Quiz", authorId: author.id },
    });
    const otherQuiz = await prisma.quiz.create({
      data: { title: "Other Quiz", authorId: otherAuthor.id },
    });
    await prisma.attempt.createMany({
      data: [
        { userId: member.id, quizId: myQuiz.id, userScore: 5, maxPossibleScore: 10 },
        { userId: member.id, quizId: otherQuiz.id, userScore: 3, maxPossibleScore: 10 },
      ],
    });
    const authorReq = buildAuthedRequester(author);

    const { data: attempts, status } = await authorReq.get(
      `/users/${member.id}/attempts`,
    );
    // L'auteur ne voit que les tentatives sur son quiz
    assert.strictEqual(status, 200);
    assert.strictEqual(attempts.length, 1);
    assert.strictEqual(attempts[0].quizId, myQuiz.id);
  });

  it("should return 401 if no token", async () => {
    const { status } = await fetch("http://localhost:7357/api/users/1/attempts");
    assert.strictEqual(status, 401);
  });
});
