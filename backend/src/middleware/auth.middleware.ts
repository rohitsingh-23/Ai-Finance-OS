import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";

import { env } from "../config/env";

type AccessTokenPayload = {
  sub: string;
  email: string;
  iat: number;
  exp: number;
};

/**
 * Verifies `Authorization: Bearer <jwt>` and attaches `{ id, email }` to `req.user`.
 */
export const authMiddleware: RequestHandler = (req, res, next) => {
  const header = req.header("authorization") ?? "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      error: { code: "UNAUTHORIZED", message: "Missing Bearer token" },
      requestId: req.requestId
    });
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
    req.user = { id: payload.sub, email: payload.email };
    return next();
  } catch {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      error: { code: "UNAUTHORIZED", message: "Invalid token" },
      requestId: req.requestId
    });
  }
};

