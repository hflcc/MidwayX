import { OpenAPIRegistry, OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";

import { env } from "@/config/environment";
import { z } from "@/lib/zod";
import { emitEventSchema } from "@/modules/events/events.schema";
import { createUserSchema, userSchema } from "@/modules/user/user.schema";

const healthStatusSchema = z.object({
  status: z.literal("ok"),
  timestamp: z.string().datetime(),
  uptime: z.number(),
  app: z.object({
    name: z.string(),
    version: z.string(),
  }),
  system: z.object({
    platform: z.string(),
    release: z.string(),
    memoryUsage: z.number(),
  }),
});

export const buildOpenApiDocument = () => {
  const basePath = env.API_PREFIX === "/" ? "" : env.API_PREFIX;
  const registry = new OpenAPIRegistry();

  const userSchemaRef = registry.register("User", userSchema);
  const createUserSchemaRef = registry.register("CreateUserInput", createUserSchema);
  const emitEventSchemaRef = registry.register("EmitEventInput", emitEventSchema);
  const emitEventResponseSchemaRef = registry.register(
    "EmitEventResponse",
    z.object({
      event: z.string(),
      delivered: z.number().int().nonnegative(),
      connectedClients: z.number().int().nonnegative(),
    }),
  );

  registry.registerPath({
    method: "get",
    path: `${basePath}/health`,
    tags: ["Health"],
    summary: "Get service health",
    responses: {
      200: {
        description: "Service status",
        content: {
          "application/json": {
            schema: healthStatusSchema,
          },
        },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: `${basePath}/users`,
    tags: ["Users"],
    summary: "List users",
    responses: {
      200: {
        description: "User list",
        content: {
          "application/json": {
            schema: z.object({
              data: z.array(userSchemaRef),
            }),
          },
        },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: `${basePath}/users`,
    tags: ["Users"],
    summary: "Create user",
    request: {
      body: {
        required: true,
        content: {
          "application/json": {
            schema: createUserSchemaRef,
          },
        },
      },
    },
    responses: {
      201: {
        description: "User created",
        content: {
          "application/json": {
            schema: z.object({
              data: userSchemaRef,
            }),
          },
        },
      },
      400: {
        description: "Invalid payload",
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: `${basePath}/users/{id}`,
    tags: ["Users"],
    summary: "Get user by id",
    request: {
      params: z.object({
        id: z.string().uuid(),
      }),
    },
    responses: {
      200: {
        description: "User detail",
        content: {
          "application/json": {
            schema: z.object({
              data: userSchemaRef,
            }),
          },
        },
      },
      404: {
        description: "User not found",
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: `${basePath}/events/stream`,
    tags: ["Events"],
    summary: "Subscribe to server-sent events",
    responses: {
      200: {
        description: "SSE stream with realtime updates",
        content: {
          "text/event-stream": {
            schema: z
              .string()
              .openapi({
                description: "Server Sent Event payload",
                example: "event: message\ndata: {}\n\n",
              }),
          },
        },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: `${basePath}/events`,
    tags: ["Events"],
    summary: "Broadcast custom event payloads to all connected clients",
    request: {
      body: {
        required: true,
        content: {
          "application/json": {
            schema: emitEventSchemaRef,
          },
        },
      },
    },
    responses: {
      202: {
        description: "Event accepted for delivery",
        content: {
          "application/json": {
            schema: emitEventResponseSchemaRef,
          },
        },
      },
    },
  });

  const generator = new OpenApiGeneratorV3(registry.definitions);

  return generator.generateDocument({
    openapi: "3.0.3",
    info: {
      title: `${env.APP_NAME} API`,
      version: env.APP_VERSION,
      description: "API documentation generated from Zod schemas.",
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: "Local environment",
      },
    ],
    tags: [
      { name: "Health", description: "Service status endpoints" },
      { name: "Users", description: "User management endpoints" },
      { name: "Events", description: "Server-Sent Events streaming API" },
    ],
  });
};
