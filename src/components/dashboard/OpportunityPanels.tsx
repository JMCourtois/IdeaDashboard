import Link from "next/link";
import { ArrowRight, CircleDot, Gauge, LineChart, Radar, Sparkles } from "lucide-react";
import type { DashboardInsight, DemandSupplyRow, SourceHealth, TopicMatrixRow } from "@/lib/dashboard/insights";
import type { IdeaCluster, OpportunityDetail, ScoredSignal, SourceId } from "@/lib/types";
import { sourceRole } from "@/lib/dashboard/insights";
import { formatDate, formatNumber, sourceLabel } from "@/lib/utils";
import { DetailModal } from "@/components/dashboard/DetailModal";
import { SourceBadge } from "@/components/source/SourceBadge";

export function DecisionGuide({ detail }: { detail: OpportunityDetail }) {
  return (
    <section className="panel rounded-md border hairline p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs uppercase tracking-[0.08em] text-accent">How to read this dashboard</p>
          <h2 className="mt-2 text-xl font-semibold text-main">Use it to choose what to validate next.</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Demand signals show what people are asking about. Supply signals show what builders and startups are shipping.
            The useful opportunities are where a concrete customer pain, visible momentum, and a two-month validation path overlap.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-3 lg:w-[560px]">
          {detail.lenses.map((lens) => (
            <div key={lens.label} className="rounded-md border hairline panel-muted p-3">
              <p className="text-[11px] uppercase tracking-[0.08em] text-muted">{lens.label}</p>
              <p className="mt-2 text-sm font-semibold text-main">{lens.value}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <DetailModal detail={detail} label="Open guide" />
      </div>
    </section>
  );
}

export function SourceHealthGrid({ health }: { health: SourceHealth[] }) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      {health.map((item) => (
        <div key={item.source} className="panel rounded-md border hairline p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <SourceBadge source={item.source} />
            <span className={item.lastRunStatus === "error" ? "text-danger text-xs" : "text-accent text-xs"}>
              {item.lastRunStatus}
            </span>
          </div>
          <p className="text-2xl font-semibold text-main">{formatNumber(item.itemCount)}</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-xs text-muted">{item.lastRunLabel}</p>
            <Link href={sourceRoute(item.source)} className="text-xs font-medium text-accent transition hover:text-main">
              Inspect
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}

export function InsightCommandCenter({
  insights,
  details = {},
}: {
  insights: DashboardInsight[];
  details?: Record<string, OpportunityDetail>;
}) {
  return (
    <section className="panel rounded-md border hairline p-5">
      <div className="mb-5 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-md border border-accent-soft bg-accent-soft text-accent">
          <Radar className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-main">What looks worth validating?</h2>
          <p className="text-sm text-muted">Plain-language readouts from cached signals and cross-source overlap.</p>
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {insights.length === 0 ? (
          <p className="text-sm text-muted">Run source queries to generate insight cards.</p>
        ) : (
          insights.map((insight) => (
            <article key={insight.title} className="rounded-md border hairline panel-muted p-4">
              <div className="mb-3 flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold text-main">{insight.title}</h3>
                <span className="rounded-md bg-accent-soft px-2 py-1 font-mono text-xs text-accent">{Math.round(insight.score)}</span>
              </div>
              <p className="text-sm leading-6 text-muted">{insight.body}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {insight.sources.map((source) => (
                    <SourceBadge key={source} source={source} />
                  ))}
                </div>
                {details[insight.title] ? <DetailModal detail={details[insight.title]} /> : null}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export function TopicMatrix({
  rows,
  details = {},
}: {
  rows: TopicMatrixRow[];
  details?: Record<string, OpportunityDetail>;
}) {
  return (
    <section className="panel rounded-md border hairline">
      <div className="border-b hairline p-4">
        <h2 className="text-lg font-semibold text-main">Which repeated themes are usable?</h2>
        <p className="mt-1 text-sm text-muted">Topics become more useful when they repeat across independent demand and supply channels.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left">
          <thead className="panel-muted text-xs uppercase tracking-[0.08em] text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Topic</th>
              <th className="px-4 py-3 font-medium">Sources</th>
              <th className="px-4 py-3 font-medium">Demand</th>
              <th className="px-4 py-3 font-medium">Supply</th>
              <th className="px-4 py-3 font-medium">Score</th>
              <th className="px-4 py-3 font-medium">Top evidence</th>
              <th className="px-4 py-3 font-medium">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y hairline">
            {rows.map((row) => (
              <tr key={row.topic} className="align-top">
                <td className="px-4 py-4">
                  <p className="font-medium text-main">{row.topic}</p>
                  <p className="mt-1 text-xs text-muted">{row.totalEvidence} evidence items</p>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {row.sources.map((source) => (
                      <SourceBadge key={source} source={source} />
                    ))}
                  </div>
                </td>
                <td className="px-4 py-4 font-mono text-sm text-main">{Math.round(row.demandScore)}</td>
                <td className="px-4 py-4 font-mono text-sm text-main">{Math.round(row.supplyScore)}</td>
                <td className="px-4 py-4 font-mono text-sm text-accent">{Math.round(row.score)}</td>
                <td className="max-w-[280px] px-4 py-4 text-sm text-muted">{row.topEvidence[0]?.title ?? "No evidence"}</td>
                <td className="px-4 py-4">{details[row.topic] ? <DetailModal detail={details[row.topic]} /> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function DemandSupplyMap({
  rows,
  details = {},
}: {
  rows: DemandSupplyRow[];
  details?: Record<string, OpportunityDetail>;
}) {
  return (
    <section className="panel rounded-md border hairline p-5">
      <div className="mb-5 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-md border border-accent-soft bg-accent-soft text-accent">
          <Gauge className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-main">Where does demand look stronger than supply?</h2>
          <p className="text-sm text-muted">Use this to find themes that deserve customer interviews or sharper queries.</p>
        </div>
      </div>
      <div className="space-y-3">
        {rows.map((row) => {
          const max = Math.max(row.demandScore, row.supplyScore, 1);
          const demandWidth = `${Math.max(4, (row.demandScore / max) * 100)}%`;
          const supplyWidth = `${Math.max(4, (row.supplyScore / max) * 100)}%`;

          return (
            <article key={row.topic} className="rounded-md border hairline panel-muted p-4">
              <div className="mb-3 flex items-center justify-between gap-4">
                <h3 className="text-sm font-semibold text-main">{row.topic}</h3>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-accent">gap {Math.round(row.gapScore)}</span>
                  {details[row.topic] ? <DetailModal detail={details[row.topic]} /> : null}
                </div>
              </div>
              <Bar label="Demand" width={demandWidth} value={row.demandScore} />
              <Bar label="Supply" width={supplyWidth} value={row.supplyScore} />
              <div className="mt-3 grid gap-2 md:grid-cols-2">
                <EvidenceMini title="Demand evidence" items={row.demandEvidence} />
                <EvidenceMini title="Supply evidence" items={row.supplyEvidence} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function RankedIdeaBoard({
  ideas,
  details = {},
}: {
  ideas: IdeaCluster[];
  details?: Record<string, OpportunityDetail>;
}) {
  return (
    <section>
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-main">Which ideas can become a two-month experiment?</h2>
        <p className="mt-1 text-sm text-muted">Each card keeps the MVP angle visible and opens into evidence, caveats, and next action.</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {ideas.slice(0, 8).map((idea, index) => (
          <article key={idea.id} className="panel rounded-md border hairline p-5">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.08em] text-muted">Rank {index + 1}</p>
                <h3 className="mt-2 text-lg font-semibold text-main">{idea.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-accent-soft px-3 py-2 font-mono text-sm text-accent">{Math.round(idea.score)}</span>
                {details[idea.id] ? <DetailModal detail={details[idea.id]} /> : null}
              </div>
            </div>
            <p className="text-sm leading-6 text-muted">{idea.problem}</p>
            <div className="mt-4 rounded-md panel-muted p-3">
              <p className="text-xs uppercase tracking-[0.08em] text-muted">MVP angle</p>
              <p className="mt-2 text-sm text-main">{idea.mvpFeatureSet[0]}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {idea.sources.map((source) => (
                <SourceBadge key={source} source={source} />
              ))}
            </div>
            <div className="mt-4 space-y-2">
              {idea.evidence.slice(0, 3).map((item) => (
                <a key={item.id} href={item.url ?? "#"} target={item.url ? "_blank" : undefined} rel={item.url ? "noreferrer" : undefined} className="flex items-center gap-3 rounded-md border hairline p-2 transition hover-panel">
                  <SourceBadge source={item.source} />
                  <span className="line-clamp-2 text-sm text-muted">{item.title}</span>
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function EvidenceTimeline({
  items,
  details = {},
}: {
  items: ScoredSignal[];
  details?: Record<string, OpportunityDetail>;
}) {
  return (
    <section className="panel rounded-md border hairline p-5">
      <div className="mb-5 flex items-center gap-3">
        <LineChart className="h-5 w-5 text-accent" />
        <h2 className="text-lg font-semibold text-main">Recent evidence timeline</h2>
      </div>
      <div className="space-y-3">
        {items
          .slice()
          .sort((a, b) => new Date(b.publishedAt ?? b.capturedAt).getTime() - new Date(a.publishedAt ?? a.capturedAt).getTime())
          .slice(0, 14)
          .map((item) => (
            <div key={item.id} className="grid gap-3 rounded-md border hairline p-3 transition hover-panel md:grid-cols-[120px_120px_1fr_110px] md:items-center">
              <span className="text-xs text-muted">{formatDate(item.publishedAt ?? item.capturedAt)}</span>
              <SourceBadge source={item.source} />
              {item.url ? (
                <a href={item.url} target="_blank" rel="noreferrer" className="line-clamp-2 text-sm text-main transition hover:text-accent">
                  {item.title}
                </a>
              ) : (
                <span className="line-clamp-2 text-sm text-main">{item.title}</span>
              )}
              <span className="flex items-center justify-end gap-2">
                <span className="font-mono text-xs text-accent">{Math.round(item.score)}</span>
                {details[item.id] ? <DetailModal detail={details[item.id]} label="Info" /> : null}
              </span>
            </div>
          ))}
      </div>
    </section>
  );
}

export function SourceRoleLegend() {
  const sources: SourceId[] = ["youtube", "hacker-news", "hn-algolia", "github", "product-hunt", "yc"];

  return (
    <div className="flex flex-wrap gap-2">
      {sources.map((source) => (
        <span key={source} className="inline-flex items-center gap-2 rounded-md border hairline px-2 py-1 text-xs text-muted">
          <CircleDot className="h-3 w-3 text-accent" />
          {sourceLabel(source)}: {sourceRole(source)}
        </span>
      ))}
    </div>
  );
}

function Bar({ label, width, value }: { label: string; width: string; value: number }) {
  return (
    <div className="mb-2">
      <div className="mb-1 flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span>{Math.round(value)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full panel">
        <div className="h-full rounded-full bg-accent-soft" style={{ width }} />
      </div>
    </div>
  );
}

function EvidenceMini({ title, items }: { title: string; items: ScoredSignal[] }) {
  return (
    <div className="rounded-md panel p-3">
      <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.08em] text-muted">
        <Sparkles className="h-3 w-3" />
        {title}
      </p>
      {items.length === 0 ? (
        <p className="text-xs text-muted">No direct evidence in top rows.</p>
      ) : (
        <div className="space-y-2">
          {items.slice(0, 2).map((item) => (
            <a key={item.id} href={item.url ?? "#"} target={item.url ? "_blank" : undefined} rel={item.url ? "noreferrer" : undefined} className="flex items-start gap-2 text-xs text-muted transition hover:text-main">
              <ArrowRight className="mt-0.5 h-3 w-3 text-accent" />
              <span className="line-clamp-2">{item.title}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function sourceRoute(source: SourceId) {
  const routes: Record<SourceId, string> = {
    "product-hunt": "/product-launches",
    yc: "/yc",
    "hacker-news": "/hacker-news",
    "hn-algolia": "/hacker-news",
    github: "/github",
    youtube: "/youtube",
  };

  return routes[source];
}
