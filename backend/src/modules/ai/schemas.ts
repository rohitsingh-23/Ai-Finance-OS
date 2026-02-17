import { z } from "zod";

export const insightsBodySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional()
});

