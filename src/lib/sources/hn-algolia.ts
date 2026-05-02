import type { QueryPreset, SourceAdapter } from "@/lib/types";
import { fetchJson, makeSignal } from "@/lib/sources/helpers";

type HnAlgoliaHit = {
  objectID: string;
  title?: string;
  story_title?: string;
  url?: string;
  story_url?: string;
  author?: string;
  created_at?: string;
  points?: number;
  num_comments?: number;
  _tags?: string[];
};

type HnAlgoliaResponse = {
  hits?: HnAlgoliaHit[];
};

const queries: QueryPreset[] = [
  {
    key: "ai-agents",
    label: "AI agents",
    description: "Recent HN stories around agent workflows.",
    params: { query: "ai agents" },
    intentTags: ["demand", "agents"],
    ideaTargets: ["ai-automation-business", "bidintel-ai"],
  },
  {
    key: "vertical-saas",
    label: "Vertical SaaS",
    description: "Specialized software markets and niche operations.",
    params: { query: "vertical SaaS" },
    intentTags: ["demand", "vertical-saas"],
    ideaTargets: ["bidintel-ai"],
  },
  {
    key: "automation",
    label: "Automation pain",
    description: "Workflow and business automation discussion.",
    params: { query: "automation" },
    intentTags: ["demand", "workflow-automation"],
    ideaTargets: ["ai-automation-business"],
  },
  {
    key: "open-source",
    label: "Open source products",
    description: "Open-source launch and monetization signals.",
    params: { query: "open source" },
    intentTags: ["supply", "open-source"],
    ideaTargets: ["ai-automation-business"],
  },
  {
    key: "rfp-proposals",
    label: "RFP and proposals",
    description: "HN discussion around RFPs, proposal work, and procurement documents.",
    params: { query: "RFP proposal procurement questionnaire" },
    intentTags: ["demand", "rfp", "proposal-management"],
    ideaTargets: ["bidintel-ai"],
  },
  {
    key: "security-questionnaires",
    label: "Security questionnaires",
    description: "Security questionnaire and compliance workflow pain signals.",
    params: { query: "security questionnaire compliance vendor assessment" },
    intentTags: ["demand", "security", "compliance"],
    ideaTargets: ["bidintel-ai"],
  },
  {
    key: "restaurant-menu-ai",
    label: "Restaurant AI menus",
    description: "Restaurant menu, QR menu, allergen, and hospitality AI signals.",
    params: { query: "restaurant menu QR allergen AI" },
    intentTags: ["demand", "restaurant", "menu"],
    ideaTargets: ["ai-menu-concierge"],
  },
];

export const hnAlgoliaAdapter: SourceAdapter = {
  id: "hn-algolia",
  label: "HN Algolia",
  description: "Searchable Hacker News trend and pain keyword feed.",
  route: "/hacker-news",
  defaultQueries: queries,
  async run(query) {
    const url = new URL("https://hn.algolia.com/api/v1/search_by_date");
    url.searchParams.set("query", String(query.params.query ?? "ai agents"));
    url.searchParams.set("tags", "story");
    url.searchParams.set("hitsPerPage", "50");

    const json = await fetchJson<HnAlgoliaResponse>(url.toString());

    return (json.hits ?? []).map((hit) =>
      makeSignal({
        source: "hn-algolia",
        externalId: hit.objectID,
        title: hit.title ?? hit.story_title,
        url: hit.url ?? hit.story_url ?? `https://news.ycombinator.com/item?id=${hit.objectID}`,
        author: hit.author,
        publishedAt: hit.created_at,
        topics: [query.label, ...(hit._tags ?? [])],
        metrics: {
          points: hit.points,
          comments: hit.num_comments,
        },
        raw: hit,
      }),
    );
  },
};
