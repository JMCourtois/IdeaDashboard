import type { IdeaCluster } from "@/lib/types";
import { SourceBadge } from "@/components/source/SourceBadge";

export function IdeaCard({ idea }: { idea: IdeaCluster }) {
  return (
    <article className="rounded-md border hairline panel p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-main">{idea.title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{idea.problem}</p>
        </div>
        <div className="rounded-md border border-accent-soft bg-accent-soft px-3 py-2 text-center">
          <p className="text-[11px] uppercase tracking-[0.08em] text-accent">Score</p>
          <p className="font-mono text-xl font-semibold text-accent">{idea.score}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Field label="Customer" value={idea.targetCustomer} />
        <Field label="Solution" value={idea.proposedSolution} />
        <Field label="Monetization" value={idea.monetization} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.08em] text-muted">MVP feature set</p>
          <ul className="space-y-2">
            {idea.mvpFeatureSet.map((feature) => (
              <li key={feature} className="rounded-md panel-muted px-3 py-2 text-sm text-soft">
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.08em] text-muted">Evidence</p>
          <div className="space-y-2">
            {idea.evidence.slice(0, 5).map((signal) => (
              <a
                key={signal.id}
                href={signal.url ?? "#"}
                target={signal.url ? "_blank" : undefined}
                rel={signal.url ? "noreferrer" : undefined}
                className="block rounded-md border hairline panel-muted p-3 transition hover-panel"
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <SourceBadge source={signal.source} />
                  <span className="font-mono text-xs text-muted">{Math.round(signal.score)}</span>
                </div>
                <p className="line-clamp-2 text-sm font-medium text-main">{signal.title}</p>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs uppercase tracking-[0.08em] text-muted">Risks</p>
        <div className="flex flex-wrap gap-2">
          {idea.risks.map((risk) => (
            <span key={risk} className="rounded-md border border-warning-soft bg-warning-soft px-3 py-2 text-xs leading-5 text-warning">
              {risk}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border hairline panel-muted p-4">
      <p className="text-xs uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-2 text-sm leading-6 text-soft">{value}</p>
    </div>
  );
}
