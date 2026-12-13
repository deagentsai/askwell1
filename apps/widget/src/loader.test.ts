import { describe, expect, it } from "vitest";
import { init } from "./loader";

describe("widget loader", () => {
  it("is a no-op placeholder", () => {
    expect(init()).toBe(false);
  });
});
