import { Router } from "express";

import { requireAuth } from "../../middleware/requireAuth";
import { validate } from "../../middleware/validate";
import * as txController from "./controller";
import {
  createTransactionBodySchema,
  listTransactionsQuerySchema,
  transactionIdParamsSchema,
  updateTransactionBodySchema
} from "./schemas";

export const transactionRouter = Router();

transactionRouter.use(requireAuth);

transactionRouter.post(
  "/",
  validate({ body: createTransactionBodySchema }),
  (req, res, next) => void txController.create(req, res).catch(next)
);

transactionRouter.get(
  "/",
  validate({ query: listTransactionsQuerySchema }),
  (req, res, next) => void txController.list(req, res).catch(next)
);

transactionRouter.get(
  "/:id",
  validate({ params: transactionIdParamsSchema }),
  (req, res, next) => void txController.get(req, res).catch(next)
);

transactionRouter.patch(
  "/:id",
  validate({ params: transactionIdParamsSchema, body: updateTransactionBodySchema }),
  (req, res, next) => void txController.update(req, res).catch(next)
);

transactionRouter.delete(
  "/:id",
  validate({ params: transactionIdParamsSchema }),
  (req, res, next) => void txController.remove(req, res).catch(next)
);

