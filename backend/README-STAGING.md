# Déploiement Staging (Render + Vercel) — guide rapide

Objectif : déployer frontend sur Vercel et backend + worker sur Render (staging).

1) Créer la branche staging et pousser les changements
- git checkout -b staging
- git add .
- git commit -m "chore: staging deploy files + health endpoint"
- git push -u origin staging

2) Frontend → Vercel
- Sur Vercel, import le repo GitHub et choisis le projet.
- Root/Framework : définir le root sur `frontend`.
- Build command : `pnpm build` (ou laisser Next.js par défaut)
- Ajoute la variable d'environnement :
  - NEXT_PUBLIC_API_URL = https://<backend-staging-url>/api
- Déploie. Vercel crée un domain staging/public preview.

3) Backend & Worker → Render
- Sur Render, connecte ton compte GitHub et sélectionne le repo.
- Crée un service Web (Backend):
  - Type: Web Service
  - Environment: Docker (ou Node if you prefer)
  - Branch: staging
  - Dockerfile: `backend/Dockerfile` (si présent)
  - Env vars: configure `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `JWT_SECRET`, optionally S3_* variables.
- Crée un Background Worker (Worker):
  - Type: Background Worker
  - Branch: staging
  - Dockerfile: `worker/Dockerfile`
  - Env vars: same as backend + PLAYWRIGHT_HEADLESS=true
- Crée un Managed Postgres (Render database) and a Redis instance (Render Redis or external Upstash).
- Start services.

4) Vérifier le staging
- Health check: GET https://<backend-staging-url>/api/health  → doit renvoyer status & checks.
- Frontend: ouvrir l'URL Vercel (utiliser NEXT_PUBLIC_API_URL vers le backend staging).
- Tester flows : register -> login -> create CV -> vérifier worker logs & pdfUrl.

5) Notes
- Render peut déployer automatiquement sur push sur la branche staging si configuré.
- Pour debugging, consulte logs Render & Vercel.
- Stocke les vraies valeurs d'environnement seulement dans Render/Vercel secrets (ne commit jamais de clés en clair).