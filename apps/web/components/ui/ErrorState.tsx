import type { ReactNode } from "react";
import { GlassPanel } from "./GlassPanel";

export type ErrorStateProps = {
  title?: string;
  message?: string;
  /** Optional recovery action, e.g. a "Try again" Button. */
  action?: ReactNode;
  className?: string;
};

export function ErrorState({
  title = "Something went wrong",
  message,
  action,
  className,
}: ErrorStateProps) {
  return (
    <GlassPanel className={className}>
      <div role="alert" className="flex flex-col items-center gap-3 py-6 text-center">
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-full border border-foreground text-sm font-semibold"
        >
          !
        </span>
        <h2 className="text-base font-semibold break-words">{title}</h2>
        {message ? <p className="max-w-prose text-sm break-words text-muted">{message}</p> : null}
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    </GlassPanel>
  );
}
