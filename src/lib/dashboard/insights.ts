import type { IdeaCluster, ScoredSignal, SourceCache, SourceId } from "@/lib/types";
import { formatDate, getMetricValue, slugify, sourceLabel } from "@/lib/utils";

export type SourceHealth = {
  source: SourceId;
  label: string;
  itemCount: number;
  lastRunLabel: string;
  lastRunStatus: "success" | "error" | "idle";
  error?: string;
};

export type TopicMatrixRow = {
  topic: string;
  score: number;
  totalEvidence: number;
  demandScore: number;
  supplyScore: number;
  sources: SourceId[];
  bySource: Partial<Record<SourceId, number>>;
  topEvidence: ScoredSignal[];
};

export type DemandSupplyRow = {
  topic: string;
  demandScore: number;
  supplyScore: number;
  gapScore: number;
  demandEvidence: ScoredSignal[];
  supplyEvidence: ScoredSignal[];
};

export type DashboardInsight = {
  title: string;
  body: string;
  score: number;
  sources: SourceId[];
};

const demandSources = new Set<SourceId>(["youtube", "hacker-news", "hn-algolia"]);
const supplySources = new Set<SourceId>(["github", "product-hunt", "yc"]);

const ignoredTopics = new Set([
  "api",
  "app",
  "best",
  "business",
  "category",
  "company",
  "data",
  "github",
  "google",
  "latest",
  "product",
  "startup",
  "video",
  "youtube",
]);

export function getSourceHealth(caches: SourceCache[]): SourceHealth[] {
  return caches.map((cache) => {
    const lastRun = cache.runs[0];

    return {
      source: cache.source,
      label: sourceLabel(cache.source),
      itemCount: cache.items.length,
      lastRunLabel: lastRun ? formatDate(lastRun.finishedAt) : "Never",
      lastRunStatus: lastRun?.status ?? "idle",
      error: lastRun?.error,
    };
  });
}

export function buildTopicMatrix(items: ScoredSignal[], limit = 12): TopicMatrixRow[] {
  const buckets = new Map<string, ScoredSignal[]>();

  for (const item of items) {
    for (const topic of item.topics.map(normalizeTopic).filter(Boolean).slice(0, 8)) {
      buckets.set(topic, [...(buckets.get(topic) ?? []), item]);
    }
  }

  return [...buckets.entries()]
    .map(([topic, evidence]) => {
      const bySource: Partial<Record<SourceId, number>> = {};
      const sources = [...new Set(evidence.map((item) => item.source))];
      const demandScore = sumScores(evidence.filter((item) => demandSources.has(item.source)));
      const supplyScore = sumScores(evidence.filter((item) => supplySources.has(item.source)));
      const crossSourceBoost = Math.max(0, sources.length - 1) * 12;

      for (const source of sources) {
        bySource[source] = evidence.filter((item) => item.source === source).length;
      }

      return {
        topic: titleCase(topic),
        score: Math.round((sumScores(evidence) + crossSourceBoost) * 10) / 10,
        totalEvidence: evidence.length,
        demandScore,
        supplyScore,
        sources,
        bySource,
        topEvidence: [...evidence].sort((a, b) => b.score - a.score).slice(0, 5),
      };
    })
    .filter((row) => row.totalEvidence >= 2 || row.sources.length >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function buildDemandSupplyMap(items: ScoredSignal[], limit = 10): DemandSupplyRow[] {
  return buildTopicMatrix(items, 40)
    .map((row) => {
      const demandEvidence = row.topEvidence.filter((item) => demandSources.has(item.source));
      const supplyEvidence = row.topEvidence.filter((item) => supplySources.has(item.source));
      const gapScore = Math.round((row.demandScore * 1.15 - row.supplyScore * 0.72 + row.sources.length * 4) * 10) / 10;

      return {
        topic: row.topic,
        demandScore: row.demandScore,
        supplyScore: row.supplyScore,
        gapScore,
        demandEvidence,
        supplyEvidence,
      };
    })
    .sort((a, b) => b.gapScore - a.gapScore)
    .slice(0, limit);
}

export function buildDashboardInsights(items: ScoredSignal[], ideas: IdeaCluster[]): DashboardInsight[] {
  const matrix = buildTopicMatrix(items, 6);
  const demandSupply = buildDemandSupplyMap(items, 6);
  const topIdea = ideas[0];
  const topTopic = matrix[0];
  const topGap = demandSupply[0];
  const githubMomentum = items.filter((item) => item.source === "github").slice(0, 5);
  const youtubeMomentum = items.filter((item) => item.source === "youtube").slice(0, 5);

  return [
    topIdea
      ? {
          title: topIdea.title,
          body: `${topIdea.evidence.length} linked evidence items support this cluster. MVP angle: ${topIdea.mvpFeatureSet[0]}.`,
          score: topIdea.score,
          sources: topIdea.sources,
        }
      : undefined,
    topTopic
      ? {
          title: `${topTopic.topic} is repeating across channels`,
          body: `${topTopic.totalEvidence} signals across ${topTopic.sources.map(sourceLabel).join(", ")} point to a reusable market theme.`,
          score: topTopic.score,
          sources: topTopic.sources,
        }
      : undefined,
    topGap
      ? {
          title: `${topGap.topic} demand gap`,
          body: `Demand score ${Math.round(topGap.demandScore)} vs supply score ${Math.round(topGap.supplyScore)}. Good candidate for validation interviews.`,
          score: topGap.gapScore,
          sources: [...new Set([...topGap.demandEvidence, ...topGap.supplyEvidence].map((item) => item.source))],
        }
      : undefined,
    githubMomentum.length
      ? {
          title: "Open-source implementation momentum",
          body: `${githubMomentum.length} high-scoring GitHub repos indicate active builders and possible integration surfaces.`,
          score: Math.round(sumScores(githubMomentum) * 10) / 10,
          sources: ["github"],
        }
      : undefined,
    youtubeMomentum.length
      ? {
          title: "YouTube demand pulse",
          body: `${youtubeMomentum.length} videos with views and comments give a market-interest read on what people are learning now.`,
          score: Math.round(sumScores(youtubeMomentum) * 10) / 10,
          sources: ["youtube"],
        }
      : undefined,
  ].filter((insight): insight is DashboardInsight => Boolean(insight));
}

export function getVideoThumbnail(item: ScoredSignal) {
  const metricThumbnail = item.metrics.thumbnail;
  if (typeof metricThumbnail === "string") return metricThumbnail;

  if (typeof item.raw === "object" && item.raw && "snippet" in item.raw) {
    const raw = item.raw as { snippet?: { thumbnails?: Record<string, { url?: string }> } };
    return raw.snippet?.thumbnails?.maxres?.url ?? raw.snippet?.thumbnails?.high?.url ?? raw.snippet?.thumbnails?.medium?.url;
  }

  return undefined;
}

export function sourceRole(source: SourceId) {
  if (demandSources.has(source)) return "Demand";
  if (supplySources.has(source)) return "Supply";
  return "Signal";
}

function normalizeTopic(topic: string) {
  const slug = slugify(topic);
  if (slug.length < 3 || ignoredTopics.has(slug) || slug.startsWith("youtube-category")) return "";
  return slug;
}

function sumScores(items: ScoredSignal[]) {
  return items.reduce((sum, item) => sum + item.score + logMetricBonus(item), 0);
}

function logMetricBonus(item: ScoredSignal) {
  const views = getMetricValue(item, "views");
  const stars = getMetricValue(item, "stars");
  const votes = getMetricValue(item, "votes");

  return Math.log(views + 1) * 0.35 + Math.log(stars + 1) * 0.8 + Math.log(votes + 1) * 0.8;
}

function titleCase(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
