import {
  ChartCard,
  DemandSupplyBars,
  EvidenceCoverageBars,
  EvidenceBySourceBars,
  FreshnessBars,
  TopicScoreBars,
} from "@/components/dashboard/Charts";
import { PageHeader } from "@/components/dashboard/PageHeader";
import {
  DecisionGuide,
  DemandSupplyMap,
  EvidenceTimeline,
  InsightCommandCenter,
  RankedIdeaBoard,
  SourceHealthGrid,
  SourceRoleLegend,
  TopicMatrix,
} from "@/components/dashboard/OpportunityPanels";
import {
  buildEvidenceBySourceChart,
  buildFreshnessChart,
  buildThesisDemandSupplyChart,
  buildThesisEvidenceCoverageChart,
  buildTopicScoreChart,
} from "@/lib/dashboard/charts";
import { buildOpportunityDetails, chartDetailKeys } from "@/lib/dashboard/details";
import { getRadarData } from "@/lib/dashboard/radar-data";

export default async function OpportunityDashboardPage() {
  const radarData = await getRadarData({ ideaLimit: 12 });
  const { demandSupply, health, ideas, insights, qualified, thesisScores, topicMatrix } = radarData;
  const details = buildOpportunityDetails(radarData);

  return (
    <>
      <PageHeader
        title="Opportunity Dashboard"
        description="A deeper synthesis surface for comparing demand, supply, evidence, and startup ideas across the cached Product Hunt, YC, HN, GitHub, and YouTube signals."
      />

      <div className="space-y-5">
        <DecisionGuide detail={details.overview} />
        <SourceHealthGrid health={health} />
        <InsightCommandCenter insights={insights} details={details.insights} />
        <SourceRoleLegend />
        <div className="grid gap-5 xl:grid-cols-2">
          <ChartCard
            title="Do the strategic theses have demand and supply evidence?"
            description="Compares market pull against visible builder/startup activity."
            detail={details.charts[chartDetailKeys.thesisDemandSupply]}
          >
            <DemandSupplyBars data={buildThesisDemandSupplyChart(thesisScores)} />
          </ChartCard>
          <ChartCard
            title="Which sources support each thesis?"
            description="Shows whether support is broad or concentrated in one channel."
            detail={details.charts[chartDetailKeys.evidenceCoverage]}
          >
            <EvidenceCoverageBars data={buildThesisEvidenceCoverageChart(thesisScores)} />
          </ChartCard>
          <ChartCard
            title="Which repeated topics are worth turning into queries?"
            description="Ranks recurring business-relevant language across qualified evidence."
            detail={details.charts[chartDetailKeys.topicScores]}
          >
            <TopicScoreBars data={buildTopicScoreChart(qualified)} />
          </ChartCard>
          <ChartCard
            title="Which feeds are driving the map?"
            description="Checks whether the current view is balanced or source-heavy."
            detail={details.charts[chartDetailKeys.evidenceBySource]}
          >
            <EvidenceBySourceBars data={buildEvidenceBySourceChart(qualified)} />
          </ChartCard>
          <ChartCard
            title="Is the evidence fresh enough for this week's decision?"
            description="Buckets qualified evidence by publish or capture date."
            detail={details.charts[chartDetailKeys.freshness]}
          >
            <FreshnessBars data={buildFreshnessChart(qualified)} />
          </ChartCard>
        </div>
        <DemandSupplyMap rows={demandSupply} details={details.demandSupply} />
        <TopicMatrix rows={topicMatrix} details={details.topics} />
        <RankedIdeaBoard ideas={ideas} details={details.ideas} />
        <EvidenceTimeline items={qualified} details={details.evidence} />
      </div>
    </>
  );
}
