import { z } from "zod";
import { MAX_MESSAGE_LENGTH, MAX_VISITOR_ID_LENGTH } from "./constants";
import { widgetConfigSchema } from "./entities";

export const publicKeySchema = z.string().regex(/^pk_[A-Za-z0-9_-]+$/, "Invalid public key");

/** GET /api/widget/config?key=... */
export const widgetConfigQuerySchema = z.object({ key: publicKeySchema });
export type WidgetConfigQuery = z.infer<typeof widgetConfigQuerySchema>;

/** Config with the plan already applied (Free gets defaults + badge). */
export const widgetConfigResponseSchema = widgetConfigSchema;
export type WidgetConfigResponse = z.infer<typeof widgetConfigResponseSchema>;

/** POST /api/widget/chat */
export const chatRequestSchema = z.object({
  key: publicKeySchema,
  visitorId: z.string().min(1).max(MAX_VISITOR_ID_LENGTH),
  conversationId: z.string().min(1).optional(),
  message: z
    .string()
    .trim()
    .min(1, "Message is empty")
    .max(MAX_MESSAGE_LENGTH, `Message is longer than ${MAX_MESSAGE_LENGTH} characters`),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const chatResponseSchema = z.object({
  conversationId: z.string(),
  reply: z.string(),
});
export type ChatResponse = z.infer<typeof chatResponseSchema>;
