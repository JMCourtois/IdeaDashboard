import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/dashboard/Primitives";
import { SourceBadge } from "@/components/source/SourceBadge";
import { buildImplementationIdeas, getRadarData } from "@/lib/dashboard/radar-data";

export default async function IdeasPage() {
  const { ideas: clusters, thesisScores } = await getRadarData({ ideaLimit: 8 });
  const ideas = buildImplementationIdeas(thesisScores, clusters);

  return (
    <>
      <PageHeader
        title="Idea Lab"
        description="A compact implementation list: strategic theses first, then only qualified clusters that look like things we could actually build."
      />

      {ideas.length === 0 ? (
        <EmptyState
          title="No implementation ideas yet"
          body="Run targeted source queries to create business-relevant idea candidates."
          className="min-h-80"
        />
      ) : (
        <section className="panel rounded-md border hairline">
          <div className="grid gap-3 border-b hairline p-4 md:grid-cols-[1.2fr_0.8fr_1fr_120px]">
            <p className="text-xs uppercase tracking-[0.08em] text-muted">Idea</p>
            <p className="hidden text-xs uppercase tracking-[0.08em] text-muted md:block">Customer</p>
            <p className="hidden text-xs uppercase tracking-[0.08em] text-muted md:block">2-month MVP</p>
            <p className="hidden text-xs uppercase tracking-[0.08em] text-muted md:block">Score</p>
          </div>
          <div className="divide-y hairline">
            {ideas.map((idea) => (
              <article key={idea.id} className="grid gap-4 p-4 md:grid-cols-[1.2fr_0.8fr_1fr_120px] md:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-main">{idea.title}</h2>
                    <span className="rounded-md border hairline px-2 py-1 text-xs text-muted">{idea.type}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {idea.sources.map((source) => (
                      <SourceBadge key={source} source={source} />
                    ))}
                  </div>
                  <div className="mt-3 space-y-1">
                    {idea.evidence.slice(0, 2).map((signal) => (
                      <a key={signal.id} href={signal.url ?? "#"} target={signal.url ? "_blank" : undefined} rel={signal.url ? "noreferrer" : undefined} className="block line-clamp-2 text-xs text-muted transition hover:text-main">
                        {signal.title}
                      </a>
                    ))}
                  </div>
                </div>
                <p className="text-sm leading-6 text-soft">{idea.customer}</p>
                <p className="text-sm leading-6 text-muted">{idea.mvp}</p>
                <div className="rounded-md border border-accent-soft bg-accent-soft px-3 py-2 text-center md:justify-self-end">
                  <p className="font-mono text-lg font-semibold text-accent">{idea.score}</p>
                  <p className="text-[11px] uppercase tracking-[0.08em] text-accent">{idea.evidence.length} evidence</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
