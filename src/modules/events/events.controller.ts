import { emitEventSchema } from "@/modules/events/events.schema";
import { sseService } from "@/modules/events/sse.service";
import { asyncHandler } from "@/utils/async-handler";

import type { Request, Response } from "express";

const SSE_HEADERS: Record<string, string> = {
  "Content-Type": "text/event-stream",
  "Cache-Control": "no-cache",
  Connection: "keep-alive",
  "Content-Encoding": "identity",
};

export const streamEvents = (req: Request, res: Response) => {
  res.writeHead(200, SSE_HEADERS);
  res.flushHeaders?.();
  req.socket.setKeepAlive(true);

  const clientId = sseService.addClient(res);

  res.write(
    `event: connected\ndata: ${JSON.stringify({
      clientId,
      connectedAt: new Date().toISOString(),
    })}\n\n`,
  );

  const heartbeat = setInterval(() => {
    res.write(
      `event: heartbeat\ndata: ${JSON.stringify({ timestamp: new Date().toISOString() })}\n\n`,
    );
  }, 30000);

  req.on("close", () => {
    clearInterval(heartbeat);
    sseService.removeClient(clientId);
  });
};

export const emitEvent = asyncHandler(async (req: Request, res: Response) => {
  const payload = emitEventSchema.parse(req.body);
  const delivered = sseService.broadcast(payload.event ?? "message", payload.data ?? {});

  res.status(202).json({
    event: payload.event ?? "message",
    delivered,
    connectedClients: sseService.getClientCount(),
  });
});
