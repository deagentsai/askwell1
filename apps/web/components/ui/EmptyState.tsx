import type { ReactNode } from "react";
import { GlassPanel } from "./GlassPanel";

export type EmptyStateProps = {
  title: string;
  description?: string;
  /** Optional call to action, e.g. a Button. */
  action?: ReactNode;
  className?: string;
};

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <GlassPanel className={className}>
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <h2 className="text-base font-semibold break-words">{title}</h2>
        {description ? <p className="max-w-prose text-sm break-words text-muted">{description}</p> : null}
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    </GlassPanel>
  );
}
