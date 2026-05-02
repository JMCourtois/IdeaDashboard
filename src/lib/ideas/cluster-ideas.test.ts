import { describe, expect, it } from "vitest";
import { buildIdeaClusters } from "@/lib/ideas/cluster-ideas";
import type { ScoredSignal } from "@/lib/types";

function signal(source: ScoredSignal["source"], id: string, score: number): ScoredSignal {
  return {
    id: `${source}:${id}`,
    source,
    externalId: id,
    title: `AI support ${id}`,
    description: "Customer support workflow automation",
    capturedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
    topics: ["customer support", "ai agents"],
    metrics: {},
    raw: {},
    score,
  };
}

describe("cluster-ideas", () => {
  it("builds evidence-backed clusters from repeated topics", () => {
    const clusters = buildIdeaClusters([signal("github", "1", 30), signal("hacker-news", "2", 25), signal("youtube", "3", 18)]);

    expect(clusters.length).toBeGreaterThan(0);
    expect(clusters[0].sources).toContain("github");
    expect(clusters[0].evidence.length).toBeGreaterThanOrEqual(2);
    expect(clusters[0].score).toBeGreaterThan(30);
  });
});

