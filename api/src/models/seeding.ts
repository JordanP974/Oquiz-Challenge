// Échantillonnage (seeding)

import argon2 from "argon2";
import { prisma } from "./index.ts";

const hashedPassword = await argon2.hash("Passw0rd!");

// ─── Levels ──────────────────────────────────────────────────────────────────

const [levelDebutant, levelIntermediaire, levelConfirme] =
  await Promise.all([
    prisma.level.create({ data: { name: "Débutant" } }),
    prisma.level.create({ data: { name: "Intermédiaire" } }),
    prisma.level.create({ data: { name: "Confirmé" } }),
    prisma.level.create({ data: { name: "Expert" } }),
  ]);

console.log("✔ Levels créés");

// ─── Users ───────────────────────────────────────────────────────────────────

const [alice, bob, charlie, diana, eve, frank] = await Promise.all([
  prisma.user.create({
    data: {
      firstname: "Alice",
      lastname: "Oclock",
      email: "alice@oclock.io",
      password: hashedPassword,
      role: "admin",
    },
  }),
  prisma.user.create({
    data: {
      firstname: "Bob",
      lastname: "Oclock",
      email: "bob@oclock.io",
      password: hashedPassword,
      role: "author",
    },
  }),
  prisma.user.create({
    data: {
      firstname: "Charlie",
      lastname: "Oclock",
      email: "charlie@oclock.io",
      password: hashedPassword,
      role: "author",
    },
  }),
  prisma.user.create({
    data: {
      firstname: "Diana",
      lastname: "Oclock",
      email: "diana@oclock.io",
      password: hashedPassword,
      role: "member",
    },
  }),
  prisma.user.create({
    data: {
      firstname: "Eve",
      lastname: "Oclock",
      email: "eve@oclock.io",
      password: hashedPassword,
      role: "member",
    },
  }),
  prisma.user.create({
    data: {
      firstname: "Frank",
      lastname: "Oclock",
      email: "frank@oclock.io",
      password: hashedPassword,
      role: "member",
    },
  }),
]);

// alice n'est pas utilisée dans les relations mais son enregistrement existe en base.
void alice;

console.log("✔ Users créés");

// ─── Tags ─────────────────────────────────────────────────────────────────────
// Les parents sont créés en premier, les enfants en second.

const [tagProgrammation, tagBDD] = await Promise.all([
  prisma.tag.create({ data: { name: "Programmation", color: "#3B82F6" } }),
  prisma.tag.create({ data: { name: "Base de données", color: "#8B5CF6" } }),
]);

const [tagJavaScript, tagTypeScript, tagSQL] = await Promise.all([
  prisma.tag.create({
    data: { name: "JavaScript", color: "#EAB308", parentTagId: tagProgrammation.id },
  }),
  prisma.tag.create({
    data: { name: "TypeScript", color: "#60A5FA", parentTagId: tagProgrammation.id },
  }),
  prisma.tag.create({
    data: { name: "SQL", color: "#F97316", parentTagId: tagBDD.id },
  }),
]);

const [tagReact] = await Promise.all([
  prisma.tag.create({
    data: { name: "React", color: "#06B6D4", parentTagId: tagJavaScript.id },
  }),
  prisma.tag.create({
    data: { name: "Node.js", color: "#22C55E", parentTagId: tagJavaScript.id },
  }),
]);

console.log("✔ Tags créés");

// ─── Quizzes ──────────────────────────────────────────────────────────────────

const quizJS = await prisma.quiz.create({
  data: {
    title: "JavaScript : les fondamentaux",
    description:
      "Testez vos connaissances sur les bases du langage JavaScript : variables, types, méthodes de tableaux.",
    authorId: bob.id,
    questions: {
      create: [
        {
          description: "Quel mot-clé permet de déclarer une variable qui ne peut pas être réassignée ?",
          anecdote: "const n'empêche pas la mutation d'un objet, seulement sa réassignation.",
          wikiLink: "https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Statements/const",
          levelId: levelDebutant.id,
          choices: {
            create: [
              { description: "var", isValid: false },
              { description: "let", isValid: false },
              { description: "const", isValid: true },
              { description: "function", isValid: false },
            ],
          },
        },
        {
          description: "Quelle est la valeur retournée par typeof null ?",
          anecdote: "C'est un bug historique de JavaScript datant de 1995, jamais corrigé pour des raisons de rétrocompatibilité.",
          levelId: levelIntermediaire.id,
          choices: {
            create: [
              { description: '"null"', isValid: false },
              { description: '"undefined"', isValid: false },
              { description: '"object"', isValid: true },
              { description: '"string"', isValid: false },
            ],
          },
        },
        {
          description: "Que retourne [1, 2, 3].map(x => x * 2) ?",
          levelId: levelDebutant.id,
          choices: {
            create: [
              { description: "[1, 4, 9]", isValid: false },
              { description: "[2, 4, 6]", isValid: true },
              { description: "[1, 2, 3]", isValid: false },
              { description: "undefined", isValid: false },
            ],
          },
        },
      ],
    },
  },
});

const quizTS = await prisma.quiz.create({
  data: {
    title: "TypeScript : les types avancés",
    description:
      "Maîtrisez les types génériques, les utilitaires et les opérateurs TypeScript.",
    authorId: bob.id,
    questions: {
      create: [
        {
          description: "Quel opérateur TypeScript affirme qu'une valeur n'est pas null ou undefined ?",
          anecdote: "Cet opérateur s'appelle le Non-null assertion operator. À utiliser avec parcimonie.",
          levelId: levelIntermediaire.id,
          choices: {
            create: [
              { description: "??", isValid: false },
              { description: "?.", isValid: false },
              { description: "!", isValid: true },
              { description: "&", isValid: false },
            ],
          },
        },
        {
          description: "Quel type utilitaire rend toutes les propriétés d'un type optionnelles ?",
          anecdote: "Partial<T> est l'opposé de Required<T> qui rend toutes les propriétés obligatoires.",
          wikiLink: "https://www.typescriptlang.org/docs/handbook/utility-types.html",
          levelId: levelConfirme.id,
          choices: {
            create: [
              { description: "Required<T>", isValid: false },
              { description: "Partial<T>", isValid: true },
              { description: "Readonly<T>", isValid: false },
              { description: "Pick<T, K>", isValid: false },
            ],
          },
        },
        {
          description: "Qu'est-ce qu'un type union en TypeScript ?",
          levelId: levelIntermediaire.id,
          choices: {
            create: [
              { description: "Un type qui hérite d'un autre type", isValid: false },
              { description: "Un type qui combine les propriétés de deux objets", isValid: false },
              { description: "Un type qui peut être l'un ou l'autre de plusieurs types", isValid: true },
              { description: "Un type réservé aux fonctions", isValid: false },
            ],
          },
        },
      ],
    },
  },
});

const quizSQL = await prisma.quiz.create({
  data: {
    title: "SQL : interroger une base de données",
    description:
      "Quiz sur les requêtes SQL fondamentales : SELECT, WHERE, JOIN et manipulation des données.",
    authorId: charlie.id,
    questions: {
      create: [
        {
          description: "Quel mot-clé SQL permet de filtrer les lignes d'une requête ?",
          levelId: levelDebutant.id,
          choices: {
            create: [
              { description: "FROM", isValid: false },
              { description: "SELECT", isValid: false },
              { description: "WHERE", isValid: true },
              { description: "ORDER BY", isValid: false },
            ],
          },
        },
        {
          description: "Quelle jointure retourne uniquement les lignes communes aux deux tables ?",
          anecdote: "L'INNER JOIN est la jointure la plus courante. Une LEFT JOIN conserve toutes les lignes de la table gauche même sans correspondance.",
          levelId: levelIntermediaire.id,
          choices: {
            create: [
              { description: "LEFT JOIN", isValid: false },
              { description: "RIGHT JOIN", isValid: false },
              { description: "INNER JOIN", isValid: true },
              { description: "FULL OUTER JOIN", isValid: false },
            ],
          },
        },
        {
          description: "Quelle commande supprime toutes les lignes d'une table sans la supprimer ?",
          anecdote: "TRUNCATE est plus rapide que DELETE sans clause WHERE car elle ne journalise pas chaque ligne supprimée.",
          levelId: levelDebutant.id,
          choices: {
            create: [
              { description: "DROP TABLE", isValid: false },
              { description: "DELETE FROM table", isValid: false },
              { description: "TRUNCATE TABLE", isValid: true },
              { description: "ALTER TABLE", isValid: false },
            ],
          },
        },
      ],
    },
  },
});

const quizReact = await prisma.quiz.create({
  data: {
    title: "React : les Hooks essentiels",
    description:
      "Évaluez votre maîtrise des Hooks React : useState, useEffect, useCallback et leurs subtilités.",
    authorId: charlie.id,
    questions: {
      create: [
        {
          description: "Quel Hook React permet de gérer l'état local d'un composant fonctionnel ?",
          levelId: levelDebutant.id,
          choices: {
            create: [
              { description: "useEffect", isValid: false },
              { description: "useState", isValid: true },
              { description: "useContext", isValid: false },
              { description: "useRef", isValid: false },
            ],
          },
        },
        {
          description: "Que représente le second argument passé à useEffect ?",
          anecdote: "Passer un tableau vide [] équivaut au componentDidMount des composants classe : l'effet ne s'exécute qu'une seule fois.",
          wikiLink: "https://fr.react.dev/reference/react/useEffect",
          levelId: levelIntermediaire.id,
          choices: {
            create: [
              { description: "Un callback de nettoyage", isValid: false },
              { description: "Un objet de configuration", isValid: false },
              { description: "Un tableau de dépendances", isValid: true },
              { description: "Une valeur d'état initiale", isValid: false },
            ],
          },
        },
        {
          description: "Quel Hook mémoïse une fonction pour éviter de la recréer à chaque rendu ?",
          anecdote: "useCallback(fn, deps) est équivalent à useMemo(() => fn, deps). Il est utile pour stabiliser les props de type fonction passées aux composants enfants.",
          levelId: levelConfirme.id,
          choices: {
            create: [
              { description: "useMemo", isValid: false },
              { description: "useCallback", isValid: true },
              { description: "useRef", isValid: false },
              { description: "useReducer", isValid: false },
            ],
          },
        },
      ],
    },
  },
});

console.log("✔ Quizzes, questions et choix créés");

// ─── QuizHasTag ───────────────────────────────────────────────────────────────

await prisma.quizHasTag.createMany({
  data: [
    { quizId: quizJS.id, tagId: tagJavaScript.id },
    { quizId: quizJS.id, tagId: tagProgrammation.id },
    { quizId: quizTS.id, tagId: tagTypeScript.id },
    { quizId: quizTS.id, tagId: tagProgrammation.id },
    { quizId: quizSQL.id, tagId: tagSQL.id },
    { quizId: quizSQL.id, tagId: tagBDD.id },
    { quizId: quizReact.id, tagId: tagReact.id },
    { quizId: quizReact.id, tagId: tagJavaScript.id },
  ],
});

console.log("✔ Tags associés aux quizzes");

// ─── Attempts ─────────────────────────────────────────────────────────────────

await prisma.attempt.createMany({
  data: [
    // Diana : JS (2/3) et SQL (1/3)
    { userId: diana.id, quizId: quizJS.id, userScore: 2, maxPossibleScore: 3 },
    { userId: diana.id, quizId: quizSQL.id, userScore: 1, maxPossibleScore: 3 },
    // Eve : JS (3/3) et React (2/3)
    { userId: eve.id, quizId: quizJS.id, userScore: 3, maxPossibleScore: 3 },
    { userId: eve.id, quizId: quizReact.id, userScore: 2, maxPossibleScore: 3 },
    // Frank : TypeScript (1/3) et React (3/3)
    { userId: frank.id, quizId: quizTS.id, userScore: 1, maxPossibleScore: 3 },
    { userId: frank.id, quizId: quizReact.id, userScore: 3, maxPossibleScore: 3 },
    // Deuxième passage de diana sur le quiz JS
    { userId: diana.id, quizId: quizJS.id, userScore: 3, maxPossibleScore: 3 },
  ],
});

console.log("✔ Tentatives créées");

// ─── Résumé ───────────────────────────────────────────────────────────────────

console.log(`
📊 Échantillonnage effectué avec succès.

  Niveaux     : 4  (Débutant, Intermédiaire, Confirmé, Expert)
  Utilisateurs: 6  (1 admin, 2 auteurs, 3 membres)  — mot de passe : Passw0rd!
  Tags        : 7  (2 racines, 5 enfants)
  Quiz        : 4  (3 questions chacun, 4 choix par question)
  Tentatives  : 7
`);

await prisma.$disconnect();
