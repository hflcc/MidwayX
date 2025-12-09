import { Router } from "express";

import { emitEvent, streamEvents } from "@/modules/events/events.controller";

const router = Router();

router.get("/stream", streamEvents);
router.post("/", emitEvent);

export const eventsRouter = router;
