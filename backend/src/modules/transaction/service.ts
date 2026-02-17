import { Prisma } from "@prisma/client";
import { StatusCodes } from "http-status-codes";

import { prisma } from "../../prisma/client";
import { AppError } from "../../utils/httpErrors";

export async function createTransaction(args: {
  userId: string;
  occurredAt: Date;
  amount: number;
  currency: string;
  description?: string;
  category?: string;
}) {
  return prisma.transaction.create({
    data: {
      userId: args.userId,
      occurredAt: args.occurredAt,
      amount: new Prisma.Decimal(args.amount),
      currency: args.currency,
      description: args.description,
      category: args.category
    }
  });
}

export async function listTransactions(args: {
  userId: string;
  from?: Date;
  to?: Date;
  take: number;
  cursor?: string;
}) {
  const where: Prisma.TransactionWhereInput = {
    userId: args.userId,
    occurredAt: {
      gte: args.from,
      lte: args.to
    }
  };

  const items = await prisma.transaction.findMany({
    where,
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
    take: args.take,
    ...(args.cursor ? { skip: 1, cursor: { id: args.cursor } } : {})
  });

  const nextCursor = items.length === args.take ? items[items.length - 1]?.id : undefined;
  return { items, nextCursor };
}

export async function getTransaction(args: { userId: string; id: string }) {
  const tx = await prisma.transaction.findFirst({
    where: { id: args.id, userId: args.userId }
  });
  if (!tx) {
    throw new AppError({
      statusCode: StatusCodes.NOT_FOUND,
      code: "TRANSACTION_NOT_FOUND",
      message: "Transaction not found"
    });
  }
  return tx;
}

export async function updateTransaction(args: {
  userId: string;
  id: string;
  occurredAt?: Date;
  amount?: number;
  currency?: string;
  description?: string | null;
  category?: string | null;
}) {
  // ensure ownership
  await getTransaction({ userId: args.userId, id: args.id });
  return prisma.transaction.update({
    where: { id: args.id },
    data: {
      occurredAt: args.occurredAt,
      amount: args.amount === undefined ? undefined : new Prisma.Decimal(args.amount),
      currency: args.currency,
      description: args.description === undefined ? undefined : args.description,
      category: args.category === undefined ? undefined : args.category
    }
  });
}

export async function deleteTransaction(args: { userId: string; id: string }) {
  // ensure ownership
  await getTransaction({ userId: args.userId, id: args.id });
  await prisma.transaction.delete({ where: { id: args.id } });
  return { deleted: true };
}

