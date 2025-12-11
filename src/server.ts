import http from "node:http";

import { createApp } from "@/app";
import { env } from "@/config/environment";
import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { redis } from "@/lib/redis";

const app = createApp();
const server = http.createServer(app);

const port = env.PORT;
const host = "0.0.0.0";

server.listen(port, host, () => {
  logger.info(`${env.APP_NAME} listening on port ${port}`);
});

const gracefulShutdown = (signal: NodeJS.Signals) => {
  logger.info(`${signal} received, closing server...`);

  server.close(async (error) => {
    if (error) {
      logger.error({ err: error }, "Error while shutting down HTTP server");
      process.exit(1);
    }

    try {
      await prisma.$disconnect();
      logger.info("Prisma disconnected");
    } catch (disconnectError) {
      logger.error({ err: disconnectError }, "Failed to disconnect Prisma");
    }

    try {
      await redis.quit();
      logger.info("Redis disconnected");
    } catch (redisError) {
      logger.error({ err: redisError }, "Failed to disconnect Redis");
    }

    logger.info("HTTP server closed gracefully");
    process.exit(0);
  });

  setTimeout(() => {
    logger.warn("Forcing shutdown after timeout");
    process.exit(1);
  }, 5000).unref();
};

["SIGINT", "SIGTERM"].forEach((signal) => {
  process.on(signal, () => gracefulShutdown(signal as NodeJS.Signals));
});
