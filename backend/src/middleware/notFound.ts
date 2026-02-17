import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

export function notFound(req: Request, res: Response) {
  return res.status(StatusCodes.NOT_FOUND).json({
    error: { code: "NOT_FOUND", message: `Route not found: ${req.method} ${req.path}` },
    requestId: req.requestId
  });
}

