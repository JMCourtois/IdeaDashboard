import type { IdeaCluster, ScoredSignal, SourceId, ThesisScore } from "@/lib/types";
import { buildDemandSupplyMap, buildTopicMatrix } from "@/lib/dashboard/insights";
import { sourceLabel } from "@/lib/utils";

export type ChartDatum = Record<string, string | number>;

export function compactChartLabel(value: string | number, maxLength = 18) {
  const label = String(value);
  if (label.length <= maxLength) return label;
  const clipped = label.slice(0, Math.max(1, maxLength - 1)).trim();
  const lastSpace = clipped.lastIndexOf(" ");
  const wordSafe = lastSpace > maxLength / 2 ? clipped.slice(0, lastSpace) : clipped;
  return `${wordSafe}…`;
}

export function buildEvidenceTrendChart(items: ScoredSignal[], days = 14): ChartDatum[] {
  const today = startOfUtcDay(new Date());
  const buckets = new Map<string, number>();

  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - index);
    buckets.set(date.toISOString().slice(0, 10), 0);
  }

  for (const item of items) {
    const date = new Date(item.publishedAt ?? item.capturedAt);
    if (Number.isNaN(date.getTime())) continue;

    const key = startOfUtcDay(date).toISOString().slice(0, 10);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
  }

  return [...buckets.entries()].map(([date, signals]) => ({
    name: date.slice(5),
    signals,
  }));
}

export function buildOpportunityScoreChart(theses: ThesisScore[], clusters: IdeaCluster[]): ChartDatum[] {
  const thesisRows = theses.map((score) => ({
    name: score.thesis.shortName,
    score: score.adjustedScore,
    base: score.baseScore,
    evidence: score.evidenceScore,
  }));

  void clusters;

  return thesisRows;
}

export function buildThesisEvidenceCoverageChart(theses: ThesisScore[]): ChartDatum[] {
  return theses.map((score) => {
    const evidence = score.evidence.map((match) => match.signal);

    return {
      name: score.thesis.shortName,
      youtube: evidence.filter((item) => item.source === "youtube").length,
      hackerNews: evidence.filter((item) => item.source === "hacker-news" || item.source === "hn-algolia").length,
      github: evidence.filter((item) => item.source === "github").length,
      productHunt: evidence.filter((item) => item.source === "product-hunt").length,
      yc: evidence.filter((item) => item.source === "yc").length,
    };
  });
}

export function buildThesisDemandSupplyChart(theses: ThesisScore[]): ChartDatum[] {
  return theses.map((score) => {
    const demand = score.evidence
      .filter((match) => ["youtube", "hacker-news", "hn-algolia"].includes(match.signal.source))
      .reduce((sum, match) => sum + match.strength, 0);
    const supply = score.evidence
      .filter((match) => ["github", "product-hunt", "yc"].includes(match.signal.source))
      .reduce((sum, match) => sum + match.strength, 0);

    return {
      name: score.thesis.shortName,
      demand: Math.round(demand),
      supply: Math.round(supply),
      gap: Math.round(demand - supply),
    };
  });
}

export function buildDemandSupplyChart(items: ScoredSignal[], limit = 8): ChartDatum[] {
  return buildDemandSupplyMap(items, limit).map((row) => ({
    name: row.topic,
    demand: Math.round(row.demandScore),
    supply: Math.round(row.supplyScore),
    gap: Math.round(row.gapScore),
  }));
}

export function buildTopicScoreChart(items: ScoredSignal[], limit = 10): ChartDatum[] {
  return buildTopicMatrix(items, limit).map((row) => ({
    name: row.topic,
    score: Math.round(row.score),
    evidence: row.totalEvidence,
  }));
}

export function buildEvidenceBySourceChart(items: ScoredSignal[]): ChartDatum[] {
  const bySource = new Map<SourceId, { count: number; score: number }>();

  for (const item of items) {
    const current = bySource.get(item.source) ?? { count: 0, score: 0 };
    bySource.set(item.source, {
      count: current.count + 1,
      score: current.score + item.score,
    });
  }

  return [...bySource.entries()].map(([source, value]) => ({
    name: sourceLabel(source),
    evidence: value.count,
    avgScore: Math.round((value.score / Math.max(value.count, 1)) * 10) / 10,
  }));
}

export function buildFreshnessChart(items: ScoredSignal[]): ChartDatum[] {
  const buckets = [
    { name: "0-3 days", min: 0, max: 3, value: 0 },
    { name: "4-7 days", min: 4, max: 7, value: 0 },
    { name: "8-14 days", min: 8, max: 14, value: 0 },
    { name: "15-30 days", min: 15, max: 30, value: 0 },
    { name: "30+ days", min: 31, max: Number.POSITIVE_INFINITY, value: 0 },
  ];

  for (const item of items) {
    const date = new Date(item.publishedAt ?? item.capturedAt);
    if (Number.isNaN(date.getTime())) continue;
    const ageDays = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000));
    const bucket = buckets.find((candidate) => ageDays >= candidate.min && ageDays <= candidate.max);
    if (bucket) bucket.value += 1;
  }

  return buckets.map(({ name, value }) => ({ name, value }));
}

export function buildRubricBreakdownChart(thesis: ThesisScore): ChartDatum[] {
  return Object.entries(thesis.thesis.scores).map(([key, value]) => ({
    name: key,
    score: value,
  }));
}

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}
