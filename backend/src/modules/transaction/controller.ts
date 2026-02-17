import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import * as txService from "./service";

export async function create(req: Request, res: Response) {
  const userId = req.user!.id;
  const result = await txService.createTransaction({ userId, ...(req.body as any) });
  return res.status(StatusCodes.CREATED).json({ transaction: result });
}

export async function list(req: Request, res: Response) {
  const userId = req.user!.id;
  const { from, to, take, cursor } = req.query as any;
  const result = await txService.listTransactions({ userId, from, to, take, cursor });
  return res.status(StatusCodes.OK).json(result);
}

export async function get(req: Request, res: Response) {
  const userId = req.user!.id;
  const { id } = req.params as any;
  const transaction = await txService.getTransaction({ userId, id });
  return res.status(StatusCodes.OK).json({ transaction });
}

export async function update(req: Request, res: Response) {
  const userId = req.user!.id;
  const { id } = req.params as any;
  const transaction = await txService.updateTransaction({ userId, id, ...(req.body as any) });
  return res.status(StatusCodes.OK).json({ transaction });
}

export async function remove(req: Request, res: Response) {
  const userId = req.user!.id;
  const { id } = req.params as any;
  const result = await txService.deleteTransaction({ userId, id });
  return res.status(StatusCodes.OK).json(result);
}

