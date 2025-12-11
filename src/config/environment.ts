import "dotenv/config";
import { z } from "zod";

const appEnvironments = ["local", "dev", "fat", "uat", "prod", "prd"] as const;
type AppEnvironment = (typeof appEnvironments)[number];

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_ENV: z.enum(appEnvironments).default("local"),
  PORT: z.coerce.number().min(1).max(65535).default(4000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  APP_NAME: z.string().min(1).default("sse-backend"),
  APP_VERSION: z.string().min(1).default("0.1.0"),
  API_PREFIX: z.string().min(1).default("/api"),
  DATABASE_URL: z.string().url().default("mysql://root:root@localhost:3306/sse"),
  REDIS_URL: z.string().url().default("redis://localhost:6379/0"),
  REDIS_TLS: z.coerce.boolean().default(false),
  REDIS_KEY_PREFIX: z.string().default("sse:"),
  REDIS_CONNECT_TIMEOUT: z.coerce.number().min(100).max(30000).default(5000),
  REDIS_MAX_RETRIES: z.coerce.number().min(0).max(50).default(3),
});

const parsedEnvironment = envSchema.safeParse(process.env);

if (!parsedEnvironment.success) {
  console.error("❌ Invalid environment variables", parsedEnvironment.error.flatten().fieldErrors);
  throw new Error("Invalid environment variables");
}

const appEnv = parsedEnvironment.data.APP_ENV;

export const env = {
  ...parsedEnvironment.data,
  appEnv,
  isProduction: parsedEnvironment.data.NODE_ENV === "production",
  isTest: parsedEnvironment.data.NODE_ENV === "test",
  isLocal: appEnv === "local",
  isDevEnv: appEnv === "dev",
  isFatEnv: appEnv === "fat",
  isUatEnv: appEnv === "uat",
  isProdEnv: appEnv === "prod",
  isPrdEnv: appEnv === "prd",
};

export type Env = typeof env & { appEnv: AppEnvironment };
