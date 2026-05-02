"use client";

import { useActionState } from "react";
import { LoaderCircle, Play } from "lucide-react";
import type { QueryPreset, RunSourceResult, SourceId } from "@/lib/types";
import { runSourceFormAction } from "@/app/actions";
import { cn } from "@/lib/utils";

export function RunQueryForm({
  source,
  queries,
  disabledReason,
}: {
  source: SourceId;
  queries: QueryPreset[];
  disabledReason?: string;
}) {
  const [state, formAction, pending] = useActionState(runSourceFormAction, null);
  const disabled = Boolean(disabledReason) || pending;

  return (
    <form action={formAction} className="rounded-md border hairline panel p-3">
      <input type="hidden" name="source" value={source} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor={`${source}-query`}>
          Query preset
        </label>
        <select
          id={`${source}-query`}
          name="queryKey"
          className="h-10 min-w-0 rounded-md border hairline-strong panel-muted px-3 text-sm text-main outline-none transition focus:border-accent-soft sm:w-64"
          disabled={disabled}
        >
          {queries.map((query) => (
            <option key={query.key} value={query.key} className="bg-[var(--panel)] text-main">
              {query.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={disabled}
          className={cn(
            "inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition",
            disabled ? "cursor-not-allowed panel-soft text-muted" : "bg-accent-soft text-accent border border-accent-soft hover:opacity-80",
          )}
        >
          {pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          Run query
        </button>
      </div>

      {disabledReason ? <p className="mt-3 text-xs leading-5 text-warning">{disabledReason}</p> : null}
      {state ? <RunResult result={state} /> : null}
    </form>
  );
}

function RunResult({ result }: { result: RunSourceResult }) {
  return (
    <p className={cn("mt-3 text-xs leading-5", result.status === "success" ? "text-accent" : "text-danger")}>
      {result.message}
    </p>
  );
}
