import { describe, expect, it } from "vitest";
import { scoreSignal, scoreSignals, crossSourceScore } from "@/lib/scoring/score-items";
import type { NormalizedSignal } from "@/lib/types";

const baseSignal: NormalizedSignal = {
  id: "github:1",
  source: "github",
  externalId: "1",
  title: "agent workflow toolkit",
  capturedAt: new Date().toISOString(),
  publishedAt: new Date().toISOString(),
  topics: ["ai agents"],
  metrics: {
    stars: 120,
    forks: 12,
    pushedAt: new Date().toISOString(),
  },
  raw: {},
};

describe("score-items", () => {
  it("scores fresh source-specific metrics above empty metrics", () => {
    const empty = { ...baseSignal, metrics: {} };

    expect(scoreSignal(baseSignal)).toBeGreaterThan(scoreSignal(empty));
  });

  it("sorts scored signals descending", () => {
    const low: NormalizedSignal = { ...baseSignal, id: "github:2", externalId: "2", metrics: { stars: 1 } };
    const scored = scoreSignals([low, baseSignal]);

    expect(scored[0].externalId).toBe("1");
    expect(scored[0].score).toBeGreaterThan(scored[1].score);
  });

  it("boosts topics that appear across sources", () => {
    expect(crossSourceScore(1)).toBe(0);
    expect(crossSourceScore(3)).toBeGreaterThan(crossSourceScore(2));
    expect(crossSourceScore(5)).toBe(50);
  });
});

