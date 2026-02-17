import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";

import { env } from "../../config/env";
import { prisma } from "../../prisma/client";
import { AppError } from "../../utils/httpErrors";

function signAccessToken(args: { userId: string; email: string }) {
  return jwt.sign({ email: args.email }, env.JWT_ACCESS_SECRET, {
    subject: args.userId,
    expiresIn: env.JWT_ACCESS_TTL_SECONDS
  });
}

export async function register(args: { email: string; password: string }) {
  const existing = await prisma.user.findUnique({ where: { email: args.email } });
  if (existing) {
    throw new AppError({
      statusCode: StatusCodes.CONFLICT,
      code: "EMAIL_IN_USE",
      message: "Email already in use"
    });
  }

  const passwordHash = await bcrypt.hash(args.password, 12);
  const user = await prisma.user.create({
    data: { email: args.email, passwordHash },
    select: { id: true, email: true, createdAt: true }
  });

  const accessToken = signAccessToken({ userId: user.id, email: user.email });
  return { user, accessToken };
}

export async function login(args: { email: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: { email: args.email },
    select: { id: true, email: true, passwordHash: true, createdAt: true }
  });
  if (!user) {
    throw new AppError({
      statusCode: StatusCodes.UNAUTHORIZED,
      code: "INVALID_CREDENTIALS",
      message: "Invalid credentials"
    });
  }

  const ok = await bcrypt.compare(args.password, user.passwordHash);
  if (!ok) {
    throw new AppError({
      statusCode: StatusCodes.UNAUTHORIZED,
      code: "INVALID_CREDENTIALS",
      message: "Invalid credentials"
    });
  }

  const accessToken = signAccessToken({ userId: user.id, email: user.email });
  return { user: { id: user.id, email: user.email, createdAt: user.createdAt }, accessToken };
}

export async function googleOAuth(args: { idToken?: string; code?: string }) {
  // Placeholder for Google OAuth.
  // Typical implementation:
  // - Accept `idToken` (Google Identity Services) OR `code` (OAuth authorization code)
  // - Verify token/code with Google
  // - Derive verified email + Google subject
  // - Upsert local `User` record
  // - Issue a JWT access token (same shape as password login)
  void args;
  throw new AppError({
    statusCode: StatusCodes.NOT_IMPLEMENTED,
    code: "GOOGLE_OAUTH_NOT_IMPLEMENTED",
    message: "Google OAuth is not implemented yet. Verify Google token, upsert user, then issue JWT."
  });
}
