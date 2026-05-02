import Image from "next/image";
import type { IdeaCluster, ScoredSignal, SourceId } from "@/lib/types";
import { formatDate, formatNumber, sourceLabel } from "@/lib/utils";
import { SourceBadge } from "@/components/source/SourceBadge";
import { productHuntPost, productImageUrl } from "@/lib/product-hunt/shape";
import type { DashboardInsight, SourceHealth } from "@/lib/dashboard/insights";
import { PanelHeader, StatCard } from "@/components/dashboard/Primitives";

export function ExecutiveBrief({
  topSignal,
  topIdea,
  productItems,
}: {
  topSignal?: ScoredSignal;
  topIdea?: IdeaCluster;
  productItems: ScoredSignal[];
}) {
  return (
    <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-md border hairline panel p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.08em] text-accent">Signal readout</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-normal text-main">
              {topIdea?.title ?? topSignal?.title ?? "Run a few queries to generate the first opportunity readout"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              {topIdea?.whyNow ??
                topSignal?.description ??
                "The home dashboard becomes more useful as cached sources overlap: Product Hunt for launch quality, HN for discussion, GitHub for implementation momentum, and YouTube for demand."}
            </p>
          </div>
          <div className="grid min-w-44 grid-cols-2 gap-2">
            <MiniMetric label="Top score" value={topIdea ? String(topIdea.score) : topSignal ? String(Math.round(topSignal.score)) : "0"} />
            <MiniMetric label="Evidence" value={topIdea ? String(topIdea.evidence.length) : topSignal ? "1" : "0"} />
          </div>
        </div>

        {topIdea ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {topIdea.sources.map((source) => (
              <SourceBadge key={source} source={source} />
            ))}
          </div>
        ) : null}
      </div>

      <div className="rounded-md border hairline panel p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-main">Visual launch scan</h2>
          <SourceBadge source="product-hunt" />
        </div>
        {productItems.length === 0 ? (
          <p className="text-sm leading-6 text-muted">Run Product Hunt to turn this into a visual scan of product positioning.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {productItems.slice(0, 6).map((item) => {
              const imageUrl = productImageUrl(productHuntPost(item));

              return (
                <a key={item.id} href={item.url ?? "#"} target={item.url ? "_blank" : undefined} rel={item.url ? "noreferrer" : undefined} className="group overflow-hidden rounded-md border hairline panel-muted">
                  <div className="relative aspect-square">
                    {imageUrl ? (
                      <Image src={imageUrl} alt={`${item.title} thumbnail`} fill sizes="120px" className="object-cover transition duration-200 group-hover:scale-105" unoptimized />
                    ) : (
                      <div className="grid h-full place-items-center px-2 text-center text-[11px] leading-4 text-muted">{item.title}</div>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>

    </section>
  );
}

export function ExecutiveInsightStrip({ insights }: { insights: DashboardInsight[] }) {
  if (insights.length === 0) return null;

  return (
    <section className="grid gap-3 lg:grid-cols-3">
      {insights.slice(0, 3).map((insight) => (
        <article key={insight.title} className="panel rounded-md border hairline p-4">
          <div className="mb-3 flex items-start justify-between gap-3">
            <h2 className="text-sm font-semibold text-main">{insight.title}</h2>
            <span className="rounded-md bg-accent-soft px-2 py-1 font-mono text-xs text-accent">{Math.round(insight.score)}</span>
          </div>
          <p className="line-clamp-2 text-sm leading-6 text-muted">{insight.body}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {insight.sources.map((source) => (
              <SourceBadge key={source} source={source} />
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}

export function SourceHealthCompact({ health }: { health: SourceHealth[] }) {
  return (
    <section className="panel rounded-md border hairline p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-main">Source health</h2>
        <span className="text-xs text-muted">{health.filter((item) => item.itemCount > 0).length}/{health.length} active</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
        {health.map((item) => (
          <div key={item.source} className="rounded-md panel-muted p-3">
            <SourceBadge source={item.source} />
            <p className="mt-3 font-mono text-lg text-main">{formatNumber(item.itemCount)}</p>
            <p className="mt-1 text-xs text-muted">{item.lastRunStatus}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MetricStrip({
  totalSignals,
  sourceCount,
  ideaCount,
  lastRun,
}: {
  totalSignals: number;
  sourceCount: number;
  ideaCount: number;
  lastRun?: string;
}) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Qualified signals" value={formatNumber(totalSignals)} />
      <StatCard label="Sources active" value={`${sourceCount}/6`} />
      <StatCard label="Idea clusters" value={formatNumber(ideaCount)} />
      <StatCard label="Latest run" value={lastRun ? formatDate(lastRun) : "Never"} />
    </section>
  );
}

export function SignalList({
  title,
  source,
  items,
}: {
  title: string;
  source: SourceId;
  items: ScoredSignal[];
}) {
  return (
    <section className="rounded-md border hairline panel">
      <PanelHeader title={title} action={<SourceBadge source={source} />} />
      <div className="divide-y hairline">
        {items.length === 0 ? (
          <p className="px-4 py-8 text-sm text-muted">No cached {sourceLabel(source)} signals.</p>
        ) : (
          items.slice(0, 8).map((item) => (
            <a
              key={item.id}
              href={item.url ?? "#"}
              target={item.url ? "_blank" : undefined}
              rel={item.url ? "noreferrer" : undefined}
              className="block px-4 py-3 transition hover-panel"
            >
              <div className="flex gap-3">
                <span className="mt-0.5 font-mono text-xs text-accent">{Math.round(item.score)}</span>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-medium text-main">{item.title}</p>
                  <p className="mt-1 text-xs text-muted">{formatDate(item.publishedAt)}</p>
                </div>
              </div>
            </a>
          ))
        )}
      </div>
    </section>
  );
}

export function IdeaPreviewList({ ideas }: { ideas: IdeaCluster[] }) {
  return (
    <section className="rounded-md border hairline panel">
      <PanelHeader title="Top business idea clusters" />
      <div className="divide-y hairline">
        {ideas.length === 0 ? (
          <p className="px-4 py-8 text-sm text-muted">Run at least two source queries to create cross-source clusters.</p>
        ) : (
          ideas.slice(0, 6).map((idea) => (
            <div key={idea.id} className="px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-main">{idea.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{idea.whyNow}</p>
                </div>
                <span className="rounded-md bg-accent-soft px-2 py-1 font-mono text-xs text-accent">{idea.score}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {idea.sources.map((source) => (
                  <SourceBadge key={source} source={source} />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border hairline panel-muted p-3">
      <p className="text-[11px] uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-2 font-mono text-lg font-semibold text-accent">{value}</p>
    </div>
  );
}
