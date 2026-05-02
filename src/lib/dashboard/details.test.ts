import { describe, expect, it } from "vitest";
import { buildOpportunityDetails, chartDetailKeys, detailForDemandSupplyRow } from "@/lib/dashboard/details";
import { deriveRadarData } from "@/lib/dashboard/radar-data";
import type { DemandSupplyRow } from "@/lib/dashboard/insights";
import type { NormalizedSignal, ScoredSignal, SourceCache, SourceId } from "@/lib/types";

const now = new Date().toISOString();

function signal(source: SourceId, externalId: string, title: string, topics: string[] = ["ai automation"], description = "AI workflow automation for small business validation"): NormalizedSignal {
  return {
    id: `${source}:${externalId}`,
    source,
    externalId,
    title,
    description,
    url: `https://example.com/${externalId}`,
    capturedAt: now,
    publishedAt: now,
    topics,
    metrics: source === "youtube" ? { views: 1200, comments: 30 } : { stars: 20, comments: 8 },
    raw: {},
  };
}

function cache(source: SourceId, items: NormalizedSignal[]): SourceCache {
  return {
    source,
    updatedAt: now,
    items,
    runs: [],
  };
}

describe("opportunity detail builders", () => {
  it("builds modal payloads for charts, insights, rows, ideas, and evidence", () => {
    const data = deriveRadarData([
      cache("youtube", [signal("youtube", "business", "AI workflow automation for small business")]),
      cache("github", [signal("github", "repo", "RFP automation proposal management AI", ["rfp automation"])]),
      cache("hn-algolia", [signal("hn-algolia", "discussion", "Security questionnaire automation AI compliance", ["security questionnaire"])]),
    ]);

    const details = buildOpportunityDetails(data);

    expect(details.overview.title).toContain("Opportunity Dashboard");
    expect(details.charts[chartDetailKeys.thesisDemandSupply].nextAction).toContain("thesis");
    expect(Object.keys(details.insights).length).toBe(data.insights.length);
    expect(Object.keys(details.demandSupply).length).toBe(data.demandSupply.length);
    expect(Object.keys(details.topics).length).toBe(data.topicMatrix.length);
    expect(Object.keys(details.ideas).length).toBe(data.ideas.length);
    expect(Object.keys(details.evidence).length).toBeGreaterThan(0);
  });

  it("adds a query recommendation when demand/supply evidence is weak", () => {
    const weakSignal = scored("youtube", "weak", "AI workflow automation for small business", 8);
    const row: DemandSupplyRow = {
      topic: "Workflow Automation",
      demandScore: 8,
      supplyScore: 2,
      gapScore: 4,
      demandEvidence: [weakSignal],
      supplyEvidence: [],
    };

    const detail = detailForDemandSupplyRow(row);

    expect(detail.nextAction).toContain("sharper niche");
    expect(detail.evidence).toHaveLength(1);
  });

  it("keeps entertainment noise out of dashboard detail evidence", () => {
    const data = deriveRadarData([
      cache("youtube", [
        signal("youtube", "business", "AI workflow automation for small business"),
        signal("youtube", "trailer", "Resident Evil official teaser trailer", ["trailer"], "Movie reaction and Netflix entertainment video"),
      ]),
    ]);

    const details = buildOpportunityDetails(data);
    const serialized = JSON.stringify(details);

    expect(serialized).not.toContain("Resident Evil");
    expect(serialized).not.toContain("official teaser trailer");
  });
});

function scored(source: SourceId, externalId: string, title: string, score: number): ScoredSignal {
  return {
    ...signal(source, externalId, title),
    score,
  };
}
