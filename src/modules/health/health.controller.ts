import { HealthService } from "@/modules/health/health.service";

import type { Request, Response } from "express";

const healthService = new HealthService();

export class HealthController {
  public getHealth = (_req: Request, res: Response) => {
    const status = healthService.getStatus();
    res.json(status);
  };
}
