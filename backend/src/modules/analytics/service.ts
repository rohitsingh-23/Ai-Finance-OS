import { Prisma } from "@prisma/client";

import { prisma } from "../../prisma/client";

export async function getSummary(args: { userId: string; from?: Date; to?: Date }) {
  const where: Prisma.TransactionWhereInput = {
    userId: args.userId,
    occurredAt: { gte: args.from, lte: args.to }
  };

  const [sum, byCategory] = await Promise.all([
    prisma.transaction.aggregate({
      where,
      _sum: { amount: true }
    }),
    prisma.transaction.groupBy({
      where,
      by: ["category"],
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } }
    })
  ]);

  const total = sum._sum.amount ?? new Prisma.Decimal(0);

  const categories = byCategory.map((row) => ({
    category: row.category ?? "uncategorized",
    total: row._sum.amount?.toString() ?? "0"
  }));

  return { total: total.toString(), categories };
}

