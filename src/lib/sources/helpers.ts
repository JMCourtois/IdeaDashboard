import type { NormalizedSignal, SourceId } from "@/lib/types";
import { compactText, extractTopics, stableSignalId, toIsoDate } from "@/lib/utils";

export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`${url} failed with ${res.status}${body ? `: ${body.slice(0, 160)}` : ""}`);
  }

  return res.json() as Promise<T>;
}

export function makeSignal(input: {
  source: SourceId;
  externalId: string | number;
  title: unknown;
  description?: unknown;
  url?: unknown;
  author?: unknown;
  publishedAt?: unknown;
  topics?: unknown[];
  metrics?: Record<string, number | string | null | undefined>;
  raw: unknown;
}): NormalizedSignal {
  const source = input.source;
  const externalId = compactText(input.externalId);
  const title = compactText(input.title, "Untitled signal");
  const description = compactText(input.description);
  const url = typeof input.url === "string" && input.url.startsWith("http") ? input.url : undefined;
  const author = compactText(input.author);
  const topicParts = [title, description, ...(input.topics ?? [])];

  return {
    id: stableSignalId(source, externalId),
    source,
    externalId,
    title,
    description: description || undefined,
    url,
    author: author || undefined,
    publishedAt: toIsoDate(input.publishedAt),
    capturedAt: new Date().toISOString(),
    topics: extractTopics(...topicParts),
    metrics: Object.fromEntries(
      Object.entries(input.metrics ?? {}).map(([key, value]) => [key, value ?? null]),
    ),
    raw: input.raw,
  };
}

export function getRequiredNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function envHeader(name: string) {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

