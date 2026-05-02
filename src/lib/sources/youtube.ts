import type { QueryPreset, SourceAdapter } from "@/lib/types";
import { envHeader, fetchJson, makeSignal } from "@/lib/sources/helpers";
import { isBusinessRelevantSignal } from "@/lib/ideas/relevance";

type YouTubeVideosResponse = {
  items?: Array<{
    id?: string;
    snippet?: {
      title?: string;
      description?: string;
      channelTitle?: string;
      channelId?: string;
      publishedAt?: string;
      tags?: string[];
      categoryId?: string;
      thumbnails?: Record<string, { url?: string; width?: number; height?: number }>;
    };
    statistics?: {
      viewCount?: string;
      likeCount?: string;
      commentCount?: string;
    };
  }>;
};

type YouTubeSearchResponse = {
  items?: Array<{ id?: { videoId?: string } }>;
};

type YouTubeThumbnails = Record<string, { url?: string; width?: number; height?: number }>;

const queries: QueryPreset[] = [
  {
    key: "rfp-automation",
    label: "RFP automation videos",
    description: "Creator demand around RFP, proposal, and procurement automation.",
    params: { mode: "search", query: "RFP automation proposal management AI" },
    intentTags: ["demand", "rfp", "proposal-management"],
    ideaTargets: ["bidintel-ai"],
  },
  {
    key: "security-questionnaire",
    label: "Security questionnaire videos",
    description: "Demand around security questionnaires, vendor assessments, and compliance workflows.",
    params: { mode: "search", query: "security questionnaire automation AI compliance" },
    intentTags: ["demand", "security", "compliance"],
    ideaTargets: ["bidintel-ai"],
  },
  {
    key: "small-business-automation",
    label: "Small business AI automation",
    description: "Demand around practical AI workflow automation for small businesses.",
    params: { mode: "search", query: "AI workflow automation for small business" },
    intentTags: ["demand", "workflow-automation"],
    ideaTargets: ["ai-automation-business"],
  },
  {
    key: "automation-agency",
    label: "Automation agency videos",
    description: "Demand and positioning around AI automation agencies and implementation services.",
    params: { mode: "search", query: "business process automation AI agency" },
    intentTags: ["demand", "agency", "workflow-automation"],
    ideaTargets: ["ai-automation-business"],
  },
  {
    key: "restaurant-ai-menu",
    label: "Restaurant AI menu videos",
    description: "Demand around QR menus, restaurant AI, multilingual menus, and allergen support.",
    params: { mode: "search", query: "AI restaurant menu QR allergen multilingual" },
    intentTags: ["demand", "restaurant", "menu"],
    ideaTargets: ["ai-menu-concierge"],
  },
  {
    key: "restaurant-upsell-tech",
    label: "Restaurant upsell tech",
    description: "Demand around menu technology, restaurant upsell, and hospitality revenue tools.",
    params: { mode: "search", query: "restaurant upsell menu technology" },
    intentTags: ["demand", "restaurant", "menu"],
    ideaTargets: ["ai-menu-concierge"],
  },
];

export const youtubeAdapter: SourceAdapter = {
  id: "youtube",
  label: "YouTube Trend Radar",
  description: "Creator momentum, views, and market education signals.",
  route: "/youtube",
  requiredEnv: ["YOUTUBE_API_KEY"],
  defaultQueries: queries,
  async run(query) {
    const key = envHeader("YOUTUBE_API_KEY");

    if (!key) {
      throw new Error("YOUTUBE_API_KEY is required for YouTube queries.");
    }

    const ids = await searchVideoIds(String(query.params.query ?? "AI workflow automation for small business"), key);
    return fetchVideoDetails(ids, key, [query.label]);
  },
};

async function searchVideoIds(query: string, key: string) {
  const publishedAfter = new Date();
  publishedAfter.setUTCDate(publishedAfter.getUTCDate() - 14);

  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("order", "date");
  url.searchParams.set("maxResults", "20");
  url.searchParams.set("q", query);
  url.searchParams.set("publishedAfter", publishedAfter.toISOString());
  url.searchParams.set("key", key);

  const json = await fetchJson<YouTubeSearchResponse>(url.toString());
  return (json.items ?? []).map((item) => item.id?.videoId).filter((id): id is string => Boolean(id));
}

async function fetchVideoDetails(ids: string[], key: string, topics: string[]) {
  if (ids.length === 0) return [];

  const url = new URL("https://www.googleapis.com/youtube/v3/videos");
  url.searchParams.set("part", "snippet,statistics");
  url.searchParams.set("id", ids.join(","));
  url.searchParams.set("key", key);

  const json = await fetchJson<YouTubeVideosResponse>(url.toString());
  return normalizeVideos(json, topics);
}

function normalizeVideos(json: YouTubeVideosResponse, topics: string[]) {
  return (json.items ?? [])
    .map((video) =>
      makeSignal({
        source: "youtube",
        externalId: video.id ?? crypto.randomUUID(),
        title: video.snippet?.title,
        description: video.snippet?.description,
        url: video.id ? `https://www.youtube.com/watch?v=${video.id}` : undefined,
        author: video.snippet?.channelTitle,
        publishedAt: video.snippet?.publishedAt,
        topics: [
          ...topics,
          video.snippet?.channelTitle,
          video.snippet?.categoryId ? `youtube-category-${video.snippet.categoryId}` : undefined,
          ...(video.snippet?.tags ?? []),
        ].filter((topic): topic is string => Boolean(topic)),
        metrics: {
          views: numberStat(video.statistics?.viewCount),
          likes: numberStat(video.statistics?.likeCount),
          comments: numberStat(video.statistics?.commentCount),
          categoryId: video.snippet?.categoryId ?? null,
          channelTitle: video.snippet?.channelTitle ?? null,
          channelId: video.snippet?.channelId ?? null,
          thumbnail: bestThumbnail(video.snippet?.thumbnails) ?? null,
        },
        raw: video,
      }),
    )
    .filter((signal) => isBusinessRelevantSignal(signal).isRelevant);
}

function numberStat(value: string | undefined) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function bestThumbnail(thumbnails: YouTubeThumbnails | undefined) {
  if (!thumbnails || typeof thumbnails !== "object") return undefined;

  const preferred = ["maxres", "standard", "high", "medium", "default"];
  for (const key of preferred) {
    const thumbnail = (thumbnails as Record<string, { url?: string }>)[key];
    if (thumbnail?.url) return thumbnail.url;
  }

  return Object.values(thumbnails as Record<string, { url?: string }>).find((thumbnail) => thumbnail.url)?.url;
}
