import { GlassPanel } from "./GlassPanel";

export type LoadingStateProps = {
  label?: string;
  className?: string;
};

export function LoadingState({ label = "Loading…", className }: LoadingStateProps) {
  return (
    <GlassPanel className={className}>
      <div role="status" aria-live="polite" className="flex items-center justify-center gap-3 py-6">
        <span
          aria-hidden="true"
          className="size-5 shrink-0 animate-spin rounded-full border-2 border-border border-t-foreground"
        />
        <span className="text-sm break-words text-muted">{label}</span>
      </div>
    </GlassPanel>
  );
}
