# AI Finance OS (Monorepo)

This repository is set up as a monorepo with separate frontend/backend projects.

## Repo layout

```
backend/   # Express + TypeScript + Prisma API
frontend/  # (if/when added) UI app
```

## Backend quickstart

See `backend/README.md` for the full backend guide.

From the repo root:

```bash
cd backend
cp env.example .env
npm i
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Health check: `GET http://localhost:8080/health`

