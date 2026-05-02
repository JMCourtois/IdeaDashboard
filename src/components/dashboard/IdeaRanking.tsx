import { BadgeCheck, CircleAlert, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import type { RankedOpportunity, ThesisScore } from "@/lib/types";
import { thesisBreakdown } from "@/lib/ideas/rubric";
import { formatNumber } from "@/lib/utils";
import { SourceBadge } from "@/components/source/SourceBadge";

export function StrategicRecommendation() {
  return (
    <section className="panel rounded-md border hairline p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-md border border-accent-soft bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
            <Trophy className="h-4 w-4" />
            Recommended strategy
          </div>
          <h2 className="text-2xl font-semibold text-main">Use services for cash flow, build BidIntel as the product.</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            The strongest two-month path is to sell AI Automation sprints now while using the repeated workflow evidence to validate BidIntel AI as the scalable vertical credit platform. Menu Concierge stays a small local experiment unless restaurants commit to paid pilots.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-3 lg:w-[520px]">
          <StrategyPill label="Cash flow" value="AI Automation" />
          <StrategyPill label="Scalable product" value="BidIntel AI" />
          <StrategyPill label="Side validation" value="Menu Concierge" />
        </div>
      </div>
    </section>
  );
}

export function ThesisScoreboard({ scores }: { scores: ThesisScore[] }) {
  return (
    <section className="grid gap-4 xl:grid-cols-3">
      {scores.map((score, index) => (
        <article key={score.thesis.id} className="panel rounded-md border hairline p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.08em] text-muted">Thesis rank {index + 1}</p>
              <h2 className="mt-2 text-lg font-semibold text-main">{score.thesis.shortName}</h2>
            </div>
            <span className="rounded-md bg-accent-soft px-3 py-2 font-mono text-sm font-semibold text-accent">
              {score.adjustedScore}/10
            </span>
          </div>
          <p className="text-sm leading-6 text-muted">{score.thesis.verdict}</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <MiniStat label="Base" value={score.baseScore.toString()} />
            <MiniStat label="Evidence" value={score.evidenceScore.toString()} />
            <MiniStat label="Sources" value={score.sourceCount.toString()} />
          </div>
          <div className="mt-4 space-y-2">
            {thesisBreakdown(score.thesis).map((criterion) => (
              <div key={criterion.id}>
                <div className="mb-1 flex justify-between text-xs text-muted">
                  <span>{criterion.label}</span>
                  <span>{criterion.score}/10</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full panel-muted">
                  <div className="h-full rounded-full bg-accent-soft" style={{ width: `${criterion.score * 10}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}

export function RankedOpportunityList({ opportunities }: { opportunities: RankedOpportunity[] }) {
  return (
    <section className="space-y-4">
      {opportunities.map((opportunity, index) => (
        <article key={opportunity.id} className="panel rounded-md border hairline p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs uppercase tracking-[0.08em] text-muted">
                Rank {index + 1} · {opportunity.type === "thesis" ? "Strategic thesis" : "API cluster"}
              </p>
              <h2 className="mt-2 text-xl font-semibold text-main">{opportunity.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{opportunity.verdict}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 lg:w-[360px]">
              <MiniStat label="Score" value={opportunity.score.toString()} />
              <MiniStat label="Base" value={opportunity.baseScore?.toString() ?? "-"} />
              <MiniStat label="Evidence" value={opportunity.evidenceScore?.toString() ?? formatNumber(opportunity.evidence.length)} />
            </div>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <Field title="Best use" body={opportunity.bestUse} icon={<BadgeCheck className="h-4 w-4" />} />
            <Field title="MVP angle" body={opportunity.mvpAngle} icon={<Trophy className="h-4 w-4" />} />
            <Field title="Main risk" body={opportunity.risks[0] ?? "Validate willingness to pay before building deeper."} icon={<CircleAlert className="h-4 w-4" />} />
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {opportunity.sources.length === 0 || (opportunity.evidenceScore ?? 0) < 2.5 ? (
              <span className="rounded-md border border-warning-soft bg-warning-soft px-3 py-2 text-xs leading-5 text-warning">
                Needs more targeted query data before this evidence score is reliable.
              </span>
            ) : null}
            {opportunity.sources.map((source) => (
              <SourceBadge key={source} source={source} />
            ))}
          </div>

          <div className="mt-5 grid gap-2 lg:grid-cols-2">
            {opportunity.evidence.slice(0, 4).map((item) => (
              <a key={item.id} href={item.url ?? "#"} target={item.url ? "_blank" : undefined} rel={item.url ? "noreferrer" : undefined} className="rounded-md border hairline panel-muted p-3 transition hover-panel">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <SourceBadge source={item.source} />
                  <span className="font-mono text-xs text-accent">{Math.round(item.score)}</span>
                </div>
                <p className="line-clamp-2 text-sm font-medium text-main">{item.title}</p>
              </a>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}

function StrategyPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border hairline panel-muted p-3">
      <p className="text-xs uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-2 text-sm font-semibold text-main">{value}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border hairline panel-muted p-3 text-center">
      <p className="text-[11px] uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-2 font-mono text-lg font-semibold text-main">{value}</p>
    </div>
  );
}

function Field({ title, body, icon }: { title: string; body: string; icon: ReactNode }) {
  return (
    <div className="rounded-md border hairline panel-muted p-4">
      <p className="flex items-center gap-2 text-xs uppercase tracking-[0.08em] text-muted">
        <span className="text-accent">{icon}</span>
        {title}
      </p>
      <p className="mt-2 text-sm leading-6 text-soft">{body}</p>
    </div>
  );
}
