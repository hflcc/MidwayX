import pino from "pino";

import { env } from "@/config/environment";

export const logger = pino({
  name: "sse-backend",
  level: env.LOG_LEVEL,
  transport: env.isProduction
    ? undefined
    : {
        target: "pino-pretty",
        options: {
          singleLine: true,
          translateTime: "SYS:standard",
        },
      },
});
