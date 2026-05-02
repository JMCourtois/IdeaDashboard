import type {
  EvidenceMatch,
  IdeaCluster,
  RankedOpportunity,
  RubricCriterion,
  ScoredSignal,
  SourceId,
  ThesisIdea,
  ThesisScore,
} from "@/lib/types";
import { isRelevantToThesis } from "@/lib/ideas/relevance";
import { slugify } from "@/lib/utils";

export const rubricCriteria: RubricCriterion[] = [
  {
    id: "boringNiche",
    label: "Boring niche strength",
    weight: 0.1,
    description: "Rewards practical, unglamorous workflows where buyers already tolerate operational pain.",
  },
  {
    id: "nicheClarity",
    label: "Niche clarity",
    weight: 0.1,
    description: "Rewards a sharply defined first customer and narrow entry wedge.",
  },
  {
    id: "manualWork",
    label: "Existing manual work",
    weight: 0.1,
    description: "Rewards workflows people already pay staff, agencies, or consultants to perform.",
  },
  {
    id: "buildFeasibility",
    label: "2-month build feasibility",
    weight: 0.1,
    description: "Rewards ideas that can reach a credible MVP inside the current validation window.",
  },
  {
    id: "salesFeasibility",
    label: "2-month sales feasibility",
    weight: 0.15,
    description: "Rewards short-cycle paths to paid pilots, audits, or service revenue.",
  },
  {
    id: "pricingPower",
    label: "Pricing power",
    weight: 0.15,
    description: "Rewards direct revenue connection, high buyer budget, and strong willingness to pay.",
  },
  {
    id: "scalability",
    label: "Global scalability",
    weight: 0.15,
    description: "Rewards repeatable software motion beyond local delivery or custom consulting.",
  },
  {
    id: "skillFit",
    label: "Skill and interest fit",
    weight: 0.1,
    description: "Rewards ideas aligned with current team strengths, sales access, and motivation.",
  },
  {
    id: "riskControl",
    label: "Risk control",
    weight: 0.05,
    description: "Rewards ideas with manageable accuracy, compliance, scope, and support risks.",
  },
];

export const thesisIdeas: ThesisIdea[] = [
  {
    id: "bidintel-ai",
    title: "Vertical AI Credit Platform: BidIntel AI",
    shortName: "BidIntel AI",
    rankLabel: "Best global scalable product",
    verdict: "Best long-term company idea",
    bestUse: "Scalable global SaaS product",
    oneLine:
      "A credit-based AI platform for cybersecurity, IT service, and B2B SaaS companies that helps them answer RFPs, RFIs, security questionnaires, and competitor-positioning tasks faster.",
    firstNiche: "Cybersecurity, MSP, and IT service companies with 10-200 employees that respond to RFPs, RFIs, and security questionnaires.",
    problem:
      "Revenue teams waste hours on RFPs, procurement questionnaires, compliance forms, vendor due-diligence documents, proposal drafts, and competitor comparisons.",
    mvpAngle: "Upload RFP/security questionnaire and company docs, then generate answer drafts, compliance matrix, missing-info checklist, citations, and exportable response pack.",
    pricingPotential: "$299-$999/month plus setup first; $1,500-$10,000/month enterprise potential.",
    strategyRole: "Main scalable product bet.",
    keywords: [
      "rfp",
      "rfi",
      "proposal",
      "security questionnaire",
      "questionnaire",
      "procurement",
      "vendor due diligence",
      "compliance",
      "cybersecurity",
      "msp",
      "it services",
      "competitive intelligence",
      "battlecard",
      "sales engineering",
    ],
    queryTargets: ["rfp automation", "security questionnaire ai", "proposal management ai", "cybersecurity compliance automation"],
    scores: {
      boringNiche: 9,
      nicheClarity: 9,
      manualWork: 9,
      buildFeasibility: 7,
      salesFeasibility: 6,
      pricingPower: 9,
      scalability: 9,
      skillFit: 8,
      riskControl: 6,
    },
    risks: [
      "Accuracy and trust matter because wrong answers can damage bids.",
      "B2B sales cycles can stretch unless the first wedge stays very narrow.",
      "Document parsing and export quality must feel reliable early.",
    ],
  },
  {
    id: "ai-automation-business",
    title: "AI Automation Business",
    shortName: "AI Automation",
    rankLabel: "Fastest income in 2 months",
    verdict: "Best for cash flow now",
    bestUse: "Immediate paid services and workflow validation",
    oneLine: "A productized AI automation service that helps businesses automate one painful workflow in 7-14 days.",
    firstNiche: "AI workflow automation for small and mid-sized businesses in Germany, starting with one specific workflow per client.",
    problem:
      "Businesses want AI, but many do not know how to turn it into concrete workflows with human review, measurable savings, and operational ownership.",
    mvpAngle: "Landing page, audit offer, three workflow templates, intake form, demo workflow, delivery checklist, and monthly support offer.",
    pricingPotential: "EUR 250 audit, EUR 1,000-EUR 3,000 automation sprint, and EUR 300-EUR 1,500/month support retainer.",
    strategyRole: "Cash-flow engine while product ideas are validated.",
    keywords: [
      "workflow automation",
      "automation",
      "ai automation",
      "business automation",
      "document intake",
      "email classification",
      "reply drafts",
      "appointment booking",
      "missed call",
      "knowledge base assistant",
      "sme",
      "small business",
      "germany",
      "operations",
    ],
    queryTargets: ["ai workflow automation", "business automation", "sme ai automation", "document intake automation"],
    scores: {
      boringNiche: 8,
      nicheClarity: 7,
      manualWork: 10,
      buildFeasibility: 9,
      salesFeasibility: 9,
      pricingPower: 7,
      scalability: 5,
      skillFit: 9,
      riskControl: 7,
    },
    risks: [
      "Scope creep if the offer becomes custom everything for everyone.",
      "Retainers require clear measurable value, not vague AI transformation.",
      "Service delivery can crowd out product development.",
    ],
  },
  {
    id: "ai-menu-concierge",
    title: "AI Menu Concierge",
    shortName: "Menu Concierge",
    rankLabel: "Good local/tangible SaaS test",
    verdict: "Valid, but lower pricing power and more competition",
    bestUse: "Optional local restaurant SaaS validation",
    oneLine:
      "A QR-code AI menu assistant for restaurants that gives multilingual recommendations, explains dishes, handles allergen-aware questions, and promotes high-margin items.",
    firstNiche: "Premium, tourist-friendly Munich restaurants with complex menus, international guests, and upsell potential.",
    problem:
      "Guests struggle with language, unclear ingredients, allergens, and choosing what to order while restaurants repeat menu explanations and miss upsells.",
    mvpAngle: "QR menu chat with structured dish database, language switcher, allergen-safe answers, promoted dishes, and basic usage analytics.",
    pricingPotential: "EUR 99-EUR 299/month plus setup first; EUR 500-EUR 1,500/month for groups, hotels, or premium multi-location buyers.",
    strategyRole: "Small validation experiment only if restaurants commit to paid pilots.",
    keywords: [
      "restaurant",
      "menu",
      "qr menu",
      "allergen",
      "allergens",
      "multilingual",
      "translation",
      "dish",
      "upsell",
      "tourist",
      "hospitality",
      "munich",
      "food",
      "waiter",
    ],
    queryTargets: ["ai menu restaurant", "qr menu ai", "restaurant allergen menu", "multilingual restaurant menu"],
    scores: {
      boringNiche: 6,
      nicheClarity: 8,
      manualWork: 8,
      buildFeasibility: 8,
      salesFeasibility: 7,
      pricingPower: 5,
      scalability: 7,
      skillFit: 8,
      riskControl: 5,
    },
    risks: [
      "Restaurants may see it as nice-to-have unless usage, upsells, or staff savings are proven.",
      "QR menu competitors are cheap and already visible.",
      "Allergen answers need conservative safety design and clear disclaimers.",
    ],
  },
];

export function calculateBaseScore(thesis: ThesisIdea) {
  return roundScore(
    rubricCriteria.reduce((total, criterion) => total + (thesis.scores[criterion.id] ?? 0) * criterion.weight, 0),
  );
}

export function matchEvidenceForThesis(thesis: ThesisIdea, items: ScoredSignal[], limit = 10): EvidenceMatch[] {
  return items
    .map((signal) => {
      const relevance = isRelevantToThesis(thesis, signal);
      const haystack = signalHaystack(signal);
      const matchedTerms = thesis.keywords.filter((term) => haystack.includes(term.toLowerCase()));
      const phraseBoost = matchedTerms.filter((term) => term.includes(" ")).length * 2;
      const sourceBoost = sourceEvidenceBoost(signal.source);
      const relevanceBoost = relevance.matchedTerms.length * 1.5;
      const strength = relevance.isRelevant && matchedTerms.length ? signal.score + matchedTerms.length * 3 + phraseBoost + sourceBoost + relevanceBoost : 0;

      return { signal, matchedTerms: [...new Set([...matchedTerms, ...relevance.matchedTerms])], strength };
    })
    .filter((match) => match.strength > 0)
    .sort((a, b) => b.strength - a.strength)
    .slice(0, limit);
}

export function scoreThesis(thesis: ThesisIdea, items: ScoredSignal[]): ThesisScore {
  const evidence = matchEvidenceForThesis(thesis, items);
  const sourceCount = new Set(evidence.map((match) => match.signal.source)).size;
  const evidenceVolume = Math.min(3.2, evidence.length * 0.28);
  const sourceDiversity = Math.min(2.2, sourceCount * 0.42);
  const strength = Math.min(2.2, evidence.reduce((sum, match) => sum + match.strength, 0) / 180);
  const evidenceScore = roundScore(Math.min(10, evidenceVolume + sourceDiversity + strength));
  const baseScore = calculateBaseScore(thesis);
  const adjustedScore = roundScore(Math.min(10, baseScore * 0.78 + evidenceScore * 0.22));

  return {
    thesis,
    baseScore,
    evidenceScore,
    adjustedScore,
    evidence,
    sourceCount,
  };
}

export function scoreTheses(items: ScoredSignal[]) {
  return thesisIdeas.map((thesis) => scoreThesis(thesis, items)).sort((a, b) => b.adjustedScore - a.adjustedScore);
}

export function buildRankedOpportunities(theses: ThesisScore[], _clusters: IdeaCluster[] = [], limit = 3): RankedOpportunity[] {
  void _clusters;

  const thesisOpportunities: RankedOpportunity[] = theses.map((score) => ({
    id: score.thesis.id,
    title: score.thesis.title,
    type: "thesis",
    score: score.adjustedScore,
    baseScore: score.baseScore,
    evidenceScore: score.evidenceScore,
    verdict: score.thesis.verdict,
    bestUse: score.thesis.bestUse,
    mvpAngle: score.thesis.mvpAngle,
    risks: score.thesis.risks,
    sources: uniqueSources(score.evidence.map((match) => match.signal.source)),
    evidence: score.evidence.map((match) => match.signal),
    thesis: score.thesis,
  }));

  return thesisOpportunities.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function thesisBreakdown(thesis: ThesisIdea) {
  return rubricCriteria.map((criterion) => ({
    ...criterion,
    score: thesis.scores[criterion.id] ?? 0,
    weightedScore: roundScore((thesis.scores[criterion.id] ?? 0) * criterion.weight),
  }));
}

export function thesisQueryTags() {
  return thesisIdeas.flatMap((idea) => idea.queryTargets.map((target) => ({ target, ideaId: idea.id, idea: idea.shortName })));
}

function signalHaystack(signal: ScoredSignal) {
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

function sourceEvidenceBoost(source: SourceId) {
  const boosts: Record<SourceId, number> = {
    "product-hunt": 4,
    yc: 5,
    "hacker-news": 5,
    "hn-algolia": 5,
    github: 4,
    youtube: 3,
  };

  return boosts[source];
}

function uniqueSources(sources: SourceId[]) {
  return [...new Set(sources)] as SourceId[];
}

function roundScore(score: number) {
  return Math.round(score * 10) / 10;
}

export function keywordSlugSet(thesis: ThesisIdea) {
  return new Set(thesis.keywords.map(slugify).filter(Boolean));
}
