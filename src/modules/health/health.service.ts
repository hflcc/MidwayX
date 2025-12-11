import os from "node:os";

import { env } from "@/config/environment";
import { redis } from "@/lib/redis";
import { logger } from "@/lib/logger";

type DependencyStatus = {
  status: "up" | "down";
  latencyMs: number | null;
  error?: string;
};

export type HealthStatus = {
  status: "ok" | "degraded";
  timestamp: string;
  uptime: number;
  app: {
    name: string;
    version: string;
  };
  system: {
    platform: NodeJS.Platform;
    release: string;
    memoryUsage: number;
  };
  dependencies: {
    redis: DependencyStatus;
  };
};

export class HealthService {
  async getStatus(): Promise<HealthStatus> {
    const redisStatus = await this.checkRedis();
    const overallStatus = redisStatus.status === "up" ? "ok" : "degraded";

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: Number(process.uptime().toFixed(2)),
      app: {
        name: env.APP_NAME,
        version: env.APP_VERSION,
      },
      system: {
        platform: os.platform(),
        release: os.release(),
        memoryUsage: process.memoryUsage().rss,
      },
      dependencies: {
        redis: redisStatus,
      },
    };
  }

  private async checkRedis(): Promise<DependencyStatus> {
    const start = Date.now();

    try {
      await redis.ping();
      const latency = Date.now() - start;
      return { status: "up", latencyMs: latency };
    } catch (error) {
      logger.error({ err: error }, "Redis ping failed");
      return {
        status: "down",
        latencyMs: null,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}
