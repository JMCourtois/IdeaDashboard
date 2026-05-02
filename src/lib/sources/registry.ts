import type { QueryPreset, SourceAdapter, SourceId } from "@/lib/types";
import { githubAdapter } from "@/lib/sources/github";
import { hackerNewsAdapter } from "@/lib/sources/hacker-news";
import { hnAlgoliaAdapter } from "@/lib/sources/hn-algolia";
import { productHuntAdapter } from "@/lib/sources/product-hunt";
import { ycAdapter } from "@/lib/sources/yc";
import { youtubeAdapter } from "@/lib/sources/youtube";

export const sourceAdapters = [
  productHuntAdapter,
  ycAdapter,
  hackerNewsAdapter,
  hnAlgoliaAdapter,
  githubAdapter,
  youtubeAdapter,
] satisfies SourceAdapter[];

export const sourceIds = sourceAdapters.map((adapter) => adapter.id);

export function getSourceAdapter(source: SourceId) {
  const adapter = sourceAdapters.find((candidate) => candidate.id === source);

  if (!adapter) {
    throw new Error(`Unknown source: ${source}`);
  }

  return adapter;
}

export function getQueryPreset(source: SourceId, queryKey: string): QueryPreset {
  const adapter = getSourceAdapter(source);
  const query = adapter.defaultQueries.find((candidate) => candidate.key === queryKey);

  if (!query) {
    throw new Error(`Unknown query "${queryKey}" for ${adapter.label}.`);
  }

  return query;
}

export function getSourceStatus(adapter: SourceAdapter) {
  const missingEnv = (adapter.requiredEnv ?? []).filter((key) => !process.env[key]);

  return {
    missingEnv,
    runnable: missingEnv.length === 0,
  };
}

export function routeForSource(source: SourceId) {
  return getSourceAdapter(source).route;
}

