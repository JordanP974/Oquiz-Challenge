import axios from "axios";
import { generateAuthTokens } from "../src/lib/tokens.ts";
import type { User } from "../src/models/index.ts";

// API BASE URL pour les tests
export const apiBaseUrl = `http://localhost:${process.env.PORT}/api`;

let fakeUserId = 0;

// https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Operators/Spread_syntax
export function generateFakeUser(user?: Partial<User>): User {
  fakeUserId++;
  return {
    id: fakeUserId,
    firstname: "firstname",
    lastname: "lastname",
    email: `user${fakeUserId}@oclock.io`,
    password: "P4$$word!1984",
    role: "member",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...user,
  };
}

export const memberRequester = buildAuthedRequester(generateFakeUser());
export const authorRequester = buildAuthedRequester(
  generateFakeUser({ role: "author" }),
);
export const adminRequester = buildAuthedRequester(
  generateFakeUser({ role: "admin" }),
);

export const anonymousRequester = axios.create({
  baseURL: apiBaseUrl,
  validateStatus: () => true,
});

export function buildAuthedRequester(user: User) {
  const { accessToken } = generateAuthTokens(user);

  return axios.create({
    baseURL: apiBaseUrl,
    headers: { Authorization: `Bearer ${accessToken.token}` },
    validateStatus: () => true,
  });
}
