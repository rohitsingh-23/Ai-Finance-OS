import { PrismaClient } from "@prisma/client";

import { env } from "../config/env";
import { logger } from "../utils/logger";

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  globalThis.__prisma ??
  new PrismaClient({
    log:
      env.NODE_ENV === "development"
        ? [
            { emit: "event", level: "query" },
            { emit: "stdout", level: "warn" },
            { emit: "stdout", level: "error" }
          ]
        : [{ emit: "stdout", level: "error" }]
  });

if (env.NODE_ENV === "development") {
  prisma.$on("query", (e) => {
    logger.debug({ query: e.query, params: e.params, durationMs: e.duration }, "prisma.query");
  });
}

if (env.NODE_ENV !== "production") globalThis.__prisma = prisma;

