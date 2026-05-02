import type { NormalizedSignal, QualifiedSignal, RelevanceDecision, ScoredSignal, ThesisIdea } from "@/lib/types";

const entertainmentTerms = [
  "album",
  "celebrity",
  "cinematic",
  "episode",
  "espn",
  "football",
  "gameplay",
  "highlights",
  "movie",
  "music video",
  "nba",
  "netflix",
  "nfl",
  "official teaser",
  "official trailer",
  "playstation",
  "reaction",
  "resident evil",
  "song",
  "sports",
  "subnautica",
  "teaser trailer",
  "trailer",
  "vevo",
  "xbox",
];

const businessIntentTerms = [
  "agency",
  "ai agents",
  "ai automation",
  "analytics",
  "api",
  "allergen",
  "appointment",
  "automation",
  "battlecard",
  "business",
  "business process",
  "compliance",
  "competitive intelligence",
  "crm",
  "customer support",
  "cybersecurity",
  "developer tools",
  "document intake",
  "email classification",
  "founder",
  "fintech",
  "healthcare",
  "hospitality",
  "knowledge base",
  "lead",
  "menu",
  "msp",
  "multilingual",
  "operations",
  "open source",
  "procurement",
  "proposal",
  "qr menu",
  "questionnaire",
  "restaurant",
  "rfi",
  "rfp",
  "sales",
  "saas",
  "security",
  "security questionnaire",
  "small business",
  "sme",
  "startup",
  "software",
  "tooling",
  "upsell",
  "vendor assessment",
  "workflow",
];

const genericClusterBlocks = new Set([
  "evil",
  "official",
  "reaction",
  "resident",
  "shorts",
  "subnautica",
  "teaser",
  "trailer",
  "video",
]);

export function isBusinessRelevantSignal(signal: NormalizedSignal | ScoredSignal): RelevanceDecision {
  const text = signalText(signal);
  const blockedTerms = entertainmentTerms.filter((term) => text.includes(term));
  const matchedTerms = businessIntentTerms.filter((term) => text.includes(term));

  if (signal.source === "youtube") {
    if (blockedTerms.length > 0 && matchedTerms.length < 2) {
      return {
        isRelevant: false,
        reason: `Rejected YouTube entertainment signal: ${blockedTerms.join(", ")}`,
        matchedTerms,
        blockedTerms,
      };
    }

    if (matchedTerms.length === 0) {
      return {
        isRelevant: false,
        reason: "Rejected YouTube signal without business-intent terms.",
        matchedTerms,
        blockedTerms,
      };
    }
  }

  if (blockedTerms.length > 0 && matchedTerms.length === 0) {
    return {
      isRelevant: false,
      reason: `Rejected entertainment signal: ${blockedTerms.join(", ")}`,
      matchedTerms,
      blockedTerms,
    };
  }

  return {
    isRelevant: true,
    reason: matchedTerms.length ? `Matched business terms: ${matchedTerms.slice(0, 4).join(", ")}` : "Accepted source signal.",
    matchedTerms,
    blockedTerms,
  };
}

export function filterQualifiedSignals(items: ScoredSignal[]): QualifiedSignal[] {
  return items
    .map((item) => ({ ...item, relevance: isBusinessRelevantSignal(item) }))
    .filter((item): item is QualifiedSignal => item.relevance.isRelevant);
}

export function isRelevantToThesis(thesis: ThesisIdea, signal: NormalizedSignal | ScoredSignal): RelevanceDecision {
  const base = isBusinessRelevantSignal(signal);
  if (!base.isRelevant) return base;

  const text = signalText(signal);
  const thesisTerms = thesis.keywords.filter((term) => text.includes(term.toLowerCase()));
  const queryTerms = thesis.queryTargets.filter((term) => text.includes(term.toLowerCase()));
  const matchedTerms = [...new Set([...base.matchedTerms, ...thesisTerms, ...queryTerms])];

  return {
    isRelevant: thesisTerms.length > 0 || queryTerms.length > 0,
    reason:
      thesisTerms.length > 0 || queryTerms.length > 0
        ? `Matched ${thesis.shortName}: ${matchedTerms.slice(0, 4).join(", ")}`
        : `No direct ${thesis.shortName} match.`,
    matchedTerms,
    blockedTerms: base.blockedTerms,
  };
}

export function isUsefulClusterTopic(topic: string) {
  const normalized = topic.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (!normalized || genericClusterBlocks.has(normalized)) return false;
  if ([...genericClusterBlocks].some((term) => normalized === term || normalized.includes(` ${term} `))) return false;
  return businessIntentTerms.some((term) => normalized.includes(term));
}

export function isImplementationCluster(topic: string, evidence: ScoredSignal[]) {
  if (!isUsefulClusterTopic(topic)) return false;
  const qualifiedEvidence = filterQualifiedSignals(evidence);
  return qualifiedEvidence.length >= 2 || new Set(qualifiedEvidence.map((item) => item.source)).size >= 2;
}

function signalText(signal: NormalizedSignal | ScoredSignal) {
  return [
    signal.title,
    signal.description,
    signal.author,
    signal.topics.join(" "),
    Object.values(signal.metrics).join(" "),
  ]
    .join(" ")
    .toLowerCase();
}
