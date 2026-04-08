// Échantillonnage (seeding)

import argon2 from "argon2";
import { prisma } from "./index.ts";

const hashedPassword = await argon2.hash("Passw0rd!");

// Users
await prisma.user.createMany({
  data: [
    {
      firstname: "Alice",
      lastname: "Oclock",
      email: "alice@oclock.io",
      password: hashedPassword,
    },
    {
      firstname: "Bob",
      lastname: "Oclock",
      email: "bob@oclock.io",
      password: hashedPassword,
    },
  ],
});

// Levels
await prisma.level.createMany({
  data: [{ name: "Débutant" }, { name: "Confirmé" }],
});

console.log(`📊 Échantillonnage effectué avec succès.`);
