import createHttpError from "http-errors";

import { env } from "@/config/environment";
import { logger } from "@/lib/logger";

import type { ErrorRequestHandler, NextFunction, Request, Response } from "express";

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  next(createHttpError(404, `Route ${req.originalUrl} not found`));
};

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const status = error.status ?? 500;

  logger.error(
    {
      err: error,
      path: req.originalUrl,
      method: req.method,
      status,
    },
    error.message ?? "Unhandled error",
  );

  if (res.headersSent) {
    return;
  }

  res.status(status).json({
    message: error.message ?? "Internal Server Error",
    ...(env.isProduction ? {} : { stack: error.stack }),
  });
};
