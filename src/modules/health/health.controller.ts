import { HealthService } from "@/modules/health/health.service";

import type { Request, Response } from "express";

const healthService = new HealthService();

export class HealthController {
  public getHealth = async (_req: Request, res: Response) => {
    const status = await healthService.getStatus();
    const httpStatus = status.status === "ok" ? 200 : 503;

    res.status(httpStatus).json(status);
  };
}
