import { z } from "zod";

export const registerBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(200)
});

export const loginBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200)
});

export const googleOAuthBodySchema = z
  .object({
    idToken: z.string().min(1).optional(),
    code: z.string().min(1).optional()
  })
  .refine((v) => Boolean(v.idToken || v.code), {
    message: "Provide either idToken or code"
  });
