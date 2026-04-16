# Proxy et Reverse Proxy en développement web

## Le Proxy (proxy forward)

### Définition

Un **proxy** (ou proxy forward) est un serveur intermédiaire qui se place **entre le client et internet**. Le client envoie ses requêtes au proxy, qui les transmet ensuite aux serveurs cibles.

```
Client  →  Proxy  →  Internet / Serveur cible
```

### À quoi ça sert ?

| Usage                             | Description                                               |
| --------------------------------- | --------------------------------------------------------- |
| **Anonymat**                      | Le serveur cible voit l'IP du proxy, pas celle du client  |
| **Filtrage**                      | Bloquer l'accès à certains sites (entreprises, écoles)    |
| **Cache**                         | Stocker les réponses pour accélérer les requêtes répétées |
| **Contournement de restrictions** | Accéder à des ressources géoblocées                       |
| **Contrôle des sorties**          | Surveiller et logger le trafic sortant d'un réseau        |

### En développement web

Le proxy est souvent utilisé côté **outillage/dev** :

- **Webpack Dev Server / Vite** permettent de configurer un proxy local pour rediriger les appels API vers un backend distant, évitant ainsi les problèmes de **CORS** :

```js
// vite.config.js
export default {
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
};
```

---

## Le Reverse Proxy

### Définition

Un **reverse proxy** est un serveur intermédiaire qui se place **devant un ou plusieurs serveurs backend**. C'est lui qui reçoit les requêtes des clients et les redistribue vers les serveurs appropriés — le client ne connaît pas les serveurs réels.

```
Client  →  Reverse Proxy  →  Serveur(s) backend
```

### À quoi ça sert ?

| Usage                   | Description                                                  |
| ----------------------- | ------------------------------------------------------------ |
| **Load balancing**      | Répartir les requêtes entre plusieurs serveurs               |
| **SSL/TLS termination** | Gérer le HTTPS en un seul point                              |
| **Cache**               | Mettre en cache les réponses pour soulager les backends      |
| **Sécurité**            | Masquer l'architecture interne, protéger contre les attaques |
| **Compression**         | Compresser les réponses (gzip) avant envoi                   |
| **Routing**             | Diriger `/api/*` vers un service, `/static/*` vers un autre  |

### En développement web

Le reverse proxy est central en **production** :

- **Nginx** est l'outil le plus courant pour faire du reverse proxy :

```nginx
server {
    listen 80;
    server_name monapp.com;

    # Redirige vers le serveur Node.js
    location /api/ {
        proxy_pass http://localhost:3000;
    }

    # Sert les fichiers statiques du front
    location / {
        root /var/www/dist;
        try_files $uri /index.html;
    }
}
```

- **Traefik** est une alternative moderne, très utilisée avec Docker/Kubernetes.

---

## Proxy vs Reverse Proxy — Résumé visuel

```
PROXY FORWARD
─────────────────────────────────────────────────────
  [Client A] ──┐
  [Client B] ──┼──► [PROXY] ──► [Serveur cible]
  [Client C] ──┘
               ↑
       Protège les clients
       (côté client)

REVERSE PROXY
─────────────────────────────────────────────────────
                         ┌──► [Backend A]
  [Client] ──► [R.PROXY] ┼──► [Backend B]
                         └──► [Backend C]
                    ↑
          Protège et distribue vers les backends
          (côté serveur)
```

|                        | Proxy                         | Reverse Proxy                     |
| ---------------------- | ----------------------------- | --------------------------------- |
| **Protège**            | Le client                     | Le(s) serveur(s)                  |
| **Placé côté**         | Client                        | Serveur                           |
| **Connu du serveur ?** | Non                           | Oui (c'est lui le point d'entrée) |
| **Usage typique**      | Filtrage, anonymat, dev local | Production, load balancing, HTTPS |

---

## Outils courants

### Proxy

- `http-proxy-middleware` (Node.js)
- Configuration intégrée dans **Vite**, **Webpack**, **Create React App**

### Reverse Proxy

- **Nginx** — le standard en production
- **Apache HTTP Server** — mode `mod_proxy`
- **Traefik** — natif Docker/K8s
- **Caddy** — configuration simple, HTTPS automatique
- **HAProxy** — très performant pour le load balancing

---

> **En résumé :** le proxy agit pour le compte du _client_, le reverse proxy agit pour le compte du _serveur_. En dev web, vous utiliserez souvent un proxy local pour contourner le CORS, et un reverse proxy en production pour router le trafic et gérer le HTTPS.
