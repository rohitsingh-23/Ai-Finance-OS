# Prisma Schema Documentation (Finance App)

This document describes the core data model for the finance backend (`backend/prisma/schema.prisma`), including:

- Model responsibilities and field semantics
- Relations and ownership boundaries
- Indexes/constraints added for performance and correctness
- Common query patterns the schema is optimized for

## Conventions

- **All money values** are stored as `Decimal @db.Decimal(14,2)` to avoid floating-point rounding.
- **Multi-tenant by design**: most models include `userId` and are always queried with a `userId` filter.
- **Timestamps**:
  - `createdAt` uses `@default(now())`
  - `updatedAt` uses `@updatedAt`
- **Deletes**: relations to `User` use `onDelete: Cascade` so user deletion removes owned data.

## Models

### `User`

Represents an account that owns transactions, budgets, and monthly summaries.

**Fields**

- **`id`**: UUID primary key.
- **`email`**: Unique login identifier.
- **`passwordHash`**: Hashed password (never store raw passwords).
- **`createdAt` / `updatedAt`**: Audit timestamps.

**Relations**

- **`transactions`**: One-to-many to `Transaction`.
- **`budgets`**: One-to-many to `Budget`.
- **`summaries`**: One-to-many to `MonthlySummary`.

**Indexes**

- **`@@index([createdAt])`**: Supports admin/reporting queries like “new users in the last N days”.

### `Transaction`

Immutable-ish ledger of user activity. Most analytics and budgeting rollups read from this table.

**Fields**

- **`userId`**: Owner partition key.
- **`occurredAt`**: When the transaction happened (used for time-series queries).
- **`amount`**: Signed decimal. Conventionally:
  - expenses are negative (e.g. `-24.99`)
  - income is positive (e.g. `+5000.00`)
  This makes net calculations simple (sum of `amount`).
- **`currency`**: 3-letter currency code (default `USD`).
- **`description`**: Optional human-readable label (merchant/memo).
- **`category`**: Optional label for grouping (e.g. `groceries`, `rent`).

**Relations**

- **`user`**: Many-to-one to `User`.

**Indexes**

- **`@@index([userId, occurredAt])`**: Primary access path for listing transactions by time:
  - “latest transactions for user”
  - “transactions in date range”
- **`@@index([userId, category, occurredAt])`**: Supports category breakdowns within a time window:
  - “sum spend by category this month”
  - “list grocery transactions last 30 days”

**Recommended query patterns**

- List recent:
  - filter: `{ userId }`
  - order: `{ occurredAt: "desc" }`
- Range:
  - filter: `{ userId, occurredAt: { gte: from, lte: to } }`
- Category rollup:
  - filter: `{ userId, occurredAt: { ... }, category: { not: null } }`
  - `groupBy` on `category`

### `Budget`

Represents a planned spending amount for a time period, optionally scoped to a category.

**Fields**

- **`userId`**: Owner partition key.
- **`periodStart` / `periodEnd`**: Budget validity window.
- **`amount`**: Planned amount for the window.
- **`currency`**: 3-letter currency code.
- **`category`**:
  - `null` / empty: “overall budget”
  - non-null: category-specific budget

**Relations**

- **`user`**: Many-to-one to `User`.

**Indexes**

- **`@@index([userId, periodStart, periodEnd])`**: Fast lookups for “active budgets for user within a window”.
- **`@@index([userId, category, periodStart])`**: Common when category budgets exist and you need:
  - “budget for category X this month”
  - “latest budget definitions per category”

**Recommended query patterns**

- Active budgets for a month:
  - filter: `{ userId, periodStart: { lte: monthEnd }, periodEnd: { gte: monthStart } }`

### `MonthlySummary`

Pre-aggregated per-user, per-month rollup used to accelerate dashboards.

**Why it exists**

Reading `Transaction` for every dashboard load can be expensive as data grows. `MonthlySummary` stores a compact monthly rollup that can be:

- recomputed in a background job
- updated incrementally as transactions are added/edited

**Fields**

- **`userId`**: Owner partition key.
- **`year` / `month`**: Month identifier (e.g. `2026`, `2`).
- **`currency`**: Allows rollups per currency.
- **`incomeTotal`**: Sum of positive amounts for the month (optional convention).
- **`expenseTotal`**: Sum of negative amounts for the month (optional convention).
- **`netTotal`**: Sum of all amounts for the month.
- **`txnCount`**: Count of transactions included in the rollup.

**Relations**

- **`user`**: Many-to-one to `User`.

**Constraints / Indexes**

- **`@@unique([userId, year, month, currency])`**:
  - Prevents duplicates for the same user+month+currency
  - Enables idempotent upserts (recompute and overwrite)
- **`@@index([userId, year, month])`**: Fast dashboard reads for a user’s timeline.
- **`@@index([year, month])`**: Optional cross-user reporting by month (admin/analytics).

**Recommended query patterns**

- Single month:
  - filter: `{ userId, year, month, currency }`
- Timeline:
  - filter: `{ userId }`
  - order by: `{ year: "desc" }, { month: "desc" }`

## Integrity and performance notes

### Ownership boundary

All user-owned models include `userId` and should be accessed using `userId` in the `where` clause. This is both a correctness and performance constraint.

### Decimal handling

Prisma `Decimal` values are not JS numbers. Prefer:

- store: `new Prisma.Decimal(value)`
- return: `decimal.toString()` (or convert carefully)

### Index selectivity

Composite indexes start with `userId` to match multi-tenant query filters. Avoid querying large tables without `userId` unless you intend an admin/global scan.

## Migrations workflow

1. Update `prisma/schema.prisma`
2. Create a migration:

```bash
npm run prisma:migrate
```

3. Regenerate the Prisma client:

```bash
npm run prisma:generate
```

4. Deploy (production):

```bash
npm run prisma:deploy
```

## Extending the model (common additions)

- **Accounts** (bank/credit):
  - `Account { id, userId, name, institution, type, currency }`
  - `Transaction.accountId` relation
- **Merchants / payees**
- **Tags** (many-to-many)
- **Recurring transactions**

