import type { RequestHandler } from "express";
import type { ZodSchema } from "zod";

type ValidateArgs = {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
};

export function validate(args: ValidateArgs): RequestHandler {
  return (req, _res, next) => {
    if (args.body) req.body = args.body.parse(req.body);
    if (args.query) req.query = args.query.parse(req.query);
    if (args.params) req.params = args.params.parse(req.params);
    next();
  };
}

