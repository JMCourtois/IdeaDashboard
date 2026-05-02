import { describe, expect, it } from "vitest";
import { buildImplementationIdeas, deriveRadarData, thesisEvidenceSignals, topSignalsFor } from "@/lib/dashboard/radar-data";
import type { IdeaCluster, NormalizedSignal, SourceCache, SourceId, SourceRun } from "@/lib/types";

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

function cache(source: SourceId, items: NormalizedSignal[], runs: SourceRun[] = []): SourceCache {
  return {
    source,
    updatedAt: now,
    items,
    runs,
  };
}

describe("radar data derivation", () => {
  it("centralizes qualified signals, thesis scores, health, and latest run", () => {
    const successRun: SourceRun = {
      id: "run-youtube",
      source: "youtube",
      queryKey: "small-business-automation",
      startedAt: now,
      finishedAt: now,
      status: "success",
      itemCount: 1,
    };

    const data = deriveRadarData([
      cache("youtube", [
        signal("youtube", "business", "AI workflow automation for small business"),
        signal("youtube", "trailer", "Official cinematic trailer reaction", ["trailer"], "Movie teaser and celebrity reaction video"),
      ], [successRun]),
      cache("github", [signal("github", "repo", "RFP automation proposal management AI", ["rfp automation"])]),
    ]);

    expect(data.activeSources).toBe(2);
    expect(data.lastRun?.id).toBe("run-youtube");
    expect(data.qualified.map((item) => item.externalId)).toEqual(["business", "repo"]);
    expect(data.health).toHaveLength(2);
    expect(data.thesisScores).toHaveLength(3);
    expect(thesisEvidenceSignals(data.thesisScores).length).toBeGreaterThan(0);
  });

  it("builds implementation ideas from strategic theses before filtered clusters", () => {
    const data = deriveRadarData([
      cache("youtube", [signal("youtube", "business", "AI workflow automation for small business")]),
      cache("github", [signal("github", "repo", "Security questionnaire automation AI compliance", ["security questionnaire"])]),
    ]);

    const highScoringCluster: IdeaCluster = {
      id: "workflow",
      title: "Workflow automation opportunity radar",
      targetCustomer: "Operators with repetitive admin workflows",
      problem: "Repeated workflow automation needs are visible.",
      proposedSolution: "A narrow workflow automation product.",
      whyNow: "Multiple cached signals support this.",
      mvpFeatureSet: ["Workflow automation signal inbox"],
      monetization: "$49-$299/month",
      risks: ["Validate willingness to pay."],
      score: 999,
      topics: ["Workflow automation"],
      sources: ["youtube", "github"],
      evidence: data.qualified.slice(0, 2),
    };
    const ideas = buildImplementationIdeas(data.thesisScores, [highScoringCluster]);

    expect(ideas.slice(0, 3).every((idea) => idea.type === "Strategic thesis")).toBe(true);
    expect(ideas[3].type).toBe("Discovered cluster");
    expect(ideas[0].evidence.length).toBeGreaterThan(0);
  });

  it("returns source-specific top signals from the prepared signal set", () => {
    const data = deriveRadarData([
      cache("youtube", [signal("youtube", "business", "AI workflow automation for small business")]),
      cache("github", [signal("github", "repo", "RFP automation proposal management AI", ["rfp automation"])]),
    ]);

    expect(topSignalsFor(data.qualified, "github")).toHaveLength(1);
    expect(topSignalsFor(data.qualified, "github")[0].source).toBe("github");
  });
});
