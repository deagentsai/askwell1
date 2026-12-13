import { z } from "zod";

/**
 * POST /api/clerk/webhook. The signature is verified before parsing; this
 * schema only checks the envelope. The route reads what it needs from `data`
 * and ignores events for other plans.
 */
export const clerkWebhookEventSchema = z.object({
  type: z.string(),
  data: z.record(z.string(), z.unknown()),
});
export type ClerkWebhookEvent = z.infer<typeof clerkWebhookEventSchema>;

export const clerkWebhookResponseSchema = z.object({ received: z.literal(true) });
export type ClerkWebhookResponse = z.infer<typeof clerkWebhookResponseSchema>;

/** GET /api/posthog-config */
export const posthogConfigResponseSchema = z.object({
  key: z.string(),
  host: z.string(),
});
export type PosthogConfigResponse = z.infer<typeof posthogConfigResponseSchema>;
