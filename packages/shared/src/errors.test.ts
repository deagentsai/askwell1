import { describe, expect, it } from "vitest";
import { ERROR_CODES, ERROR_STATUS, apiErrorSchema, makeApiError } from "./errors";

describe("api error", () => {
  it("accepts { error: { code, message } }", () => {
    expect(apiErrorSchema.safeParse({ error: { code: "not_found", message: "No" } }).success).toBe(true);
  });
  it("rejects an unknown code or a missing message", () => {
    expect(apiErrorSchema.safeParse({ error: { code: "nope", message: "x" } }).success).toBe(false);
    expect(apiErrorSchema.safeParse({ error: { code: "not_found" } }).success).toBe(false);
  });
  it("makeApiError builds a valid error", () => {
    expect(apiErrorSchema.parse(makeApiError("plan_required", "Upgrade"))).toEqual({
      error: { code: "plan_required", message: "Upgrade" },
    });
  });
  it("every code has an HTTP status; plan_required is 402", () => {
    for (const c of ERROR_CODES) expect(ERROR_STATUS[c]).toBeGreaterThanOrEqual(400);
    expect(ERROR_STATUS.plan_required).toBe(402);
  });
});
