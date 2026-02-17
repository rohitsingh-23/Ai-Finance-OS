import { Router } from "express";
import rateLimit from "express-rate-limit";

import { requireAuth } from "../../middleware/requireAuth";
import { validate } from "../../middleware/validate";
import * as authController from "./auth.controller";
import { googleOAuthBodySchema, loginBodySchema, registerBodySchema } from "./schemas";

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false
});

// Back-compat: keep /register but prefer /signup going forward.
authRouter.post(
  "/register",
  authLimiter,
  validate({ body: registerBodySchema }),
  (req, res, next) => void authController.signup(req, res).catch(next)
);

authRouter.post(
  "/signup",
  authLimiter,
  validate({ body: registerBodySchema }),
  (req, res, next) => void authController.signup(req, res).catch(next)
);

authRouter.post(
  "/login",
  authLimiter,
  validate({ body: loginBodySchema }),
  (req, res, next) => void authController.login(req, res).catch(next)
);

authRouter.post(
  "/oauth/google",
  authLimiter,
  validate({ body: googleOAuthBodySchema }),
  (req, res, next) => void authController.googleOAuth(req, res).catch(next)
);

authRouter.get("/me", requireAuth, (req, res, next) => void authController.me(req, res).catch(next));

