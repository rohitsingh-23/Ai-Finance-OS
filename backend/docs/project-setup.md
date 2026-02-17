# Project Setup Documentation (AI Finance OS Backend)

This document explains how to install, run, and operate this backend in local/dev/prod environments.

## Monorepo note (important)

This backend lives under `backend/`.

Most commands in this doc assume your working directory is:

```bash
cd backend
```

## What this project is

- **Runtime**: Node.js + Express
- **Language**: TypeScript
- **DB**: Postgres
- **ORM**: Prisma
- **Validation**: Zod
- **Auth**: JWT access tokens (Bearer)
- **Logging**: Pino + `pino-http`

## Requirements

- **Node.js**: 20+
- **Postgres**: 15+ (or use Docker)
- **Docker**: optional (recommended for local Postgres)

## Environment variables

The repo includes `env.example`. Create your own `.env` file from it:

```bash
cp env.example .env
```

### Variables (what they do)

- **`NODE_ENV`**: `development` | `test` | `production`
- **`PORT`**: HTTP port for Express server
- **`CORS_ORIGIN`**: Allowed origin(s). Use `*` to allow all (only recommended in dev)
- **`JWT_ACCESS_SECRET`**: Secret used to sign/verify JWT access tokens
- **`JWT_ACCESS_TTL_SECONDS`**: Access token time-to-live in seconds
- **`DATABASE_URL`**: Postgres connection string (Prisma format)

## Install dependencies

```bash
npm i
```

## Database (local)

### Option A: Docker (recommended)

Start Postgres via the provided `docker-compose.yml`:

```bash
docker compose up -d
```

If you see `zsh: command not found: docker`, Docker isn’t installed (or not on your PATH). Use **Option B** below, or install Docker Desktop.

Default local DB credentials are:

- user: `postgres`
- password: `postgres`
- db: `aifinance`
- port: `5432`

### Option B: Run Postgres without Docker (macOS)

1. Install Postgres (Homebrew):

```bash
brew install postgresql@16
brew services start postgresql@16
```

If you get `command not found: brew`, install Homebrew first (see https://brew.sh) or use **Postgres.app** instead.

If you get `command not found: createdb` or `command not found: psql`, it means Postgres CLI tools aren’t installed or not on your PATH (installing via Homebrew or Postgres.app fixes this).

For Homebrew `postgresql@16`, the CLI is typically here (Apple Silicon):

```bash
/opt/homebrew/opt/postgresql@16/bin
```

or here (Intel Macs):

```bash
/usr/local/opt/postgresql@16/bin
```

You can run tools by full path, or add it to your `PATH` (zsh):

```bash
echo 'export PATH="$(brew --prefix postgresql@16)/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

2. Create the database:

```bash
createdb aifinance
```

3. Set `DATABASE_URL` in your `.env` (example):

Note: `.env` files **do not** evaluate shell expressions like `$(whoami)`. Put your username literally (example shown below).

```bash
DATABASE_URL="postgresql://YOUR_USERNAME@localhost:5432/aifinance?schema=public"
```

### Option C: Use an existing/remote Postgres

Point `DATABASE_URL` at your instance (managed DB, Supabase, Neon, etc).

Then run Prisma migrations as usual.

## Prisma workflow

### Generate client

```bash
npm run prisma:generate
```

### Create/apply migrations (development)

This creates a migration and applies it to your dev database:

```bash
npm run prisma:migrate
```

### Deploy migrations (production)

This applies existing migrations without creating new ones:

```bash
npm run prisma:deploy
```

### Prisma Studio (inspect data)

```bash
npm run prisma:studio
```

## Running the API

### Development (watch mode)

```bash
npm run dev
```

If you see `EADDRINUSE: address already in use`, it means the configured `PORT` (default `8080`) is already taken. Either stop the process using that port, or set a different port in `.env`, e.g. `PORT=8081`.

### Production build + run

```bash
npm run build
npm start
```

### Health check

- `GET /health` should return `{ ok: true, ... }`

## NPM scripts

From `package.json`:

- **`npm run dev`**: Run server with TS hot-reload (`tsx watch`)
- **`npm run build`**: Compile TypeScript to `dist/`
- **`npm start`**: Run compiled server
- **`npm run lint`**: ESLint checks
- **`npm run format`**: Prettier format
- **`npm run prisma:*`**: Prisma utilities

## Folder structure (how code is organized)

```
src/
  app.ts                 # Express app wiring (middleware, routes)
  server.ts              # HTTP server + graceful shutdown
  routes.ts              # Module router mounting
  config/
    env.ts               # Env parsing/validation (Zod)
  middleware/
    errorHandler.ts      # Central error handler (AppError + ZodError)
    notFound.ts          # 404 handler
    requestId.ts         # x-request-id propagation
    requestLogger.ts     # pino-http request logs
    requireAuth.ts       # JWT auth guard
    validate.ts          # Zod request validation middleware
  modules/
    auth/                # auth router/controller/service + schemas
    transaction/         # transactions CRUD
    budget/              # budgets CRUD
    analytics/           # summary endpoints
    ai/                  # AI endpoints (currently deterministic stub)
  prisma/
    client.ts            # PrismaClient singleton
  types/
    express.d.ts         # Express Request augmentation
  utils/
    httpErrors.ts        # AppError type
    logger.ts            # Pino logger
prisma/
  schema.prisma          # DB schema
docs/
  prisma-schema.md       # Schema documentation
  project-setup.md       # This doc
```

## API usage notes

### Auth

- Login/register returns an `accessToken`
- Use it as:
  - `Authorization: Bearer <token>`

### Ownership / multi-tenancy

Routes under `/transactions`, `/budgets`, `/analytics`, `/ai` require auth and are **scoped to the authenticated user**.

## Docker (API)

### Build image

```bash
docker build -t ai-finance-os-backend:local .
```

### Run container

Make sure `DATABASE_URL` is reachable from inside the container (often via compose networking).

## Production checklist (practical)

- **Secrets**:
  - Set a strong `JWT_ACCESS_SECRET` (min 16 chars; use much more in prod)
  - Do not commit `.env`
- **CORS**:
  - Set `CORS_ORIGIN` to your frontend origin(s)
- **Database**:
  - Use managed Postgres
  - Enable backups + PITR if available
- **Migrations**:
  - Use `npm run prisma:deploy` during deploy
- **Observability**:
  - Ship logs from stdout (Pino JSON) to your log stack
- **Security**:
  - Keep rate limits appropriate for your traffic profile
  - Use HTTPS at the edge (load balancer / reverse proxy)

