import { describe, expect, it } from "vitest";
import { isProtectedPath } from "./routes";

describe("isProtectedPath", () => {
  it.each([
    "/dashboard",
    "/dashboard/",
    "/dashboard/projects/123",
    "/api/projects",
    "/api/projects/abc/knowledge",
    "/api/projects/abc/conversations",
    "/api/projects/abc/config",
    "/api/knowledge/abc",
    "/api/conversations/abc",
    "/Dashboard",
    "//dashboard",
    "/%64ashboard",
    "/api/%70rojects",
    "/%E0%A4%A", // malformed encoding fails closed
  ])("protects %s", (path) => {
    expect(isProtectedPath(path)).toBe(true);
  });

  it.each([
    "/",
    "/embed",
    "/embed/abc",
    "/sign-in",
    "/sign-in/factor-one",
    "/sign-up",
    "/sign-up/verify-email-address",
    "/api/widget/config",
    "/api/widget/chat",
    "/api/clerk/webhook",
    "/api/posthog-config",
    "/dashboards",
    "/api/projectsx",
  ])("leaves %s public", (path) => {
    expect(isProtectedPath(path)).toBe(false);
  });
});
