import { z } from "zod";

export const sourceIdSchema = z.enum([
  "product-hunt",
  "yc",
  "hacker-news",
  "hn-algolia",
  "github",
  "youtube",
]);

export type SourceId = z.infer<typeof sourceIdSchema>;

export const queryPresetSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  description: z.string().optional(),
  params: z.record(z.string(), z.unknown()).default({}),
  intentTags: z.array(z.string()).optional(),
  ideaTargets: z.array(z.string()).optional(),
});

export type QueryPreset = z.infer<typeof queryPresetSchema>;

export const normalizedSignalSchema = z.object({
  id: z.string().min(1),
  source: sourceIdSchema,
  externalId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  url: z.string().url().optional(),
  author: z.string().optional(),
  publishedAt: z.string().datetime().optional(),
  capturedAt: z.string().datetime(),
  topics: z.array(z.string()).default([]),
  metrics: z.record(z.string(), z.union([z.number(), z.string(), z.null()])),
  raw: z.unknown(),
});

export type NormalizedSignal = z.infer<typeof normalizedSignalSchema>;

export const sourceRunSchema = z.object({
  id: z.string().min(1),
  source: sourceIdSchema,
  queryKey: z.string().min(1),
  queryLabel: z.string().min(1),
  status: z.enum(["success", "error"]),
  startedAt: z.string().datetime(),
  finishedAt: z.string().datetime(),
  itemCount: z.number().int().nonnegative(),
  error: z.string().optional(),
});

export type SourceRun = z.infer<typeof sourceRunSchema>;

export const sourceCacheSchema = z.object({
  source: sourceIdSchema,
  updatedAt: z.string().datetime(),
  items: z.array(normalizedSignalSchema),
  runs: z.array(sourceRunSchema).default([]),
});

export type SourceCache = z.infer<typeof sourceCacheSchema>;

export type SourceAdapter = {
  id: SourceId;
  label: string;
  description: string;
  route: string;
  requiredEnv?: string[];
  defaultQueries: QueryPreset[];
  run: (query: QueryPreset) => Promise<NormalizedSignal[]>;
};

export type RunSourceResult = {
  status: "success" | "error";
  message: string;
  itemCount: number;
  source: SourceId;
};

export type ScoredSignal = NormalizedSignal & {
  score: number;
};

export type IdeaCluster = {
  id: string;
  title: string;
  targetCustomer: string;
  problem: string;
  proposedSolution: string;
  whyNow: string;
  mvpFeatureSet: string[];
  monetization: string;
  risks: string[];
  score: number;
  topics: string[];
  sources: SourceId[];
  evidence: ScoredSignal[];
};

export type RubricCriterion = {
  id: string;
  label: string;
  weight: number;
  description: string;
};

export type ThesisIdea = {
  id: string;
  title: string;
  shortName: string;
  rankLabel: string;
  verdict: string;
  bestUse: string;
  oneLine: string;
  firstNiche: string;
  problem: string;
  mvpAngle: string;
  pricingPotential: string;
  strategyRole: string;
  keywords: string[];
  queryTargets: string[];
  scores: Record<string, number>;
  risks: string[];
};

export type EvidenceMatch = {
  signal: ScoredSignal;
  matchedTerms: string[];
  strength: number;
};

export type ThesisScore = {
  thesis: ThesisIdea;
  baseScore: number;
  evidenceScore: number;
  adjustedScore: number;
  evidence: EvidenceMatch[];
  sourceCount: number;
};

export type RankedOpportunity = {
  id: string;
  title: string;
  type: "thesis" | "cluster";
  score: number;
  baseScore?: number;
  evidenceScore?: number;
  verdict: string;
  bestUse: string;
  mvpAngle: string;
  risks: string[];
  sources: SourceId[];
  evidence: ScoredSignal[];
  thesis?: ThesisIdea;
  cluster?: IdeaCluster;
};

export type RelevanceDecision = {
  isRelevant: boolean;
  reason: string;
  matchedTerms: string[];
  blockedTerms: string[];
};

export type QualifiedSignal = ScoredSignal & {
  relevance: RelevanceDecision;
};

export type ThesisEvidenceSummary = {
  thesisId: string;
  thesisTitle: string;
  evidenceCount: number;
  sourceCount: number;
  demandScore: number;
  supplyScore: number;
};

export type DashboardDecisionChartData = {
  thesisScores: Array<Record<string, string | number>>;
  evidenceCoverage: Array<Record<string, string | number>>;
  demandSupply: Array<Record<string, string | number>>;
  validationTimeline: Array<Record<string, string | number>>;
};

export type OpportunityDetailKind =
  | "overview"
  | "chart"
  | "insight"
  | "demand-supply"
  | "topic"
  | "idea"
  | "evidence";

export type MarketResearchLens = {
  label: string;
  value: string;
  description: string;
};

export type DashboardDecisionItem = {
  id: string;
  title: string;
  subtitle: string;
  detail: OpportunityDetail;
};

export type OpportunityDetail = {
  id: string;
  kind: OpportunityDetailKind;
  title: string;
  subtitle?: string;
  meaning: string;
  whyItMatters: string;
  scoreExplanation: string;
  nextAction: string;
  caveats: string[];
  lenses: MarketResearchLens[];
  sources: SourceId[];
  evidence: Array<{
    id: string;
    title: string;
    source: SourceId;
    url?: string;
    score?: number;
    description?: string;
    publishedAt?: string;
  }>;
};
