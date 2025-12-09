import { Router } from "express";

import { HealthController } from "@/modules/health/health.controller";

const router = Router();
const controller = new HealthController();

router.get("/", controller.getHealth);

export const healthRouter = router;
