import { Router } from "express";

import { requireAuth } from "../../middleware/requireAuth";
import { validate } from "../../middleware/validate";
import * as analyticsController from "./controller";
import { summaryQuerySchema } from "./schemas";

export const analyticsRouter = Router();

analyticsRouter.use(requireAuth);

analyticsRouter.get(
  "/summary",
  validate({ query: summaryQuerySchema }),
  (req, res, next) => void analyticsController.summary(req, res).catch(next)
);

