import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { ZodError } from "zod";

import { AppError } from "../utils/httpErrors";
import { logger } from "../utils/logger";

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const requestId = req.requestId;

  if (err instanceof ZodError) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: err.flatten()
      },
      requestId
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message, details: err.details },
      requestId
    });
  }

  logger.error({ err, requestId }, "Unhandled error");
  return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    error: { code: "INTERNAL_SERVER_ERROR", message: "Something went wrong" },
    requestId
  });
}

