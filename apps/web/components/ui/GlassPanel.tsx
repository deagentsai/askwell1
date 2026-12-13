import type { HTMLAttributes } from "react";
import { cn } from "./cn";

export type GlassPanelProps = HTMLAttributes<HTMLDivElement> & {
  /** Stronger blur and a raised shadow, for overlays and hero cards. */
  raised?: boolean;
};

/** Blurred, translucent panel. Uses the theme tokens, so it works in dark and light. */
export function GlassPanel({ raised = false, className, ...props }: GlassPanelProps) {
  return (
    <div
      className={cn(
        "w-full min-w-0 rounded-panel border border-glass-border bg-glass p-4 text-foreground sm:p-6",
        raised ? "shadow-raised backdrop-blur-glass-strong" : "shadow-glass backdrop-blur-glass",
        className,
      )}
      {...props}
    />
  );
}
