import type { QueryPreset, SourceAdapter } from "@/lib/types";
import { fetchJson, makeSignal } from "@/lib/sources/helpers";

type HnItem = {
  id: number;
  by?: string;
  descendants?: number;
  score?: number;
  time?: number;
  title?: string;
  type?: string;
  url?: string;
};

const listEndpoint = (list: string) => `https://hacker-news.firebaseio.com/v0/${list}.json`;
const itemEndpoint = (id: number) => `https://hacker-news.firebaseio.com/v0/item/${id}.json`;

const queries: QueryPreset[] = [
  {
    key: "showstories",
    label: "Show HN launches",
    description: "Product launches and demos submitted to Show HN.",
    params: { list: "showstories", limit: 40 },
  },
  {
    key: "topstories",
    label: "Top HN stories",
    description: "Current high-attention discussion across Hacker News.",
    params: { list: "topstories", limit: 40 },
  },
  {
    key: "newstories",
    label: "Newest HN stories",
    description: "Fresh conversations before they become consensus.",
    params: { list: "newstories", limit: 40 },
  },
];

export const hackerNewsAdapter: SourceAdapter = {
  id: "hacker-news",
  label: "Hacker News",
  description: "Early founder, developer, and product discussion.",
  route: "/hacker-news",
  defaultQueries: queries,
  async run(query) {
    const list = String(query.params.list ?? "showstories");
    const limit = Number(query.params.limit ?? 40);
    const ids = await fetchJson<number[]>(listEndpoint(list));
    const items = await Promise.all(
      ids.slice(0, limit).map((id) => fetchJson<HnItem>(itemEndpoint(id)).catch(() => undefined)),
    );

    return items
      .filter((item): item is HnItem => Boolean(item?.id && item.title))
      .map((item) =>
        makeSignal({
          source: "hacker-news",
          externalId: item.id,
          title: item.title,
          url: item.url ?? `https://news.ycombinator.com/item?id=${item.id}`,
          author: item.by,
          publishedAt: item.time,
          topics: [list, item.type],
          metrics: {
            points: item.score,
            comments: item.descendants,
          },
          raw: item,
        }),
      );
  },
};

