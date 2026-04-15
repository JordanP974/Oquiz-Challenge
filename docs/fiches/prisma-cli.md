# Prisma CLI — Fiche de référence `v7`

> **Nouveauté v7 :** les variables d'environnement ne sont plus chargées automatiquement.  
> Utiliser `dotenv/config` ou configurer `prisma.config.ts` avec `defineConfig()`.  
> L'option `--skip-generate` a été supprimée de `migrate dev` et `db push`.

---

## Installation

```bash
npm install -D prisma
npx prisma --version
```

---

## Initialisation

| Commande                                       | Description                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------- |
| `prisma init`                                  | Initialise un projet Prisma : crée `prisma/schema.prisma` et `prisma.config.ts` |
| `prisma init --datasource-provider sqlite`     | Idem avec SQLite comme base de données                                          |
| `prisma init --datasource-provider postgresql` | Idem avec PostgreSQL (valeur par défaut)                                        |
| `prisma init --db`                             | Crée une instance **Prisma Postgres cloud** (nécessite une authentification)    |
| `prisma init --prompt "..."`                   | Génère un schéma à partir d'une description et déploie sur Prisma Postgres      |

---

## Génération du client

| Commande          | Description                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| `prisma generate` | Génère Prisma Client à partir du schéma. À relancer après chaque modification de `schema.prisma` |

---

## Base de données locale _(nouveau v7)_

| Commande                  | Description                                                       |
| ------------------------- | ----------------------------------------------------------------- |
| `prisma dev`              | Démarre une instance **Prisma Postgres locale** (remplace Docker) |
| `prisma dev --name <nom>` | Démarre une instance avec un nom spécifique                       |
| `prisma dev --detach`     | Lance l'instance en arrière-plan                                  |
| `prisma dev ls`           | Liste les instances locales en cours                              |
| `prisma dev stop <nom>`   | Arrête une instance locale                                        |
| `prisma dev rm <nom>`     | Supprime les données d'une instance locale                        |

---

## Schéma & base de données

| Commande                                | Description                                                                     |
| --------------------------------------- | ------------------------------------------------------------------------------- |
| `prisma db pull`                        | **Introspecte** la base de données et met à jour `schema.prisma` en conséquence |
| `prisma db push`                        | **Pousse le schéma** vers la base sans créer de migration (prototypage rapide)  |
| `prisma db seed`                        | Exécute le **script de seed** défini dans `prisma.config.ts`                    |
| `prisma db execute --file ./script.sql` | Exécute du **SQL brut** directement sur la base                                 |

---

## Migrations

| Commande                                       | Description                                                                |
| ---------------------------------------------- | -------------------------------------------------------------------------- |
| `prisma migrate dev`                           | Crée et applique une migration en **développement**                        |
| `prisma migrate dev --name <nom>`              | Idem avec un nom de migration explicite                                    |
| `prisma migrate dev --create-only`             | Génère le fichier SQL **sans l'appliquer**                                 |
| `prisma migrate deploy`                        | Applique les migrations en attente en **production / CI-CD**               |
| `prisma migrate reset`                         | Réinitialise la base et rejoue toutes les migrations depuis zéro           |
| `prisma migrate status`                        | Affiche l'état des migrations (appliquées / en attente)                    |
| `prisma migrate diff`                          | Compare deux états de schéma et affiche le SQL de différence               |
| `prisma migrate resolve --applied <migration>` | Marque manuellement une migration comme appliquée (résolution de conflits) |

---

## Outils

| Commande                | Description                                                                     |
| ----------------------- | ------------------------------------------------------------------------------- |
| `prisma studio`         | Lance l'**interface web** pour visualiser et éditer les données _(amélioré v7)_ |
| `prisma validate`       | Valide la syntaxe de `schema.prisma`                                            |
| `prisma format`         | Formate `schema.prisma` selon les conventions Prisma                            |
| `prisma version`        | Affiche la version du CLI, du client et des binaires                            |
| `prisma version --json` | Idem au format JSON                                                             |
| `prisma debug`          | Affiche les informations de debug (environnement, chemins, variables)           |

---

## Configuration `prisma.config.ts` _(v7)_

```typescript
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
```

---

## Bases de données supportées

| Provider        | Valeur            |
| --------------- | ----------------- |
| Prisma Postgres | `prisma+postgres` |
| PostgreSQL      | `postgresql`      |
| MySQL           | `mysql`           |
| SQLite          | `sqlite`          |
| SQL Server      | `sqlserver`       |
| MongoDB         | `mongodb`         |
| CockroachDB     | `cockroachdb`     |

---

_Documentation officielle : [prisma.io/docs/orm/reference/prisma-cli-reference](https://www.prisma.io/docs/orm/reference/prisma-cli-reference)_
