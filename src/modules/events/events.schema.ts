import { z } from "@/lib/zod";

export const emitEventSchema = z.object({
  event: z.string().min(1).default("message").openapi({
    example: "announcement",
    description: "Custom event name that clients can listen to.",
  }),
  data: z
    .any()
    .optional()
    .openapi({
      description: "Serializable payload that will be sent to every connected client.",
      example: { message: "Server broadcast" },
    }),
});

export type EmitEventInput = z.infer<typeof emitEventSchema>;
