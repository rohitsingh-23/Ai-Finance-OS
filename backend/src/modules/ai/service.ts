import { Prisma } from "@prisma/client";

import { prisma } from "../../prisma/client";

export async function generateInsights(args: { userId: string; from?: Date; to?: Date }) {
  const where = {
    userId: args.userId,
    occurredAt: { gte: args.from, lte: args.to }
  } as const;

  const sum = await prisma.transaction.aggregate({ where, _sum: { amount: true } });
  const total = sum._sum.amount ?? new Prisma.Decimal(0);

  // This is intentionally deterministic and offline-friendly.
  const suggestions: string[] = [];
  const n = Number(total.toString());
  if (Number.isFinite(n) && n < 0) {
    suggestions.push("Net spend is negative over this period; review top categories and set a tighter budget.");
  } else if (Number.isFinite(n) && n > 0) {
    suggestions.push("Net total is positive over this period; consider allocating surplus to savings or paying down debt.");
  } else {
    suggestions.push("Add transactions to unlock insights. Start by tagging items with categories.");
  }

  return {
    period: { from: args.from ?? null, to: args.to ?? null },
    netTotal: total.toString(),
    suggestions
  };
}

