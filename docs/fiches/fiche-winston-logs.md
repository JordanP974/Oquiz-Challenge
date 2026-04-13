# Logs & Winston — Fiche explicative

## Qu'est-ce qu'un log ?

Un **log** (ou journal) est un enregistrement horodaté d'un événement survenu dans une application. Les logs permettent de :

- Suivre l'exécution d'un programme
- Diagnostiquer des erreurs et bugs
- Monitorer les performances
- Auditer les actions utilisateurs

---

## Les niveaux de log

Les niveaux définissent la **gravité** d'un message. Winston suit la convention RFC 5424 :

| Niveau | Valeur | Usage |
|--------|--------|-------|
| `error` | 0 | Erreurs critiques nécessitant une intervention |
| `warn` | 1 | Avertissements non bloquants |
| `info` | 2 | Informations générales sur le déroulement |
| `http` | 3 | Requêtes HTTP |
| `verbose` | 4 | Détails supplémentaires |
| `debug` | 5 | Informations de débogage |
| `silly` | 6 | Niveau le plus verbeux |

> Un logger configuré à un niveau donné affichera **ce niveau et tous ceux au-dessus** (valeur plus petite).  
> Exemple : niveau `warn` → affiche `error` et `warn` uniquement.

---

## Winston — Présentation

**Winston** est la bibliothèque de logging la plus populaire pour Node.js. Elle est modulaire, flexible et supporte plusieurs sorties simultanées (*transports*).

### Installation

```bash
npm install winston
```

---

## Utilisation de base

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'app.log' })
  ]
});

logger.info('Serveur démarré sur le port 3000');
logger.warn('Mémoire disponible faible');
logger.error('Connexion à la base de données échouée', { code: 500 });
```

---

## Les Transports

Un **transport** est une destination où les logs sont envoyés. Winston en propose plusieurs nativement :

| Transport | Description |
|-----------|-------------|
| `Console` | Affiche dans le terminal |
| `File` | Écrit dans un fichier |
| `Http` | Envoie vers une URL (webhook, etc.) |
| `Stream` | Écrit dans un flux Node.js |

### Exemple — Séparer errors et infos

```javascript
transports: [
  new winston.transports.File({ filename: 'error.log', level: 'error' }),
  new winston.transports.File({ filename: 'combined.log' }),
  new winston.transports.Console({ level: 'debug' })
]
```

---

## Les Formats

Winston permet de **formater** les messages de log via `winston.format` :

```javascript
const { combine, timestamp, printf, colorize, json } = winston.format;

// Format personnalisé lisible
const myFormat = printf(({ level, message, timestamp }) => {
  return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
});

const logger = winston.createLogger({
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    myFormat
  ),
  transports: [new winston.transports.Console()]
});
```

### Formats courants

| Format | Effet |
|--------|-------|
| `json()` | Sortie JSON structurée |
| `simple()` | `level: message` |
| `colorize()` | Couleurs dans le terminal |
| `timestamp()` | Ajoute l'heure |
| `prettyPrint()` | JSON indenté lisible |
| `errors({ stack: true })` | Inclut la stack trace |

---

## Ajouter des métadonnées

```javascript
// Métadonnées globales (présentes dans tous les logs)
const logger = winston.createLogger({
  defaultMeta: { service: 'user-service', env: process.env.NODE_ENV }
});

// Métadonnées par message
logger.info('Utilisateur connecté', { userId: 42, ip: '192.168.1.1' });
```

---

## Gestion des exceptions non capturées

```javascript
const logger = winston.createLogger({
  transports: [new winston.transports.File({ filename: 'combined.log' })],
  exceptionHandlers: [
    new winston.transports.File({ filename: 'exceptions.log' })
  ],
  rejectionHandlers: [
    new winston.transports.File({ filename: 'rejections.log' })
  ]
});
```

---

## Créer un logger réutilisable (module)

```javascript
// logger.js
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.errors({ stack: true }),
    winston.format.timestamp(),
    process.env.NODE_ENV === 'production'
      ? winston.format.json()
      : winston.format.combine(
          winston.format.colorize(),
          winston.format.simple()
        )
  ),
  defaultMeta: { service: 'mon-app' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

module.exports = logger;
```

```javascript
// Dans un autre fichier
const logger = require('./logger');
logger.info('Module chargé');
```

---

## Bonnes pratiques

- **Ne jamais logger de données sensibles** : mots de passe, tokens, numéros de carte
- **Utiliser le bon niveau** : réserver `error` aux vraies erreurs, `debug` au développement
- **Structurer les logs en JSON** en production pour faciliter l'indexation (ELK, Datadog…)
- **Configurer le niveau via variable d'environnement** : `LOG_LEVEL=debug node app.js`
- **Rotation des fichiers** : utiliser `winston-daily-rotate-file` pour éviter des fichiers trop volumineux

### Rotation des fichiers de log

```bash
npm install winston-daily-rotate-file
```

```javascript
const DailyRotateFile = require('winston-daily-rotate-file');

new DailyRotateFile({
  filename: 'logs/app-%DATE%.log',
  datePattern: 'YYYY-MM-DD',
  maxSize: '20m',
  maxFiles: '14d'  // conserver 14 jours
})
```

---

## Résumé rapide

```
winston.createLogger()
├── level        → niveau minimum affiché
├── format       → mise en forme des messages
├── defaultMeta  → métadonnées globales
└── transports   → où écrire les logs
    ├── Console  → terminal
    ├── File     → fichier
    └── Http     → endpoint distant
```
