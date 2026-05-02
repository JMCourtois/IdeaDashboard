import { describe, expect, it } from "vitest";
import type { ScoredSignal } from "@/lib/types";
import { buildRankedOpportunities, calculateBaseScore, matchEvidenceForThesis, scoreTheses, thesisIdeas } from "@/lib/ideas/rubric";

function signal(source: ScoredSignal["source"], id: string, title: string, score = 25): ScoredSignal {
  return {
    id: `${source}:${id}`,
    source,
    externalId: id,
    title,
    description: "Security questionnaire and RFP workflow automation for cybersecurity teams",
    capturedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
    topics: ["security questionnaire", "rfp automation", "compliance"],
    metrics: {},
    raw: {},
    score,
  };
}

describe("rubric scoring", () => {
  it("calculates weighted thesis scores from the rubric", () => {
    const bidIntel = thesisIdeas.find((idea) => idea.id === "bidintel-ai");

    expect(bidIntel).toBeDefined();
    expect(calculateBaseScore(bidIntel!)).toBeGreaterThan(7.5);
  });

  it("matches cached evidence deterministically by thesis keywords", () => {
    const bidIntel = thesisIdeas.find((idea) => idea.id === "bidintel-ai")!;
    const matches = matchEvidenceForThesis(bidIntel, [signal("github", "1", "Open-source RFP response assistant")]);

    expect(matches).toHaveLength(1);
    expect(matches[0].matchedTerms).toContain("rfp");
    expect(matches[0].strength).toBeGreaterThan(0);
  });

  it("builds ranked opportunities from thesis scores and clusters", () => {
    const thesisScores = scoreTheses([signal("hacker-news", "1", "Security questionnaire automation pain")]);
    const ranked = buildRankedOpportunities(thesisScores, []);

    expect(ranked).toHaveLength(3);
    expect(ranked.every((item) => item.type === "thesis")).toBe(true);
    expect(ranked[0].type).toBe("thesis");
    expect(ranked.some((item) => item.id === "bidintel-ai")).toBe(true);
  });
});
