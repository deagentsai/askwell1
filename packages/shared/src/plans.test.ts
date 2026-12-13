import { describe, expect, it } from "vitest";
import {
  DEFAULT_WIDGET_CONFIG,
  PLAN_LIMITS,
  applyPlanToConfig,
  getPlanLimits,
  getWidgetOptions,
  isConfigAllowedForPlan,
  planSchema,
} from "./plans";

const proConfig = {
  buttonColor: "#ff0000",
  position: "top-left",
  label: "Help",
  animation: "scale",
  headerText: "Hi there",
  showBadge: false,
} as const;

describe("PLAN_LIMITS", () => {
  it("matches the section 5 table", () => {
    expect(PLAN_LIMITS.free).toEqual({ projects: 1, messagesPerMonth: 100, knowledgeSources: 3 });
    expect(PLAN_LIMITS.pro).toEqual({ projects: 5, messagesPerMonth: 2000, knowledgeSources: 25 });
  });
  it("getPlanLimits reads by plan", () => {
    expect(getPlanLimits("free")).toBe(PLAN_LIMITS.free);
    expect(getPlanLimits("pro")).toBe(PLAN_LIMITS.pro);
  });
  it("planSchema accepts free and pro only", () => {
    expect(planSchema.safeParse("pro").success).toBe(true);
    expect(planSchema.safeParse("team").success).toBe(false);
  });
});

describe("widget options by plan", () => {
  it("Free is locked to defaults, Pro is open", () => {
    expect(getWidgetOptions("free")).toMatchObject({
      anyButtonColor: false,
      positions: ["bottom-right"],
      animations: ["fade"],
      canHideBadge: false,
    });
    expect(getWidgetOptions("pro").positions).toHaveLength(4);
    expect(getWidgetOptions("pro").animations).toEqual(["fade", "slide", "scale"]);
  });
  it("applyPlanToConfig resets Free to defaults and keeps Pro values", () => {
    expect(applyPlanToConfig("free", proConfig)).toEqual(DEFAULT_WIDGET_CONFIG);
    expect(applyPlanToConfig("pro", proConfig)).toEqual(proConfig);
  });
  it("isConfigAllowedForPlan", () => {
    expect(isConfigAllowedForPlan("free", DEFAULT_WIDGET_CONFIG)).toBe(true);
    expect(isConfigAllowedForPlan("free", proConfig)).toBe(false);
    expect(isConfigAllowedForPlan("pro", proConfig)).toBe(true);
  });
});
