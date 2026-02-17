import { Router } from "express";

import { requireAuth } from "../../middleware/requireAuth";
import { validate } from "../../middleware/validate";
import * as budgetController from "./controller";
import {
  budgetIdParamsSchema,
  createBudgetBodySchema,
  listBudgetsQuerySchema,
  updateBudgetBodySchema
} from "./schemas";

export const budgetRouter = Router();

budgetRouter.use(requireAuth);

budgetRouter.post(
  "/",
  validate({ body: createBudgetBodySchema }),
  (req, res, next) => void budgetController.create(req, res).catch(next)
);

budgetRouter.get(
  "/",
  validate({ query: listBudgetsQuerySchema }),
  (req, res, next) => void budgetController.list(req, res).catch(next)
);

budgetRouter.get(
  "/:id",
  validate({ params: budgetIdParamsSchema }),
  (req, res, next) => void budgetController.get(req, res).catch(next)
);

budgetRouter.patch(
  "/:id",
  validate({ params: budgetIdParamsSchema, body: updateBudgetBodySchema }),
  (req, res, next) => void budgetController.update(req, res).catch(next)
);

budgetRouter.delete(
  "/:id",
  validate({ params: budgetIdParamsSchema }),
  (req, res, next) => void budgetController.remove(req, res).catch(next)
);

