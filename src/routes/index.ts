import { Router } from "express";

import { eventsRouter } from "@/modules/events/events.router";
import { healthRouter } from "@/modules/health/health.router";
import { userRouter } from "@/modules/user/user.router";

const router = Router();

router.use("/health", healthRouter);
router.use("/users", userRouter);
router.use("/events", eventsRouter);

export const appRouter = router;
