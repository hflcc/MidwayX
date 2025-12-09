import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "@/app";
import { env } from "@/config/environment";

const app = createApp();

describe("Events module", () => {
  it("accepts custom event payloads", async () => {
    const response = await request(app)
      .post(`${env.API_PREFIX}/events`)
      .send({ event: "demo", data: { message: "Hello SSE" } });

    expect(response.status).toBe(202);
    expect(response.body.event).toBe("demo");
    expect(response.body).toHaveProperty("connectedClients");
  });
});
