import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "@/app";
import { env } from "@/config/environment";

const app = createApp();

describe("Health module", () => {
  it("returns service status", async () => {
    const response = await request(app).get(`${env.API_PREFIX}/health`);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
    expect(response.body.app).toMatchObject({
      name: env.APP_NAME,
      version: env.APP_VERSION,
    });
  });
});
