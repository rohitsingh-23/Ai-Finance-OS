import { StatusCodes } from "http-status-codes";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(args: { message: string; statusCode?: number; code?: string; details?: unknown }) {
    super(args.message);
    this.name = "AppError";
    this.statusCode = args.statusCode ?? StatusCodes.BAD_REQUEST;
    this.code = args.code ?? "BAD_REQUEST";
    this.details = args.details;
  }
}

