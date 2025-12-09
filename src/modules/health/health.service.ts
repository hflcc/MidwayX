import os from "node:os";

import { env } from "@/config/environment";

export type HealthStatus = {
  status: "ok";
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
};

export class HealthService {
  getStatus(): HealthStatus {
    return {
      status: "ok",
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
    };
  }
}
