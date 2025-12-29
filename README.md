# GenCV - scaffold monorepo

But: fichier scaffold initial. Pour lancer en local :

1. Installer pnpm (https://pnpm.io/)
2. Installer deps : pnpm install
3. Démarrer Postgres+Redis (docker-compose up -d)
4. Backend :
   - configurer DATABASE_URL dans backend/.env (voir README infra)
   - pnpm --filter backend prisma:generate
   - pnpm --filter backend start:dev
5. Frontend :
   - pnpm --filter frontend dev

Prochaine étape : j'implémente Auth (Prisma + JWT), module CV CRUD et pipeline de génération PDF (worker + BullMQ).  