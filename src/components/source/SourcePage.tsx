import type { SourceId } from "@/lib/types";
import { readSourceCache, getLastSuccessfulRun } from "@/lib/cache/json-cache";
import { getSourceAdapter, getSourceStatus } from "@/lib/sources/registry";
import { scoreSignals } from "@/lib/scoring/score-items";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatCard } from "@/components/dashboard/Primitives";
import { RunQueryForm } from "@/components/source/RunQueryForm";
import { SignalTable } from "@/components/source/SignalTable";

export async function SourcePage({ source, title, description }: { source: SourceId; title?: string; description?: string }) {
  const adapter = getSourceAdapter(source);
  const status = getSourceStatus(adapter);
  const cache = await readSourceCache(source);
  const lastSuccess = getLastSuccessfulRun(cache);
  const scored = scoreSignals(cache.items);
  const disabledReason = status.runnable ? undefined : `Missing ${status.missingEnv.join(", ")} in .env.local.`;

  return (
    <>
      <PageHeader
        title={title ?? adapter.label}
        description={description ?? adapter.description}
        action={<RunQueryForm source={source} queries={adapter.defaultQueries} disabledReason={disabledReason} />}
      />

      <div className="mb-5 rounded-md border hairline panel-muted p-3 text-sm leading-6 text-muted">
        Raw source inspection: this page shows the cached API results for debugging and source review. Dashboard, ranking, and Idea Lab pages apply business-relevance filtering before using signals.
      </div>

      <section className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Cached signals" value={cache.items.length.toString()} />
        <StatCard label="Last successful run" value={lastSuccess ? formatDate(lastSuccess.finishedAt) : "Never"} />
        <StatCard label="Last status" value={cache.runs[0]?.status ?? "Idle"} tone={cache.runs[0]?.status === "error" ? "bad" : "normal"} />
      </section>

      {cache.runs[0]?.status === "error" ? (
        <div className="mb-5 rounded-md border border-danger-soft bg-danger-soft p-4 text-sm leading-6 text-danger">
          {cache.runs[0].error}
        </div>
      ) : null}

      <SignalTable items={scored} />
    </>
  );
}
