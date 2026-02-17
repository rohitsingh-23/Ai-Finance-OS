import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import * as budgetService from "./service";

export async function create(req: Request, res: Response) {
  const userId = req.user!.id;
  const budget = await budgetService.createBudget({ userId, ...(req.body as any) });
  return res.status(StatusCodes.CREATED).json({ budget });
}

export async function list(req: Request, res: Response) {
  const userId = req.user!.id;
  const { from, to, take, cursor } = req.query as any;
  const result = await budgetService.listBudgets({ userId, from, to, take, cursor });
  return res.status(StatusCodes.OK).json(result);
}

export async function get(req: Request, res: Response) {
  const userId = req.user!.id;
  const { id } = req.params as any;
  const budget = await budgetService.getBudget({ userId, id });
  return res.status(StatusCodes.OK).json({ budget });
}

export async function update(req: Request, res: Response) {
  const userId = req.user!.id;
  const { id } = req.params as any;
  const budget = await budgetService.updateBudget({ userId, id, ...(req.body as any) });
  return res.status(StatusCodes.OK).json({ budget });
}

export async function remove(req: Request, res: Response) {
  const userId = req.user!.id;
  const { id } = req.params as any;
  const result = await budgetService.deleteBudget({ userId, id });
  return res.status(StatusCodes.OK).json(result);
}

