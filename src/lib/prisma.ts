import { PrismaClient } from "@prisma/client";

import { env } from "@/config/environment";

type GlobalWithPrisma = typeof globalThis & {
  prisma?: PrismaClient;
};

const globalForPrisma = globalThis as GlobalWithPrisma;

const prismaClient = globalForPrisma.prisma
  ? globalForPrisma.prisma
  : new PrismaClient({
      log: env.isProduction ? ["error"] : ["error", "warn"],
    });

if (!env.isTest) {
  globalForPrisma.prisma = prismaClient;
}

export const prisma = prismaClient;
