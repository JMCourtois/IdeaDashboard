import { afterEach, describe, expect, it, vi } from "vitest";
import { hackerNewsAdapter } from "@/lib/sources/hacker-news";
import { githubAdapter } from "@/lib/sources/github";
import { getQueryPreset, getSourceAdapter } from "@/lib/sources/registry";

describe("source adapters", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("normalizes Hacker News list and item payloads", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith("showstories.json")) {
          return jsonResponse([101]);
        }

        return jsonResponse({
          id: 101,
          title: "Show HN: AI workflow for dentists",
          by: "founder",
          score: 42,
          descendants: 12,
          time: 1_760_000_000,
          url: "https://example.com",
        });
      }),
    );

    const signals = await hackerNewsAdapter.run(getQueryPreset("hacker-news", "showstories"));

    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({
      source: "hacker-news",
      externalId: "101",
      title: "Show HN: AI workflow for dentists",
      metrics: { points: 42, comments: 12 },
    });
  });

  it("uses stable registry query keys for GitHub presets", () => {
    const query = getQueryPreset("github", "new-ai-repos");

    expect(query.key).toBe("new-ai-repos");
    expect(query.params.q).toContain("DATE_14_DAYS_AGO");
  });

  it("exposes query intent metadata for strategic idea detection", () => {
    const githubQuery = getQueryPreset("github", "rfp-proposal-tools");
    const hnQuery = getQueryPreset("hn-algolia", "restaurant-menu-ai");
    const youtubeAdapter = getSourceAdapter("youtube");

    expect(githubQuery.ideaTargets).toContain("bidintel-ai");
    expect(githubQuery.intentTags).toContain("proposal-management");
    expect(hnQuery.ideaTargets).toContain("ai-menu-concierge");
    expect(youtubeAdapter.defaultQueries.map((query) => query.key)).not.toContain("popular-business-us");
  });

  it("normalizes GitHub search results without calling the real API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({
          total_count: 1,
          items: [
            {
              id: 55,
              full_name: "acme/agent-kit",
              description: "Agent automation toolkit",
              html_url: "https://github.com/acme/agent-kit",
              owner: { login: "acme" },
              created_at: "2026-04-20T00:00:00Z",
              pushed_at: "2026-05-01T00:00:00Z",
              stargazers_count: 88,
              forks_count: 9,
              open_issues_count: 4,
              language: "TypeScript",
              topics: ["ai", "agents"],
              license: { spdx_id: "MIT" },
            },
          ],
        }),
      ),
    );

    const signals = await githubAdapter.run(getQueryPreset("github", "new-ai-repos"));

    expect(signals[0].id).toBe("github:55");
    expect(signals[0].topics).toContain("typescript");
    expect(signals[0].metrics.stars).toBe(88);
  });
});

function jsonResponse(body: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as Response;
}
