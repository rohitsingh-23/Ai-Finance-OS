import { Router } from "express";

import { authRouter } from "./modules/auth/auth.routes";
import { analyticsRouter } from "./modules/analytics/router";
import { aiRouter } from "./modules/ai/router";
import { budgetRouter } from "./modules/budget/router";
import { transactionRouter } from "./modules/transaction/router";

export const routes = Router();

routes.use("/auth", authRouter);
routes.use("/transactions", transactionRouter);
routes.use("/budgets", budgetRouter);
routes.use("/analytics", analyticsRouter);
routes.use("/ai", aiRouter);

