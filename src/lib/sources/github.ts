import type { QueryPreset, SourceAdapter } from "@/lib/types";
import { envHeader, fetchJson, makeSignal } from "@/lib/sources/helpers";

type GitHubSearchResponse = {
  total_count?: number;
  items?: Array<{
    id: number;
    full_name?: string;
    name?: string;
    description?: string;
    html_url?: string;
    owner?: { login?: string };
    created_at?: string;
    pushed_at?: string;
    stargazers_count?: number;
    forks_count?: number;
    open_issues_count?: number;
    language?: string;
    topics?: string[];
    license?: { spdx_id?: string; name?: string } | null;
  }>;
};

const queries: QueryPreset[] = [
  {
    key: "new-ai-repos",
    label: "New AI repos",
    description: "New AI projects with early star activity.",
    params: { q: "created:>=DATE_14_DAYS_AGO stars:>=10 ai", sort: "stars" },
    intentTags: ["supply", "implementation"],
    ideaTargets: ["ai-automation-business", "bidintel-ai"],
  },
  {
    key: "typescript-tools",
    label: "TypeScript tools",
    description: "Fresh TypeScript repositories with adoption potential.",
    params: { q: "created:>=DATE_14_DAYS_AGO stars:>=10 language:TypeScript", sort: "stars" },
    intentTags: ["supply", "developer-tools"],
    ideaTargets: ["ai-automation-business"],
  },
  {
    key: "automation-repos",
    label: "Automation repos",
    description: "Recently updated automation projects with existing traction.",
    params: { q: "pushed:>=DATE_30_DAYS_AGO stars:>=100 automation", sort: "updated" },
    intentTags: ["supply", "workflow-automation"],
    ideaTargets: ["ai-automation-business"],
  },
  {
    key: "mcp-agent-repos",
    label: "MCP and agents",
    description: "Repositories around MCP, agents, and agent tooling.",
    params: { q: "created:>=DATE_30_DAYS_AGO stars:>=5 mcp agent", sort: "stars" },
    intentTags: ["supply", "agents"],
    ideaTargets: ["ai-automation-business", "bidintel-ai"],
  },
  {
    key: "rfp-proposal-tools",
    label: "RFP and proposal tools",
    description: "Open-source momentum around RFPs, proposals, questionnaires, and bid workflows.",
    params: { q: "created:>=DATE_90_DAYS_AGO stars:>=5 rfp OR proposal OR questionnaire", sort: "stars" },
    intentTags: ["supply", "rfp", "proposal-management"],
    ideaTargets: ["bidintel-ai"],
  },
  {
    key: "security-compliance-tools",
    label: "Security compliance tools",
    description: "Developer supply around security, compliance, and vendor questionnaire workflows.",
    params: { q: "pushed:>=DATE_90_DAYS_AGO stars:>=20 security compliance questionnaire", sort: "updated" },
    intentTags: ["supply", "security", "compliance"],
    ideaTargets: ["bidintel-ai"],
  },
  {
    key: "restaurant-menu-tools",
    label: "Restaurant menu tools",
    description: "Open-source QR menu, restaurant menu, and hospitality software experiments.",
    params: { q: "created:>=DATE_90_DAYS_AGO stars:>=5 restaurant menu qr ai", sort: "stars" },
    intentTags: ["supply", "restaurant", "menu"],
    ideaTargets: ["ai-menu-concierge"],
  },
];

export const githubAdapter: SourceAdapter = {
  id: "github",
  label: "GitHub Open-Source Radar",
  description: "New repositories, developer adoption, and implementation momentum.",
  route: "/github",
  defaultQueries: queries,
  async run(query) {
    const url = new URL("https://api.github.com/search/repositories");
    url.searchParams.set("q", resolveDateTokens(String(query.params.q ?? "created:>=DATE_14_DAYS_AGO stars:>=10 ai")));
    url.searchParams.set("sort", String(query.params.sort ?? "stars"));
    url.searchParams.set("order", "desc");
    url.searchParams.set("per_page", "50");

    const token = envHeader("GITHUB_TOKEN");
    const json = await fetchJson<GitHubSearchResponse>(url.toString(), {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    return (json.items ?? []).map((repo) =>
      makeSignal({
        source: "github",
        externalId: repo.id,
        title: repo.full_name ?? repo.name,
        description: repo.description,
        url: repo.html_url,
        author: repo.owner?.login,
        publishedAt: repo.created_at,
        topics: [repo.language, ...(repo.topics ?? []), repo.license?.spdx_id],
        metrics: {
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          issues: repo.open_issues_count,
          language: repo.language ?? null,
          pushedAt: repo.pushed_at ?? null,
          license: repo.license?.spdx_id ?? null,
        },
        raw: repo,
      }),
    );
  },
};

function resolveDateTokens(query: string) {
  return query
    .replaceAll("DATE_14_DAYS_AGO", daysAgo(14))
    .replaceAll("DATE_30_DAYS_AGO", daysAgo(30))
    .replaceAll("DATE_90_DAYS_AGO", daysAgo(90));
}

function daysAgo(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}
