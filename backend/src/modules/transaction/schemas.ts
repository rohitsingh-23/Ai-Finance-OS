import { z } from "zod";

export const transactionIdParamsSchema = z.object({
  id: z.string().uuid()
});

export const createTransactionBodySchema = z.object({
  occurredAt: z.coerce.date(),
  amount: z.coerce.number().finite(),
  currency: z.string().min(3).max(3).default("USD"),
  description: z.string().max(500).optional(),
  category: z.string().max(100).optional()
});

export const updateTransactionBodySchema = createTransactionBodySchema.partial();

export const listTransactionsQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  take: z.coerce.number().int().positive().max(200).default(50),
  cursor: z.string().uuid().optional()
});

