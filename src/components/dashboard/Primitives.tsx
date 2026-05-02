import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  body,
  action,
  className,
}: {
  title: string;
  body: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid min-h-64 place-items-center rounded-md border border-dashed hairline-strong panel-muted px-6 text-center", className)}>
      <div>
        <p className="text-sm font-medium text-soft">{title}</p>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted">{body}</p>
        {action ? <div className="mt-4">{action}</div> : null}
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  tone = "normal",
  className,
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: "normal" | "accent" | "bad";
  className?: string;
}) {
  return (
    <div className={cn("rounded-md border hairline panel p-4", className)}>
      <p className="text-xs uppercase tracking-[0.08em] text-muted">{label}</p>
      <p
        className={cn(
          "mt-2 text-2xl font-semibold tracking-normal",
          tone === "accent" && "font-mono text-accent",
          tone === "bad" && "text-danger",
          tone === "normal" && "text-main",
        )}
      >
        {value}
      </p>
      {detail ? <p className="mt-1 text-xs leading-5 text-muted">{detail}</p> : null}
    </div>
  );
}

export function PanelHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3 border-b hairline px-4 py-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div>
        <h2 className="text-sm font-semibold text-main">{title}</h2>
        {description ? <p className="mt-1 text-xs leading-5 text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
