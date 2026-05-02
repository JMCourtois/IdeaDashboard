import type { QueryPreset, SourceAdapter } from "@/lib/types";
import { fetchJson, makeSignal } from "@/lib/sources/helpers";

type YcCompany = Record<string, unknown> & {
  id?: string | number;
  name?: string;
  slug?: string;
  one_liner?: string;
  long_description?: string;
  website?: string;
  url?: string;
  batch?: string;
  status?: string;
  team_size?: number;
  tags?: string[];
  industries?: string[];
  industry?: string;
  regions?: string[];
  isHiring?: boolean;
};

const endpoints = {
  all: "https://yc-oss.github.io/api/companies/all.json",
  top: "https://yc-oss.github.io/api/companies/top.json",
  hiring: "https://yc-oss.github.io/api/companies/hiring.json",
};

const queries: QueryPreset[] = [
  {
    key: "top",
    label: "Top YC companies",
    description: "YC companies marked as top companies by the public JSON feed.",
    params: { endpoint: "top" },
  },
  {
    key: "hiring",
    label: "Hiring YC companies",
    description: "Hiring activity as a traction and budget signal.",
    params: { endpoint: "hiring" },
  },
  {
    key: "all",
    label: "All YC companies",
    description: "Broad market map from the public YC JSON feed.",
    params: { endpoint: "all" },
  },
];

export const ycAdapter: SourceAdapter = {
  id: "yc",
  label: "YC Startup Directory",
  description: "Company, market, batch, and hiring signals from yc-oss JSON.",
  route: "/yc",
  defaultQueries: queries,
  async run(query) {
    const endpointKey = String(query.params.endpoint ?? "top") as keyof typeof endpoints;
    const companies = await fetchJson<YcCompany[]>(endpoints[endpointKey] ?? endpoints.top);

    return companies.slice(0, 120).map((company) =>
      makeSignal({
        source: "yc",
        externalId: company.id ?? company.slug ?? company.website ?? company.name ?? crypto.randomUUID(),
        title: company.name,
        description: company.one_liner ?? company.long_description,
        url: typeof company.website === "string" ? company.website : typeof company.url === "string" ? company.url : undefined,
        publishedAt: undefined,
        topics: [
          company.batch,
          company.status,
          company.industry,
          ...(Array.isArray(company.industries) ? company.industries : []),
          ...(Array.isArray(company.tags) ? company.tags : []),
          ...(Array.isArray(company.regions) ? company.regions : []),
        ],
        metrics: {
          teamSize: typeof company.team_size === "number" ? company.team_size : null,
          hiring: company.isHiring ? 1 : 0,
        },
        raw: company,
      }),
    );
  },
};

