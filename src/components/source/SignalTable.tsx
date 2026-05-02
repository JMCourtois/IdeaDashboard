import type { NormalizedSignal, ScoredSignal } from "@/lib/types";
import { domainFromUrl, formatDate } from "@/lib/utils";
import { EmptyState } from "@/components/dashboard/Primitives";
import { MetricPills } from "@/components/source/MetricPills";
import { SourceBadge } from "@/components/source/SourceBadge";

export function SignalTable({ items, showSource = false }: { items: Array<NormalizedSignal | ScoredSignal>; showSource?: boolean }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No cached signals yet"
        body="Run a query from this page to write the first local JSON snapshot."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-md border hairline panel">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead className="border-b hairline panel-muted text-xs uppercase tracking-[0.08em] text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Signal</th>
              {showSource ? <th className="px-4 py-3 font-medium">Source</th> : null}
              <th className="px-4 py-3 font-medium">Metrics</th>
              <th className="px-4 py-3 font-medium">Published</th>
              <th className="px-4 py-3 font-medium">Topics</th>
            </tr>
          </thead>
          <tbody className="divide-y hairline">
            {items.map((item) => (
              <tr key={item.id} className="align-top transition hover-panel">
                <td className="max-w-[420px] px-4 py-4">
                  <div className="space-y-1">
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noreferrer" className="line-clamp-2 text-sm font-medium text-main hover:text-accent">
                        {item.title}
                      </a>
                    ) : (
                      <p className="line-clamp-2 text-sm font-medium text-main">{item.title}</p>
                    )}
                    {item.description ? <p className="line-clamp-2 text-xs leading-5 text-muted">{item.description}</p> : null}
                    <p className="font-mono text-[11px] text-faint">{domainFromUrl(item.url) ?? item.author ?? item.externalId}</p>
                  </div>
                </td>
                {showSource ? (
                  <td className="px-4 py-4">
                    <SourceBadge source={item.source} />
                  </td>
                ) : null}
                <td className="px-4 py-4">
                  <MetricPills item={item} />
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-xs text-muted">{formatDate(item.publishedAt)}</td>
                <td className="px-4 py-4">
                  <div className="flex max-w-[240px] flex-wrap gap-1">
                    {item.topics.slice(0, 5).map((topic) => (
                      <span key={topic} className="rounded-md border hairline px-2 py-1 text-[11px] text-muted">
                        {topic}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
