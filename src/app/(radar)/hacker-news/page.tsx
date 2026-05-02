import { readSourceCache } from "@/lib/cache/json-cache";
import { scoreSignals } from "@/lib/scoring/score-items";
import { getSourceAdapter, getSourceStatus } from "@/lib/sources/registry";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RunQueryForm } from "@/components/source/RunQueryForm";
import { SignalTable } from "@/components/source/SignalTable";

export default async function HackerNewsPage() {
  const hnAdapter = getSourceAdapter("hacker-news");
  const algoliaAdapter = getSourceAdapter("hn-algolia");
  const hnCache = await readSourceCache("hacker-news");
  const algoliaCache = await readSourceCache("hn-algolia");
  const items = scoreSignals([...hnCache.items, ...algoliaCache.items]);
  const hnStatus = getSourceStatus(hnAdapter);
  const algoliaStatus = getSourceStatus(algoliaAdapter);

  return (
    <>
      <PageHeader
        title="Hacker News Signal"
        description="Show HN launches, high-comment stories, and keyword searches for founder and developer pain."
      />

      <section className="mb-5 grid gap-3 lg:grid-cols-2">
        <RunQueryForm
          source="hacker-news"
          queries={hnAdapter.defaultQueries}
          disabledReason={hnStatus.runnable ? undefined : `Missing ${hnStatus.missingEnv.join(", ")} in .env.local.`}
        />
        <RunQueryForm
          source="hn-algolia"
          queries={algoliaAdapter.defaultQueries}
          disabledReason={algoliaStatus.runnable ? undefined : `Missing ${algoliaStatus.missingEnv.join(", ")} in .env.local.`}
        />
      </section>

      <section className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat label="HN cached" value={hnCache.items.length.toString()} />
        <Stat label="Algolia cached" value={algoliaCache.items.length.toString()} />
        <Stat label="Combined signals" value={items.length.toString()} />
      </section>

      <SignalTable items={items} showSource />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel rounded-md border p-4">
      <p className="text-xs uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-2 text-lg font-semibold text-main">{value}</p>
    </div>
  );
}
