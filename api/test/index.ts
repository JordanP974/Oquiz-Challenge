import type { User } from "../src/models/index.ts";

// API BASE URL pour les tests
export const apiBaseUrl = `http://localhost:${process.env.PORT}/api`;

// Utilitaire pour fabriquer un faux utilisateur
let fakeUserId = 0;
export function generateFakeUser(user?: Partial<User>): User {
  fakeUserId++;
  return {
    id: fakeUserId,
    firstname: "firstname",
    lastname: "lastname",
    email: `user${fakeUserId}@oclock.io`,
    password: "P4$$w0rd",
    created_at: new Date(),
    updated_at: new Date(),
    ...user
  };
};
