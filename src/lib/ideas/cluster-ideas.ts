import type { IdeaCluster, ScoredSignal, SourceId } from "@/lib/types";
import { isImplementationCluster, isUsefulClusterTopic } from "@/lib/ideas/relevance";
import { crossSourceScore, scoreSignals } from "@/lib/scoring/score-items";
import { slugify } from "@/lib/utils";

const weakTopics = new Set([
  "2026",
  "2025",
  "com",
  "github",
  "https",
  "launch",
  "latest",
  "official",
  "reaction",
  "resident",
  "news",
  "shorts",
  "story",
  "teaser",
  "trailer",
  "video",
]);

export function buildIdeaClusters(items: ScoredSignal[] | Parameters<typeof scoreSignals>[0], limit = 10): IdeaCluster[] {
  const scoredItems = "score" in (items[0] ?? {}) ? (items as ScoredSignal[]) : scoreSignals(items);
  const buckets = new Map<string, ScoredSignal[]>();

  for (const item of scoredItems) {
    for (const topic of item.topics.filter(isUsefulTopic).slice(0, 5)) {
      const key = slugify(topic);
      buckets.set(key, [...(buckets.get(key) ?? []), item]);
    }
  }

  return [...buckets.entries()]
    .map(([key, evidence]) => buildCluster(key, evidence))
    .filter((cluster) => isImplementationCluster(cluster.topics[0], cluster.evidence))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function buildCluster(key: string, evidence: ScoredSignal[]): IdeaCluster {
  const sortedEvidence = [...evidence].sort((a, b) => b.score - a.score).slice(0, 8);
  const sources = [...new Set(sortedEvidence.map((item) => item.source))] as SourceId[];
  const topic = titleFromKey(key);
  const sourceScore = sortedEvidence.reduce((sum, item) => sum + item.score, 0) / Math.max(sortedEvidence.length, 1);
  const score = Math.round((sourceScore + crossSourceScore(sources.length) + sortedEvidence.length * 2) * 10) / 10;

  return {
    id: key,
    title: `${topic} opportunity radar`,
    targetCustomer: customerForTopic(topic, sortedEvidence),
    problem: `Teams are repeatedly encountering ${topic.toLowerCase()} needs across ${sources.length} source${sources.length === 1 ? "" : "s"}.`,
    proposedSolution: `A focused MVP that packages the strongest ${topic.toLowerCase()} workflow into a repeatable product with evidence-backed positioning.`,
    whyNow: `The cache contains ${sortedEvidence.length} recent signal${sortedEvidence.length === 1 ? "" : "s"} spanning ${sources.join(", ")}.`,
    mvpFeatureSet: featureSetForTopic(topic),
    monetization: monetizationForTopic(topic),
    risks: [
      "Evidence is directional until daily snapshots create velocity history.",
      "Topic clusters can merge adjacent markets, so validate with customer interviews.",
      "API coverage favors developer and startup channels over mainstream demand.",
    ],
    score,
    topics: [topic],
    sources,
    evidence: sortedEvidence,
  };
}

function isUsefulTopic(topic: string) {
  const normalized = slugify(topic);
  return normalized.length >= 3 && !weakTopics.has(normalized) && isUsefulClusterTopic(topic);
}

function titleFromKey(key: string) {
  return key
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function customerForTopic(topic: string, evidence: ScoredSignal[]) {
  const sources = new Set(evidence.map((item) => item.source));

  if (sources.has("github") || sources.has("hacker-news") || sources.has("hn-algolia")) {
    return `${topic} builders, developers, and technical founders`;
  }

  if (sources.has("yc") || sources.has("product-hunt")) {
    return `Startup teams evaluating ${topic.toLowerCase()} workflows`;
  }

  return `Operators searching for practical ${topic.toLowerCase()} tools`;
}

function featureSetForTopic(topic: string) {
  return [
    `${topic} signal inbox`,
    "Evidence-linked opportunity brief",
    "Weekly trend delta snapshot",
    "Manual validation notes",
    "Exportable MVP checklist",
  ];
}

function monetizationForTopic(topic: string) {
  if (/developer|github|api|code|open source/i.test(topic)) {
    return "$19-$99/month for indie builders and small engineering teams.";
  }

  if (/sales|support|customer|automation/i.test(topic)) {
    return "$49-$299/month per team, with usage-based automation tiers.";
  }

  return "$29-$199/month depending on workflow depth and team size.";
}
