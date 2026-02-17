import { Prisma } from "@prisma/client";
import { StatusCodes } from "http-status-codes";

import { prisma } from "../../prisma/client";
import { AppError } from "../../utils/httpErrors";

export async function createBudget(args: {
  userId: string;
  periodStart: Date;
  periodEnd: Date;
  amount: number;
  currency: string;
  category?: string;
}) {
  return prisma.budget.create({
    data: {
      userId: args.userId,
      periodStart: args.periodStart,
      periodEnd: args.periodEnd,
      amount: new Prisma.Decimal(args.amount),
      currency: args.currency,
      category: args.category
    }
  });
}

export async function listBudgets(args: {
  userId: string;
  from?: Date;
  to?: Date;
  take: number;
  cursor?: string;
}) {
  const where: Prisma.BudgetWhereInput = {
    userId: args.userId,
    periodStart: { gte: args.from },
    periodEnd: { lte: args.to }
  };

  const items = await prisma.budget.findMany({
    where,
    orderBy: [{ periodStart: "desc" }, { id: "desc" }],
    take: args.take,
    ...(args.cursor ? { skip: 1, cursor: { id: args.cursor } } : {})
  });
  const nextCursor = items.length === args.take ? items[items.length - 1]?.id : undefined;
  return { items, nextCursor };
}

export async function getBudget(args: { userId: string; id: string }) {
  const budget = await prisma.budget.findFirst({ where: { id: args.id, userId: args.userId } });
  if (!budget) {
    throw new AppError({
      statusCode: StatusCodes.NOT_FOUND,
      code: "BUDGET_NOT_FOUND",
      message: "Budget not found"
    });
  }
  return budget;
}

export async function updateBudget(args: {
  userId: string;
  id: string;
  periodStart?: Date;
  periodEnd?: Date;
  amount?: number;
  currency?: string;
  category?: string | null;
}) {
  await getBudget({ userId: args.userId, id: args.id });
  return prisma.budget.update({
    where: { id: args.id },
    data: {
      periodStart: args.periodStart,
      periodEnd: args.periodEnd,
      amount: args.amount === undefined ? undefined : new Prisma.Decimal(args.amount),
      currency: args.currency,
      category: args.category === undefined ? undefined : args.category
    }
  });
}

export async function deleteBudget(args: { userId: string; id: string }) {
  await getBudget({ userId: args.userId, id: args.id });
  await prisma.budget.delete({ where: { id: args.id } });
  return { deleted: true };
}

