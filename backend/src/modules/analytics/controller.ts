import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import * as analyticsService from "./service";

export async function summary(req: Request, res: Response) {
  const userId = req.user!.id;
  const { from, to } = req.query as any;
  const result = await analyticsService.getSummary({ userId, from, to });
  return res.status(StatusCodes.OK).json(result);
}

