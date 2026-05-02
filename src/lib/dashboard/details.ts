import type { DashboardInsight, DemandSupplyRow, TopicMatrixRow } from "@/lib/dashboard/insights";
import { sourceRole } from "@/lib/dashboard/insights";
import type { RadarData } from "@/lib/dashboard/radar-data";
import type {
  IdeaCluster,
  MarketResearchLens,
  OpportunityDetail,
  ScoredSignal,
  SourceId,
} from "@/lib/types";
import { formatDate, formatNumber, slugify, sourceLabel } from "@/lib/utils";

export type OpportunityDetails = {
  overview: OpportunityDetail;
  charts: Record<string, OpportunityDetail>;
  insights: Record<string, OpportunityDetail>;
  demandSupply: Record<string, OpportunityDetail>;
  topics: Record<string, OpportunityDetail>;
  ideas: Record<string, OpportunityDetail>;
  evidence: Record<string, OpportunityDetail>;
};

export const chartDetailKeys = {
  thesisDemandSupply: "thesis-demand-supply",
  evidenceCoverage: "evidence-coverage",
  topicScores: "topic-scores",
  evidenceBySource: "evidence-by-source",
  freshness: "freshness",
} as const;

type DetailInput = Omit<OpportunityDetail, "evidence"> & {
  evidence: ScoredSignal[];
};

export function buildOpportunityDetails(data: RadarData): OpportunityDetails {
  return {
    overview: detailForDashboardOverview(data),
    charts: buildChartDetails(data),
    insights: Object.fromEntries(data.insights.map((insight) => [insight.title, detailForInsight(insight, data.qualified)])),
    demandSupply: Object.fromEntries(data.demandSupply.map((row) => [row.topic, detailForDemandSupplyRow(row)])),
    topics: Object.fromEntries(data.topicMatrix.map((row) => [row.topic, detailForTopicRow(row)])),
    ideas: Object.fromEntries(data.ideas.map((idea) => [idea.id, detailForIdea(idea)])),
    evidence: Object.fromEntries(data.qualified.slice(0, 40).map((item) => [item.id, detailForEvidence(item)])),
  };
}

export function detailForInsight(insight: DashboardInsight, items: ScoredSignal[]): OpportunityDetail {
  const evidence = items
    .filter((item) => insight.sources.includes(item.source))
    .slice(0, 6);
  const sourceNames = insight.sources.map(sourceLabel).join(", ") || "the cached sources";

  return makeDetail({
    id: `insight-${slugify(insight.title)}`,
    kind: "insight",
    title: insight.title,
    subtitle: "Deterministic insight from qualified cached evidence",
    meaning: insight.body,
    whyItMatters: `This packages a repeated signal from ${sourceNames} into a decision prompt instead of leaving it as raw API data.`,
    scoreExplanation: `The score is inherited from the strongest underlying cluster, topic, gap, or source momentum that produced this insight. Current score: ${Math.round(insight.score)}.`,
    nextAction: insight.score >= 60 ? "Pick one customer segment and validate this with five short customer conversations." : "Run one more targeted query for this theme before treating it as a build candidate.",
    caveats: ["This is deterministic scoring, not market proof.", "It favors channels that have recently been queried and cached."],
    lenses: [
      lens("Evidence coverage", `${evidence.length} links`, "How much supporting material is available for inspection."),
      lens("Source confidence", sourceNames || "Not enough source diversity", "Independent sources reduce the chance of a one-channel anomaly."),
      lens("Validation next step", insight.score >= 60 ? "Interview" : "More queries", "The immediate research action before building."),
    ],
    sources: insight.sources,
    evidence,
  });
}

export function detailForDemandSupplyRow(row: DemandSupplyRow): OpportunityDetail {
  const evidence = [...row.demandEvidence, ...row.supplyEvidence];
  const demand = Math.round(row.demandScore);
  const supply = Math.round(row.supplyScore);
  const gap = Math.round(row.gapScore);

  return makeDetail({
    id: `demand-supply-${slugify(row.topic)}`,
    kind: "demand-supply",
    title: row.topic,
    subtitle: "Where demand appears stronger or weaker than supply",
    meaning: `Demand evidence scores ${demand}; supply evidence scores ${supply}. The computed gap is ${gap}.`,
    whyItMatters: "A positive gap can point to a market where people are asking, learning, or complaining more than builders are shipping visible solutions.",
    scoreExplanation: "Demand uses YouTube and Hacker News-style signals. Supply uses GitHub, Product Hunt, and YC-style signals. The gap weights demand higher and discounts visible supply.",
    nextAction: gap > 20 ? "Write a one-page offer and look for buyers who already feel this pain." : "Look for sharper niche wording before treating this as a priority opportunity.",
    caveats: ["Demand/supply is a proxy, not a complete market map.", "A low supply score can mean missing data, not a true lack of competitors."],
    lenses: [
      lens("Problem urgency", demand > 50 ? "Promising" : "Unproven", "High demand suggests people are actively searching, discussing, or learning."),
      lens("Competition pressure", supply > 50 ? "Visible" : "Still unclear", "Supply estimates whether builders and startups are already present."),
      lens("Validation move", gap > 20 ? "Interview buyers" : "Run targeted search", "The next best action from this gap."),
    ],
    sources: uniqueSources(evidence),
    evidence,
  });
}

export function detailForTopicRow(row: TopicMatrixRow): OpportunityDetail {
  const sourceNames = row.sources.map(sourceLabel).join(", ");

  return makeDetail({
    id: `topic-${slugify(row.topic)}`,
    kind: "topic",
    title: row.topic,
    subtitle: "Repeated topic across qualified evidence",
    meaning: `${row.totalEvidence} evidence items mention this topic across ${sourceNames}.`,
    whyItMatters: "Repeated topics are useful because they reveal language you can reuse in queries, landing pages, outreach, and customer interviews.",
    scoreExplanation: `Score combines evidence strength, source engagement, and a cross-source boost. Current score: ${Math.round(row.score)}.`,
    nextAction: row.sources.length >= 2 ? "Turn this topic into a narrow customer problem statement and test it against evidence links." : "Run the same theme through another source before ranking it highly.",
    caveats: ["Topic extraction can merge nearby ideas.", "A common word is not automatically a business opportunity."],
    lenses: [
      lens("Evidence coverage", `${row.totalEvidence} items`, "The amount of supporting material behind this topic."),
      lens("Source confidence", `${row.sources.length} sources`, "More source types usually means the signal is less channel-specific."),
      lens("Buyer budget clue", buyerBudgetHint(row.topic), "A rough read based on whether the topic sounds tied to revenue, compliance, or operations."),
    ],
    sources: row.sources,
    evidence: row.topEvidence,
  });
}

export function detailForIdea(idea: IdeaCluster): OpportunityDetail {
  return makeDetail({
    id: `idea-${idea.id}`,
    kind: "idea",
    title: idea.title,
    subtitle: idea.targetCustomer,
    meaning: idea.problem,
    whyItMatters: idea.whyNow,
    scoreExplanation: `Idea score combines source-specific scores, evidence count, and cross-source overlap. Current score: ${Math.round(idea.score)}.`,
    nextAction: `Validate this MVP angle: ${idea.mvpFeatureSet[0]}.`,
    caveats: idea.risks,
    lenses: [
      lens("2-month MVP", idea.mvpFeatureSet[0], "The smallest implementation angle suggested by the evidence."),
      lens("Pricing clue", idea.monetization, "A first monetization hypothesis, not proven willingness to pay."),
      lens("Evidence count", `${idea.evidence.length} links`, "How much direct material supports the cluster."),
    ],
    sources: idea.sources,
    evidence: idea.evidence,
  });
}

export function detailForEvidence(item: ScoredSignal): OpportunityDetail {
  const role = sourceRole(item.source);

  return makeDetail({
    id: `evidence-${item.id}`,
    kind: "evidence",
    title: item.title,
    subtitle: `${sourceLabel(item.source)} ${role.toLowerCase()} evidence`,
    meaning: item.description ?? "This cached item is one piece of qualified evidence used by the dashboard.",
    whyItMatters: `${sourceLabel(item.source)} is treated as ${role.toLowerCase()} evidence in the opportunity model.`,
    scoreExplanation: `The signal score comes from source-specific engagement and freshness. Current score: ${Math.round(item.score)}.`,
    nextAction: item.url ? "Open the evidence link and capture the exact customer problem, buyer language, or competing product angle." : "Use this as supporting context, but prefer evidence with a link for validation.",
    caveats: ["One signal is directional only.", "Check the source directly before making a product decision."],
    lenses: [
      lens("Published", formatDate(item.publishedAt), "Fresh evidence is more useful for current trend validation."),
      lens("Source role", role, "How this source contributes to the demand/supply model."),
      lens("Topics", item.topics.slice(0, 3).join(", ") || "No topics", "Keywords used to connect evidence to ideas."),
    ],
    sources: [item.source],
    evidence: [item],
  });
}

function detailForDashboardOverview(data: RadarData): OpportunityDetail {
  const evidenceCount = data.qualified.length;
  const activeSources = data.health.filter((source) => source.itemCount > 0).length;

  return makeDetail({
    id: "dashboard-overview",
    kind: "overview",
    title: "How to read the Opportunity Dashboard",
    subtitle: "A decision surface for finding implementable business opportunities",
    meaning: "This dashboard turns cached source data into demand, supply, topic, and idea views. It is meant to guide validation choices, not replace customer discovery.",
    whyItMatters: "Good startup ideas usually connect a painful problem, a reachable buyer, visible demand, feasible supply, and a validation path you can run quickly.",
    scoreExplanation: "Scores are deterministic. They combine source engagement, recency, evidence count, and cross-source repetition. They are useful for sorting attention, not final truth.",
    nextAction: "Start with the top thesis, open the demand/supply and evidence details, then choose one validation interview script or targeted query.",
    caveats: ["The dashboard only knows what has been queried and cached.", "API evidence is a research input, not proof of willingness to pay."],
    lenses: [
      lens("Qualified evidence", formatNumber(evidenceCount), "Business-relevant cached signals after relevance filtering."),
      lens("Active sources", `${activeSources}/${data.health.length}`, "How many source caches currently contribute evidence."),
      lens("Best next use", "Choose validation", "Use this page to choose what to test, not what to build blindly."),
    ],
    sources: data.health.map((source) => source.source),
    evidence: data.qualified.slice(0, 8),
  });
}

function buildChartDetails(data: RadarData): Record<string, OpportunityDetail> {
  return {
    "thesis-demand-supply": makeDetail({
      id: "chart-thesis-demand-supply",
      kind: "chart",
      title: "Thesis demand vs supply",
      subtitle: "Compares market pull against visible builder/startup activity",
      meaning: "This chart asks whether the three strategic theses have more demand-side evidence, supply-side evidence, or both.",
      whyItMatters: "A useful opportunity usually has enough demand to matter and enough supply evidence to show feasibility, while still leaving a sharp wedge.",
      scoreExplanation: "Demand comes from YouTube and HN. Supply comes from GitHub, Product Hunt, and YC. Taller bars mean more qualified evidence strength.",
      nextAction: "Open the thesis with the strongest imbalance and inspect the underlying evidence before choosing new queries.",
      caveats: ["Demand and supply are proxies.", "Missing cache data can make a thesis look weaker than it is."],
      lenses: defaultChartLenses(data),
      sources: uniqueSources(data.qualified),
      evidence: data.qualified.slice(0, 8),
    }),
    "evidence-coverage": makeDetail({
      id: "chart-evidence-coverage",
      kind: "chart",
      title: "Evidence coverage",
      subtitle: "Shows which source types support each thesis",
      meaning: "This chart asks whether a thesis is supported by one channel or by several independent source types.",
      whyItMatters: "Cross-source support gives you better confidence that a signal is not just one community's temporary obsession.",
      scoreExplanation: "Each stacked segment is a count of qualified evidence links from that source for a thesis.",
      nextAction: "For a thesis with missing source coverage, run one targeted query in a missing demand or supply source.",
      caveats: ["Equal counts do not mean equal quality.", "Some ideas naturally show up more in one source than another."],
      lenses: defaultChartLenses(data),
      sources: uniqueSources(data.qualified),
      evidence: data.qualified.slice(0, 8),
    }),
    "topic-scores": makeDetail({
      id: "chart-topic-scores",
      kind: "chart",
      title: "Top topic scores",
      subtitle: "Ranks repeated business-relevant language",
      meaning: "This chart surfaces recurring keywords and topics that could become narrower query presets, landing-page copy, or interview prompts.",
      whyItMatters: "Good market research often starts by learning the buyer's language. Repeated topics are a vocabulary map.",
      scoreExplanation: "Topic scores combine evidence strength, engagement, recency, and cross-source repetition.",
      nextAction: "Pick one high-scoring topic and turn it into a very specific customer problem statement.",
      caveats: ["Topics can be broader than real products.", "Treat generic topics as query material, not final idea names."],
      lenses: defaultChartLenses(data),
      sources: uniqueSources(data.qualified),
      evidence: data.topicMatrix.flatMap((row) => row.topEvidence).slice(0, 8),
    }),
    "evidence-by-source": makeDetail({
      id: "chart-evidence-by-source",
      kind: "chart",
      title: "Evidence by source",
      subtitle: "Shows which feeds are driving the current map",
      meaning: "This chart checks whether the dashboard is balanced or overly dependent on one source.",
      whyItMatters: "A source-heavy dashboard can bias decisions. If YouTube dominates, you may be seeing attention; if GitHub dominates, you may be seeing builders.",
      scoreExplanation: "Bars count qualified cached evidence by source.",
      nextAction: "If one source dominates, run targeted queries in another source before making a decision.",
      caveats: ["This is about cache balance, not market size.", "A source can be small but high quality."],
      lenses: defaultChartLenses(data),
      sources: uniqueSources(data.qualified),
      evidence: data.qualified.slice(0, 8),
    }),
    freshness: makeDetail({
      id: "chart-freshness",
      kind: "chart",
      title: "Freshness distribution",
      subtitle: "Shows how current the qualified evidence is",
      meaning: "This chart checks whether the dashboard is reading current signals or old cached material.",
      whyItMatters: "Fresh evidence matters when looking for two-month implementation opportunities and active buyer attention.",
      scoreExplanation: "Items are bucketed by publish or capture date.",
      nextAction: "Refresh stale sources before using the dashboard for this week's decision.",
      caveats: ["Older evidence can still reveal durable pain.", "Freshness does not guarantee buying intent."],
      lenses: defaultChartLenses(data),
      sources: uniqueSources(data.qualified),
      evidence: data.qualified.slice(0, 8),
    }),
  };
}

function makeDetail(input: DetailInput): OpportunityDetail {
  return {
    ...input,
    sources: uniqueSources([...input.sources, ...input.evidence.map((item) => item.source)]),
    evidence: input.evidence.map(toEvidenceLink),
  };
}

function toEvidenceLink(item: ScoredSignal): OpportunityDetail["evidence"][number] {
  return {
    id: item.id,
    title: item.title,
    source: item.source,
    url: item.url,
    score: Math.round(item.score),
    description: item.description,
    publishedAt: item.publishedAt,
  };
}

function lens(label: string, value: string, description: string): MarketResearchLens {
  return { label, value, description };
}

function uniqueSources(items: Array<ScoredSignal | SourceId>): SourceId[] {
  return [...new Set(items.map((item) => (typeof item === "string" ? item : item.source)))];
}

function defaultChartLenses(data: RadarData) {
  return [
    lens("Problem urgency", "Demand proxy", "Use YouTube and HN signals to estimate active interest or pain."),
    lens("Buyer budget", "Supply proxy", "Use YC, Product Hunt, and GitHub to infer whether teams are building or buying around the area."),
    lens("Evidence coverage", `${data.qualified.length} signals`, "More qualified evidence gives better inspection material."),
  ];
}

function buyerBudgetHint(topic: string) {
  const lower = topic.toLowerCase();
  if (/rfp|security|compliance|sales|procurement|proposal/.test(lower)) return "Likely higher";
  if (/restaurant|menu|hospitality/.test(lower)) return "Local/medium";
  if (/workflow|automation|business/.test(lower)) return "Service-friendly";
  return "Needs validation";
}
