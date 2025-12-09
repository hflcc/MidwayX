import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "@/app";
import { env } from "@/config/environment";

const app = createApp();

describe("User module", () => {
  it("creates and retrieves a user", async () => {
    const payload = { name: "Test User", email: "test.user@example.com" };

    const createResponse = await request(app).post(`${env.API_PREFIX}/users`).send(payload);
    expect(createResponse.status).toBe(201);
    expect(createResponse.body.data).toMatchObject(payload);

    const userId = createResponse.body.data.id;
    const fetchResponse = await request(app).get(`${env.API_PREFIX}/users/${userId}`);

    expect(fetchResponse.status).toBe(200);
    expect(fetchResponse.body.data.id).toBe(userId);
  });

  it("returns 404 for missing user", async () => {
    const response = await request(app).get(`${env.API_PREFIX}/users/non-existent-id`);
    expect(response.status).toBe(404);
  });
});
