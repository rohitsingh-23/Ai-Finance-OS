import { Router } from "express";

import { requireAuth } from "../../middleware/requireAuth";
import { validate } from "../../middleware/validate";
import * as aiController from "./controller";
import { insightsBodySchema } from "./schemas";

export const aiRouter = Router();

aiRouter.use(requireAuth);

aiRouter.post(
  "/insights",
  validate({ body: insightsBodySchema }),
  (req, res, next) => void aiController.insights(req, res).catch(next)
);

