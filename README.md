# GenCV

Monorepo autour d'un outil de génération de CV. Le dépôt contient trois espaces de travail reliés
par pnpm : une API, une interface web et un worker de traitement asynchrone.

## Composants

- `backend/` : API NestJS. Authentification (module `auth`, JWT, hachage bcrypt) et gestion des CV
  (module `cv`, contrôleurs et DTO). Persistance par Prisma, migration initiale dans
  `backend/prisma/migrations`.
- `frontend/` : application Next.js.
- `worker/` : traitement en file d'attente avec BullMQ, pour les tâches longues comme la
  génération de documents.

## Stack

NestJS 10, Prisma 5, PostgreSQL, BullMQ, Next.js, pnpm workspaces, Docker Compose, GitHub Actions.

## Lancer le projet

```bash
pnpm install
docker-compose up -d          # PostgreSQL et Redis
pnpm --filter backend prisma:generate
pnpm dev                      # frontend + backend + worker
```

## État

Authentification et module CV en place côté API. Le worker et l'interface web progressent.
