import { readAllCaches } from "@/lib/cache/json-cache";
import { buildDashboardInsights, buildDemandSupplyMap, buildTopicMatrix, getSourceHealth } from "@/lib/dashboard/insights";
import { buildIdeaClusters } from "@/lib/ideas/cluster-ideas";
import { filterQualifiedSignals } from "@/lib/ideas/relevance";
import { buildRankedOpportunities, scoreTheses } from "@/lib/ideas/rubric";
import { scoreSignals } from "@/lib/scoring/score-items";
import { sourceIds } from "@/lib/sources/registry";
import type {
  IdeaCluster,
  NormalizedSignal,
  QualifiedSignal,
  RankedOpportunity,
  ScoredSignal,
  SourceCache,
  SourceId,
  SourceRun,
  ThesisScore,
} from "@/lib/types";

export type RadarDataOptions = {
  ideaLimit?: number;
  topicLimit?: number;
  demandSupplyLimit?: number;
};

export type ImplementationIdea = {
  id: string;
  title: string;
  type: string;
  customer: string;
  mvp: string;
  score: number;
  evidence: ScoredSignal[];
  sources: SourceId[];
};

export function deriveRadarData(caches: SourceCache[], options: RadarDataOptions = {}) {
  const ideaLimit = options.ideaLimit ?? 10;
  const topicLimit = options.topicLimit ?? 12;
  const demandSupplyLimit = options.demandSupplyLimit ?? 8;
  const signals = caches.flatMap((cache) => cache.items);
  const scored = scoreSignals(signals);
  const qualified = filterQualifiedSignals(scored);
  const ideas = buildIdeaClusters(qualified, ideaLimit);
  const thesisScores = scoreTheses(qualified);
  const health = getSourceHealth(caches);
  const insights = buildDashboardInsights(qualified, ideas);

  return {
    caches,
    signals,
    scored,
    qualified,
    ideas,
    thesisScores,
    health,
    insights,
    lastRun: latestRun(caches),
    activeSources: caches.filter((cache) => cache.items.length > 0).length,
    topicMatrix: buildTopicMatrix(qualified, topicLimit),
    demandSupply: buildDemandSupplyMap(qualified, demandSupplyLimit),
  };
}

export async function getRadarData(options: RadarDataOptions = {}) {
  const caches = await readAllCaches(sourceIds);
  return deriveRadarData(caches, options);
}

export function topSignalsFor(items: ScoredSignal[], ...sources: SourceId[]) {
  return items.filter((item) => sources.includes(item.source)).slice(0, 8);
}

export function thesisEvidenceSignals(thesisScores: ThesisScore[]) {
  return thesisScores.flatMap((score) => score.evidence.map((match) => match.signal));
}

export function buildImplementationIdeas(thesisScores: ThesisScore[], clusters: IdeaCluster[], clusterLimit = 5): ImplementationIdea[] {
  const thesisIdeas = buildRankedOpportunities(thesisScores).map(fromRankedOpportunity);
  const clusterIdeas = clusters
    .slice(0, clusterLimit)
    .map((cluster) => ({
      id: `cluster-${cluster.id}`,
      title: cluster.title.replace(" opportunity radar", ""),
      type: "Discovered cluster",
      customer: cluster.targetCustomer,
      mvp: cluster.mvpFeatureSet[0],
      score: Math.round(Math.min(10, cluster.score / 12) * 10) / 10,
      evidence: cluster.evidence,
      sources: cluster.sources,
    }))
    .sort((a, b) => b.score - a.score);

  return [...thesisIdeas, ...clusterIdeas];
}

function fromRankedOpportunity(opportunity: RankedOpportunity): ImplementationIdea {
  return {
    id: opportunity.id,
    title: opportunity.thesis?.shortName ?? opportunity.title,
    type: "Strategic thesis",
    customer: opportunity.bestUse,
    mvp: opportunity.mvpAngle,
    score: opportunity.score,
    evidence: opportunity.evidence,
    sources: opportunity.sources,
  };
}

function latestRun(caches: SourceCache[]): SourceRun | undefined {
  return caches
    .flatMap((cache) => cache.runs)
    .sort((a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime())[0];
}

export type RadarData = ReturnType<typeof deriveRadarData>;
export type RadarSignalInput = NormalizedSignal | ScoredSignal | QualifiedSignal;
