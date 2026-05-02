import { describe, expect, it } from "vitest";
import { buildDashboardInsights, buildDemandSupplyMap, buildTopicMatrix, getSourceHealth } from "@/lib/dashboard/insights";
import type { IdeaCluster, ScoredSignal, SourceCache } from "@/lib/types";

function item(source: ScoredSignal["source"], id: string, score: number): ScoredSignal {
  return {
    id: `${source}:${id}`,
    source,
    externalId: id,
    title: `${source} AI automation ${id}`,
    description: "AI automation for support teams",
    capturedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
    topics: ["ai automation", "support teams"],
    metrics: {},
    raw: {},
    score,
  };
}

const idea: IdeaCluster = {
  id: "ai-automation",
  title: "AI Automation opportunity radar",
  targetCustomer: "support teams",
  problem: "Support teams need automation",
  proposedSolution: "Focused automation workflow",
  whyNow: "Evidence repeats across sources",
  mvpFeatureSet: ["Support automation inbox"],
  monetization: "$49/month",
  risks: ["Needs validation"],
  score: 77,
  topics: ["AI Automation"],
  sources: ["youtube", "github"],
  evidence: [item("youtube", "1", 30), item("github", "2", 25)],
};

describe("dashboard insights", () => {
  it("summarizes source health from cache files", () => {
    const caches: SourceCache[] = [
      {
        source: "youtube",
        updatedAt: new Date().toISOString(),
        items: [item("youtube", "1", 10)],
        runs: [
          {
            id: "run",
            source: "youtube",
            queryKey: "popular",
            queryLabel: "Popular",
            status: "success",
            startedAt: new Date().toISOString(),
            finishedAt: new Date().toISOString(),
            itemCount: 1,
          },
        ],
      },
    ];

    expect(getSourceHealth(caches)[0]).toMatchObject({ source: "youtube", itemCount: 1, lastRunStatus: "success" });
  });

  it("builds cross-source topic matrix rows", () => {
    const rows = buildTopicMatrix([item("youtube", "1", 30), item("github", "2", 20), item("product-hunt", "3", 12)]);

    expect(rows[0].topic).toBe("Ai Automation");
    expect(rows[0].sources).toContain("youtube");
    expect(rows[0].sources).toContain("github");
  });

  it("separates demand and supply scores", () => {
    const rows = buildDemandSupplyMap([item("youtube", "1", 30), item("github", "2", 20)]);

    expect(rows[0].demandScore).toBeGreaterThan(0);
    expect(rows[0].supplyScore).toBeGreaterThan(0);
  });

  it("creates deterministic dashboard insights", () => {
    const insights = buildDashboardInsights([item("youtube", "1", 30), item("github", "2", 20)], [idea]);

    expect(insights[0].title).toBe("AI Automation opportunity radar");
    expect(insights.length).toBeGreaterThan(1);
  });
});
