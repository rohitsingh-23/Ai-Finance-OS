import type { RequestHandler } from "express";
import pinoHttp from "pino-http";
import { randomUUID } from "node:crypto";

import { logger } from "../utils/logger";

export const requestLogger: RequestHandler = pinoHttp({
  logger,
  genReqId(req, res) {
    return (
      (req.headers["x-request-id"] as string | undefined) ??
      (typeof res.getHeader("x-request-id") === "string"
        ? (res.getHeader("x-request-id") as string)
        : undefined) ??
      randomUUID()
    );
  },
  customProps(req) {
    return { requestId: req.requestId };
  }
});

