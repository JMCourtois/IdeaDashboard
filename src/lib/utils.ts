import { clsx, type ClassValue } from "clsx";
import type { NormalizedSignal, SourceId } from "@/lib/types";

const stopWords = new Set([
  "about",
  "after",
  "again",
  "agent",
  "agents",
  "also",
  "and",
  "are",
  "best",
  "build",
  "can",
  "from",
  "for",
  "how",
  "into",
  "new",
  "now",
  "open",
  "show",
  "that",
  "the",
  "this",
  "tool",
  "tools",
  "use",
  "using",
  "with",
  "your",
]);

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function stableSignalId(source: SourceId, externalId: string) {
  return `${source}:${externalId}`;
}

export function toIsoDate(value: unknown): string | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    const date = value > 10_000_000_000 ? new Date(value) : new Date(value * 1000);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  }

  if (typeof value !== "string" || value.length === 0) {
    return undefined;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function compactText(value: unknown, fallback = "") {
  if (typeof value === "string") {
    return value.replace(/\s+/g, " ").trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return fallback;
}

export function extractTopics(...parts: unknown[]) {
  const text = parts
    .map((part) => {
      if (Array.isArray(part)) return part.join(" ");
      return typeof part === "string" ? part : "";
    })
    .join(" ")
    .toLowerCase();

  const explicit = new Set<string>();
  const phraseMatches = [
    "ai agents",
    "customer support",
    "developer tools",
    "vertical saas",
    "open source",
    "data infrastructure",
    "workflow automation",
    "browser extension",
    "healthcare automation",
    "sales automation",
    "customer success",
    "fintech",
    "productivity",
    "analytics",
    "ecommerce",
    "security",
    "observability",
    "rfp automation",
    "security questionnaire",
    "proposal management",
    "competitive intelligence",
    "business automation",
    "document intake",
    "restaurant menu",
    "qr menu",
    "allergen support",
    "multilingual menu",
  ];

  for (const phrase of phraseMatches) {
    if (text.includes(phrase)) explicit.add(phrase);
  }

  const words = text
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[^a-z0-9+#.]+/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !stopWords.has(word))
    .slice(0, 80);

  for (const word of words) {
    explicit.add(word);
    if (explicit.size >= 10) break;
  }

  return [...explicit].slice(0, 10);
}

export function formatNumber(value: number | string | null | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en", { notation: value >= 100_000 ? "compact" : "standard" }).format(value);
}

export function formatDate(value: string | undefined) {
  if (!value) return "Not dated";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function domainFromUrl(url: string | undefined) {
  if (!url) return undefined;

  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

export function sourceLabel(source: SourceId) {
  const labels: Record<SourceId, string> = {
    "product-hunt": "Product Hunt",
    yc: "YC",
    "hacker-news": "Hacker News",
    "hn-algolia": "HN Algolia",
    github: "GitHub",
    youtube: "YouTube",
  };

  return labels[source];
}

export function sourceTone(source: SourceId) {
  const tones: Record<SourceId, string> = {
    "product-hunt": "source-badge source-badge-product-hunt",
    yc: "source-badge source-badge-yc",
    "hacker-news": "source-badge source-badge-hacker-news",
    "hn-algolia": "source-badge source-badge-hn-algolia",
    github: "source-badge source-badge-github",
    youtube: "source-badge source-badge-youtube",
  };

  return tones[source];
}

export function topByScore(items: NormalizedSignal[], limit = 10) {
  return [...items].sort((a, b) => getMetricValue(b, "score") - getMetricValue(a, "score")).slice(0, limit);
}

export function getMetricValue(item: NormalizedSignal, metric: string) {
  const value = item.metrics[metric];
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}
