import { ChartCard, EvidenceBySourceBars, OpportunityScoreBars } from "@/components/dashboard/Charts";
import { StrategicRecommendation, RankedOpportunityList, ThesisScoreboard } from "@/components/dashboard/IdeaRanking";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { buildEvidenceBySourceChart, buildOpportunityScoreChart } from "@/lib/dashboard/charts";
import { getRadarData, thesisEvidenceSignals } from "@/lib/dashboard/radar-data";
import { buildRankedOpportunities } from "@/lib/ideas/rubric";

export default async function IdeaRankingPage() {
  const { thesisScores } = await getRadarData();
  const opportunities = buildRankedOpportunities(thesisScores);
  const evidence = thesisEvidenceSignals(thesisScores);

  return (
    <>
      <PageHeader
        title="Idea Ranking"
        description="A thesis-first ranking of the best business ideas to implement, scored with the rubric and supported by cached API evidence."
      />

      <div className="space-y-5">
        <StrategicRecommendation />

        <div className="grid gap-5 xl:grid-cols-2">
          <ChartCard title="Opportunity scores" description="Base score plus qualified evidence adjustment for the three seeded theses.">
            <OpportunityScoreBars data={buildOpportunityScoreChart(thesisScores, [])} />
          </ChartCard>
          <ChartCard title="Thesis evidence by source" description="Where the current cache supports the three strategic directions.">
            <EvidenceBySourceBars data={buildEvidenceBySourceChart(evidence)} />
          </ChartCard>
        </div>

        <ThesisScoreboard scores={thesisScores} />
        <RankedOpportunityList opportunities={opportunities} />
      </div>
    </>
  );
}
