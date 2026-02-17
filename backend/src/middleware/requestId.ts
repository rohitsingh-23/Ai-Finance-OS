import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";

export function requestId(req: Request, res: Response, next: () => void) {
  const existing = req.header("x-request-id");
  const id = existing && existing.length > 0 ? existing : randomUUID();
  res.setHeader("x-request-id", id);
  req.requestId = id;
  next();
}

