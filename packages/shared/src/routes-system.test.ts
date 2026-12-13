import { describe, expect, it } from "vitest";
import { APP_NAME } from "./index";
import {
  clerkWebhookEventSchema,
  clerkWebhookResponseSchema,
  posthogConfigResponseSchema,
} from "./routes-system";

describe("system routes", () => {
  it("webhook envelope: valid and invalid", () => {
    expect(clerkWebhookEventSchema.safeParse({ type: "subscriptionItem.active", data: { a: 1 } }).success).toBe(true);
    expect(clerkWebhookEventSchema.safeParse({ data: {} }).success).toBe(false);
    expect(clerkWebhookResponseSchema.safeParse({ received: true }).success).toBe(true);
  });
  it("posthog config: valid and invalid", () => {
    expect(posthogConfigResponseSchema.safeParse({ key: "phc_x", host: "https://eu.i.posthog.com" }).success).toBe(true);
    expect(posthogConfigResponseSchema.safeParse({ key: "phc_x" }).success).toBe(false);
  });
  it("keeps APP_NAME", () => {
    expect(APP_NAME).toBe("Askwell");
  });
});
