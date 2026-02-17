import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import * as aiService from "./service";

export async function insights(req: Request, res: Response) {
  const userId = req.user!.id;
  const { from, to } = req.body as any;
  const result = await aiService.generateInsights({ userId, from, to });
  return res.status(StatusCodes.OK).json(result);
}

