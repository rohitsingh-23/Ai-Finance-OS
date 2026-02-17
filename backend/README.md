# AI Finance OS Backend

Production-ready Node.js backend using **Express + TypeScript + Prisma**.

## Requirements

- Node.js 20+
- Postgres 15+

## Quickstart (local)

Run these commands from the repo root:

```bash
cd backend
```

1. Copy env vars:

```bash
cp env.example .env
```

2. Install deps and generate Prisma client:

```bash
npm i
npm run prisma:generate
```

3. Start Postgres (docker):

```bash
docker compose up -d
```

4. Run migrations:

```bash
npm run prisma:migrate
```

5. Start API:

```bash
npm run dev
```

- Health check: `GET /health`

## Folder structure

```
src/
  app.ts
  server.ts
  config/
  middleware/
  modules/
    auth/
    transaction/
    budget/
    analytics/
    ai/
  prisma/
  utils/
prisma/
  schema.prisma
```

## Documentation

- Prisma schema: `docs/prisma-schema.md`
- Project setup: `docs/project-setup.md`

## Postman

Import these into Postman:

- Collection: `postman/AI Finance OS Backend.postman_collection.json`
- Environment: `postman/AI Finance OS Backend.local.postman_environment.json`
