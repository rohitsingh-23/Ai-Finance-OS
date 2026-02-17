import { z } from "zod";

export const budgetIdParamsSchema = z.object({
  id: z.string().uuid()
});

export const createBudgetBodySchema = z.object({
  periodStart: z.coerce.date(),
  periodEnd: z.coerce.date(),
  amount: z.coerce.number().finite(),
  currency: z.string().min(3).max(3).default("USD"),
  category: z.string().max(100).optional()
});

export const updateBudgetBodySchema = createBudgetBodySchema.partial();

export const listBudgetsQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  take: z.coerce.number().int().positive().max(200).default(50),
  cursor: z.string().uuid().optional()
});

