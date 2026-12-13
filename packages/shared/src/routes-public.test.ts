import { describe, expect, it } from "vitest";
import { MAX_MESSAGE_LENGTH } from "./constants";
import { chatRequestSchema, widgetConfigQuerySchema } from "./routes-public";

const ok = { key: "pk_abc123", visitorId: "v1", message: "Hello" };

describe("widget config query", () => {
  it("accepts a pk_ key", () => {
    expect(widgetConfigQuerySchema.safeParse({ key: "pk_abc" }).success).toBe(true);
  });
  it("rejects a bad or missing key", () => {
    expect(widgetConfigQuerySchema.safeParse({ key: "abc" }).success).toBe(false);
    expect(widgetConfigQuerySchema.safeParse({}).success).toBe(false);
  });
});

describe("chat request", () => {
  it("accepts a valid message, with or without conversationId", () => {
    expect(chatRequestSchema.safeParse(ok).success).toBe(true);
    expect(chatRequestSchema.safeParse({ ...ok, conversationId: "c1" }).success).toBe(true);
  });
  it("accepts a message at the limit and rejects one over it", () => {
    expect(MAX_MESSAGE_LENGTH).toBe(1000);
    expect(chatRequestSchema.safeParse({ ...ok, message: "a".repeat(MAX_MESSAGE_LENGTH) }).success).toBe(true);
    expect(chatRequestSchema.safeParse({ ...ok, message: "a".repeat(MAX_MESSAGE_LENGTH + 1) }).success).toBe(false);
  });
  it("rejects empty messages, missing visitorId, bad key", () => {
    expect(chatRequestSchema.safeParse({ ...ok, message: "   " }).success).toBe(false);
    expect(chatRequestSchema.safeParse({ key: ok.key, message: "Hi" }).success).toBe(false);
    expect(chatRequestSchema.safeParse({ ...ok, key: "x" }).success).toBe(false);
  });
});
