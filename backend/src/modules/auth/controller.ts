import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import * as authController from "./auth.controller";

export const register = authController.signup;

export const login = authController.login;

export const me = authController.me;

