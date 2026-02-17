import { createServer } from "node:http";
import type { ErrnoException } from "node:events";

import { env } from "./config/env";
import { createApp } from "./app";
import { prisma } from "./prisma/client";
import { logger } from "./utils/logger";

const app = createApp();
const server = createServer(app);

server.on("error", (err: ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    logger.error(
      { port: env.PORT },
      `Port ${env.PORT} is already in use. Stop the other process or change PORT in your env.`
    );
    process.exit(1);
  }
  logger.error({ err }, "Server error");
  process.exit(1);
});

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, "API listening");
});

async function shutdown(signal: string) {
  logger.info({ signal }, "Shutting down");
  server.close(async () => {
    try {
      await prisma.$disconnect();
      logger.info("Shutdown complete");
      process.exit(0);
    } catch (err) {
      logger.error({ err }, "Shutdown error");
      process.exit(1);
    }
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

