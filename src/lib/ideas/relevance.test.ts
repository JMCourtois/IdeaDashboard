import { describe, expect, it } from "vitest";
import { filterQualifiedSignals, isBusinessRelevantSignal } from "@/lib/ideas/relevance";
import type { ScoredSignal } from "@/lib/types";

function signal(title: string, description: string, source: ScoredSignal["source"] = "youtube"): ScoredSignal {
  return {
    id: `${source}:${title}`,
    source,
    externalId: title,
    title,
    description,
    capturedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
    topics: [],
    metrics: {},
    raw: {},
    score: 20,
  };
}

describe("business relevance", () => {
  it("rejects entertainment YouTube signals", () => {
    const rejected = [
      signal("RESIDENT EVIL - Official Teaser Trailer (4K)", "A new movie trailer"),
      signal("Music video from a celebrity", "Official VEVO song"),
      signal("Football highlights", "Sports recap"),
    ];

    expect(filterQualifiedSignals(rejected)).toHaveLength(0);
    expect(isBusinessRelevantSignal(rejected[0]).reason).toContain("Rejected");
  });

  it("accepts implementable business signals", () => {
    const accepted = [
      signal("RFP automation proposal management AI", "Security questionnaire workflow automation"),
      signal("AI workflow automation for small business", "Document intake and email classification"),
      signal("AI restaurant menu QR allergen multilingual", "Restaurant upsell menu technology"),
    ];

    expect(filterQualifiedSignals(accepted)).toHaveLength(3);
  });
});
