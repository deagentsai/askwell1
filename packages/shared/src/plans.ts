import { z } from "zod";

export const PLANS = ["free", "pro"] as const;
export const planSchema = z.enum(PLANS);
export type Plan = z.infer<typeof planSchema>;

export type PlanLimits = {
  projects: number;
  messagesPerMonth: number;
  knowledgeSources: number;
};

/** Project.md §5. Limits per plan: messages and sources are per project. */
export const PLAN_LIMITS: Readonly<Record<Plan, PlanLimits>> = {
  free: { projects: 1, messagesPerMonth: 100, knowledgeSources: 3 },
  pro: { projects: 5, messagesPerMonth: 2000, knowledgeSources: 25 },
};

export function getPlanLimits(plan: Plan): PlanLimits {
  return PLAN_LIMITS[plan];
}

export const WIDGET_POSITIONS = [
  "bottom-right",
  "bottom-left",
  "top-right",
  "top-left",
] as const;
export const widgetPositionSchema = z.enum(WIDGET_POSITIONS);
export type WidgetPosition = z.infer<typeof widgetPositionSchema>;

export const WIDGET_ANIMATIONS = ["fade", "slide", "scale"] as const;
export const widgetAnimationSchema = z.enum(WIDGET_ANIMATIONS);
export type WidgetAnimation = z.infer<typeof widgetAnimationSchema>;

export type WidgetConfigValues = {
  buttonColor: string;
  position: WidgetPosition;
  label: string;
  animation: WidgetAnimation;
  headerText: string;
  showBadge: boolean;
};

/** What a Free project gets, and what a new project starts with. */
export const DEFAULT_WIDGET_CONFIG: Readonly<WidgetConfigValues> = {
  buttonColor: "#000000",
  position: "bottom-right",
  label: "Chat with us",
  animation: "fade",
  headerText: "Ask us anything",
  showBadge: true,
};

export type WidgetOptionRules = {
  /** Any #rrggbb color is allowed (Pro), or only the default. */
  anyButtonColor: boolean;
  positions: readonly WidgetPosition[];
  customLabel: boolean;
  animations: readonly WidgetAnimation[];
  customHeaderText: boolean;
  /** The "Powered by" badge may be hidden. */
  canHideBadge: boolean;
};

/** Project.md §5 table: which widget options each plan may change. */
export const WIDGET_OPTIONS_BY_PLAN: Readonly<Record<Plan, WidgetOptionRules>> = {
  free: {
    anyButtonColor: false,
    positions: ["bottom-right"],
    customLabel: false,
    animations: ["fade"],
    customHeaderText: false,
    canHideBadge: false,
  },
  pro: {
    anyButtonColor: true,
    positions: WIDGET_POSITIONS,
    customLabel: true,
    animations: WIDGET_ANIMATIONS,
    customHeaderText: true,
    canHideBadge: true,
  },
};

export function getWidgetOptions(plan: Plan): WidgetOptionRules {
  return WIDGET_OPTIONS_BY_PLAN[plan];
}

/**
 * Returns the config a plan is actually allowed to show: every field the plan
 * may not change falls back to the default. Used by the server for the public
 * config route and to check saves.
 */
export function applyPlanToConfig(
  plan: Plan,
  config: WidgetConfigValues,
): WidgetConfigValues {
  const rules = getWidgetOptions(plan);
  const d = DEFAULT_WIDGET_CONFIG;
  return {
    buttonColor: rules.anyButtonColor ? config.buttonColor : d.buttonColor,
    position: rules.positions.includes(config.position) ? config.position : d.position,
    label: rules.customLabel ? config.label : d.label,
    animation: rules.animations.includes(config.animation) ? config.animation : d.animation,
    headerText: rules.customHeaderText ? config.headerText : d.headerText,
    showBadge: rules.canHideBadge ? config.showBadge : d.showBadge,
  };
}

/** True when the config uses nothing the plan is not allowed to change. */
export function isConfigAllowedForPlan(plan: Plan, config: WidgetConfigValues): boolean {
  const applied = applyPlanToConfig(plan, config);
  return (Object.keys(applied) as (keyof WidgetConfigValues)[]).every(
    (k) => applied[k] === config[k],
  );
}
