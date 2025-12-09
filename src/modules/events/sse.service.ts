import { randomUUID } from "node:crypto";

import type { Response } from "express";

class SseService {
  private clients = new Map<string, Response>();

  addClient(response: Response) {
    const clientId = randomUUID();
    this.clients.set(clientId, response);
    return clientId;
  }

  removeClient(clientId: string) {
    this.clients.delete(clientId);
  }

  broadcast(event: string, data: unknown) {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data ?? {})}\n\n`;
    let delivered = 0;

    for (const [clientId, res] of this.clients.entries()) {
      try {
        res.write(payload);
        delivered += 1;
      } catch {
        this.clients.delete(clientId);
      }
    }

    return delivered;
  }

  getClientCount() {
    return this.clients.size;
  }
}

export const sseService = new SseService();
