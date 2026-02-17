import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import * as authService from "./service";

export async function signup(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };
  const result = await authService.register({ email, password });
  return res.status(StatusCodes.CREATED).json(result);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };
  const result = await authService.login({ email, password });
  return res.status(StatusCodes.OK).json(result);
}

export async function googleOAuth(req: Request, res: Response) {
  const { idToken, code } = req.body as { idToken?: string; code?: string };
  const args: { idToken?: string; code?: string } = {};
  if (idToken) args.idToken = idToken;
  if (code) args.code = code;
  const result = await authService.googleOAuth(args);
  return res.status(StatusCodes.OK).json(result);
}

export async function me(req: Request, res: Response) {
  return res.status(StatusCodes.OK).json({ user: req.user });
}

