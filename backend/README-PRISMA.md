# Backend / Prisma notes

1. Copier .env.example -> .env et ajuster DATABASE_URL
2. Installer deps (depuis monorepo root):
   pnpm install
3. Générer Prisma client:
   pnpm --filter backend prisma:generate
4. Créer migration initiale (local):
   pnpm --filter backend prisma:migrate:dev
5. Lancer backend:
   pnpm --filter backend start:dev

Notes:
- Pour pgvector (embedding) on pourra ajouter une migration SQL qui active l'extension:
  CREATE EXTENSION IF NOT EXISTS vector;
  Puis usage via Prisma raw queries (ou un provider prismavector si disponible).