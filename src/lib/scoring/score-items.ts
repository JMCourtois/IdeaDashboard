import type { NormalizedSignal, ScoredSignal } from "@/lib/types";
import { getMetricValue } from "@/lib/utils";

export function scoreSignal(item: NormalizedSignal) {
  const freshness = freshnessScore(item.publishedAt ?? item.capturedAt);

  switch (item.source) {
    case "product-hunt":
      return freshness + logScore(getMetricValue(item, "votes"), 4) + logScore(getMetricValue(item, "comments"), 3);
    case "yc":
      return freshness / 2 + getMetricValue(item, "hiring") * 12 + Math.log(getMetricValue(item, "teamSize") + 1) * 2;
    case "hacker-news":
    case "hn-algolia":
      return freshness + logScore(getMetricValue(item, "points"), 5) + logScore(getMetricValue(item, "comments"), 4);
    case "github":
      return (
        freshness +
        logScore(getMetricValue(item, "stars"), 5) +
        logScore(getMetricValue(item, "forks"), 3) +
        pushedRecentlyBonus(item.metrics.pushedAt)
      );
    case "youtube":
      return freshness + logScore(getMetricValue(item, "views"), 3) + logScore(getMetricValue(item, "comments"), 3);
  }
}

export function scoreSignals(items: NormalizedSignal[]): ScoredSignal[] {
  return items
    .map((item) => ({ ...item, score: Math.round(scoreSignal(item) * 10) / 10 }))
    .sort((a, b) => b.score - a.score);
}

export function crossSourceScore(sourceCount: number) {
  if (sourceCount >= 5) return 50;
  if (sourceCount === 4) return 35;
  if (sourceCount === 3) return 25;
  if (sourceCount === 2) return 12;
  return 0;
}

export function freshnessScore(value: string | undefined) {
  if (!value) return 0;

  const ageDays = (Date.now() - new Date(value).getTime()) / 86_400_000;
  if (!Number.isFinite(ageDays)) return 0;

  return Math.max(0, 20 - ageDays);
}

function logScore(value: number, multiplier: number) {
  return Math.log(value + 1) * multiplier;
}

function pushedRecentlyBonus(value: unknown) {
  if (typeof value !== "string") return 0;

  const daysSincePush = (Date.now() - new Date(value).getTime()) / 86_400_000;
  return Number.isFinite(daysSincePush) && daysSincePush < 7 ? 10 : 0;
}

