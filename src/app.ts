import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";

import { env } from "@/config/environment";
import { buildOpenApiDocument } from "@/docs/openapi";
import { errorHandler, notFoundHandler } from "@/middleware/error-handler";
import { requestLogger } from "@/middleware/request-logger";
import { appRouter } from "@/routes";

export const createApp = () => {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(
    cors({
      origin: "*",
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);

  const openApiDocument = buildOpenApiDocument();

  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument, { explorer: true }));
  app.get("/openapi.json", (_req, res) => {
    res.json(openApiDocument);
  });

  app.get("/", (_req, res) => {
    res.json({
      name: env.APP_NAME,
      version: env.APP_VERSION,
      status: "ok",
    });
  });

  app.use(env.API_PREFIX, appRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
