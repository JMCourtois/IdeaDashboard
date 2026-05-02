import { describe, expect, it } from "vitest";
import {
  buildDemandSupplyChart,
  buildEvidenceBySourceChart,
  buildEvidenceTrendChart,
  buildFreshnessChart,
  buildOpportunityScoreChart,
  buildThesisDemandSupplyChart,
  buildThesisEvidenceCoverageChart,
  buildTopicScoreChart,
  compactChartLabel,
} from "@/lib/dashboard/charts";
import { scoreTheses } from "@/lib/ideas/rubric";
import type { ScoredSignal } from "@/lib/types";

function item(source: ScoredSignal["source"], id: string, score: number): ScoredSignal {
  return {
    id: `${source}:${id}`,
    source,
    externalId: id,
    title: `${source} AI automation ${id}`,
    description: "AI automation demand and workflow automation",
    capturedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
    topics: ["ai automation", "workflow automation"],
    metrics: source === "youtube" ? { views: 1000, comments: 20 } : {},
    raw: {},
    score,
  };
}

describe("chart transforms", () => {
  it("builds demand and supply chart rows", () => {
    const rows = buildDemandSupplyChart([item("youtube", "1", 30), item("github", "2", 25)]);

    expect(rows[0].demand).toBeGreaterThan(0);
    expect(rows[0].supply).toBeGreaterThan(0);
  });

  it("builds topic, source, trend, and freshness data", () => {
    const items = [item("youtube", "1", 30), item("github", "2", 25)];

    expect(buildTopicScoreChart(items)[0].score).toBeGreaterThan(0);
    expect(buildEvidenceBySourceChart(items)).toHaveLength(2);
    expect(buildEvidenceTrendChart(items)).toHaveLength(14);
    expect(buildFreshnessChart(items).reduce((sum, row) => sum + Number(row.value), 0)).toBe(2);
  });

  it("builds thesis-only decision chart data", () => {
    const theses = scoreTheses([
      item("youtube", "1", 30),
      {
        ...item("github", "2", 25),
        title: "RFP automation proposal management AI",
        description: "Security questionnaire workflow automation for compliance teams",
        topics: ["rfp automation", "security questionnaire"],
      },
    ]);

    expect(buildOpportunityScoreChart(theses, [])).toHaveLength(3);
    expect(buildThesisEvidenceCoverageChart(theses)[0]).toHaveProperty("youtube");
    expect(buildThesisDemandSupplyChart(theses)[0]).toHaveProperty("demand");
  });

  it("compacts long chart labels without changing short labels", () => {
    expect(compactChartLabel("BidIntel AI", 16)).toBe("BidIntel AI");
    expect(compactChartLabel("Very long opportunity topic", 12)).toBe("Very long…");
  });
});
