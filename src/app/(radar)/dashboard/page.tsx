import { PageHeader } from "@/components/dashboard/PageHeader";
import { ChartCard, DemandSupplyBars, EvidenceCoverageBars, EvidenceTrendChart, OpportunityScoreBars } from "@/components/dashboard/Charts";
import { ExecutiveBrief, ExecutiveInsightStrip, IdeaPreviewList, MetricStrip, SignalList, SourceHealthCompact } from "@/components/dashboard/RadarWidgets";
import {
  buildEvidenceTrendChart,
  buildOpportunityScoreChart,
  buildThesisDemandSupplyChart,
  buildThesisEvidenceCoverageChart,
} from "@/lib/dashboard/charts";
import { getRadarData, topSignalsFor } from "@/lib/dashboard/radar-data";

export default async function DashboardPage() {
  const { activeSources, health, ideas, insights, lastRun, qualified, thesisScores } = await getRadarData();

  return (
    <>
      <PageHeader
        title="Executive Radar"
        description="A fast overview of cached product, startup, developer, and creator signals that can point toward two-month MVP opportunities."
      />

      <div className="space-y-5">
        <MetricStrip totalSignals={qualified.length} sourceCount={activeSources} ideaCount={ideas.length} lastRun={lastRun?.finishedAt} />
        <SourceHealthCompact health={health} />
        <ExecutiveInsightStrip insights={insights} />

        <ExecutiveBrief topSignal={qualified[0]} topIdea={ideas[0]} productItems={topSignalsFor(qualified, "product-hunt")} />

        <div className="grid gap-5 xl:grid-cols-2">
          <ChartCard title="Thesis score comparison" description="Only the three strategic ideas, scored on rubric plus qualified evidence.">
            <OpportunityScoreBars data={buildOpportunityScoreChart(thesisScores, ideas)} />
          </ChartCard>
          <ChartCard title="Evidence coverage" description="Where each thesis has qualified evidence by source.">
            <EvidenceCoverageBars data={buildThesisEvidenceCoverageChart(thesisScores)} />
          </ChartCard>
          <ChartCard title="Demand vs supply fit" description="Demand evidence from YouTube/HN compared with supply evidence from GitHub/Product Hunt/YC.">
            <DemandSupplyBars data={buildThesisDemandSupplyChart(thesisScores)} />
          </ChartCard>
          <ChartCard title="Validation timeline" description="Recent qualified evidence only, excluding broad entertainment trends.">
            <EvidenceTrendChart data={buildEvidenceTrendChart(qualified)} />
          </ChartCard>
        </div>

        <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
          <SignalList title="Relevant product launches" source="product-hunt" items={topSignalsFor(qualified, "product-hunt")} />
          <SignalList title="Relevant HN demand signals" source="hacker-news" items={topSignalsFor(qualified, "hacker-news", "hn-algolia")} />
          <SignalList title="Relevant open-source repos" source="github" items={topSignalsFor(qualified, "github")} />
          <SignalList title="Targeted YouTube demand evidence" source="youtube" items={topSignalsFor(qualified, "youtube")} />
        </div>

        <IdeaPreviewList ideas={ideas} />
      </div>
    </>
  );
}
