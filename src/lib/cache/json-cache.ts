import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { NormalizedSignal, SourceCache, SourceId, SourceRun } from "@/lib/types";
import { normalizedSignalSchema, sourceCacheSchema } from "@/lib/types";

const EMPTY_CACHE_VERSION = 1;

export function getCacheDir() {
  return process.env.SIGNAL_RADAR_CACHE_DIR ?? join(process.cwd(), "data", "cache");
}

function sourcePath(source: SourceId) {
  return join(getCacheDir(), `${source}.json`);
}

async function ensureParent(path: string) {
  await mkdir(dirname(path), { recursive: true });
}

async function atomicWriteJson(path: string, value: unknown) {
  await ensureParent(path);
  const tempPath = `${path}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(tempPath, path);
}

export function createEmptyCache(source: SourceId): SourceCache {
  void EMPTY_CACHE_VERSION;

  return {
    source,
    updatedAt: new Date(0).toISOString(),
    items: [],
    runs: [],
  };
}

export async function readSourceCache(source: SourceId): Promise<SourceCache> {
  try {
    const raw = await readFile(sourcePath(source), "utf8");
    return sourceCacheSchema.parse(JSON.parse(raw));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return createEmptyCache(source);
    }

    throw error;
  }
}

export async function writeSourceCache(cache: SourceCache) {
  const parsed = sourceCacheSchema.parse(cache);
  await atomicWriteJson(sourcePath(parsed.source), parsed);
}

export async function upsertSignals(source: SourceId, incoming: NormalizedSignal[], run: SourceRun) {
  const cache = await readSourceCache(source);
  const byKey = new Map(cache.items.map((item) => [`${item.source}:${item.externalId}`, item]));

  for (const signal of incoming) {
    const parsed = normalizedSignalSchema.parse(signal);
    byKey.set(`${parsed.source}:${parsed.externalId}`, {
      ...byKey.get(`${parsed.source}:${parsed.externalId}`),
      ...parsed,
      metrics: {
        ...(byKey.get(`${parsed.source}:${parsed.externalId}`)?.metrics ?? {}),
        ...parsed.metrics,
      },
    });
  }

  const nextCache: SourceCache = {
    source,
    updatedAt: run.finishedAt,
    items: [...byKey.values()].sort(compareSignals),
    runs: [run, ...cache.runs].slice(0, 40),
  };

  await writeSourceCache(nextCache);
  return nextCache;
}

export async function recordSourceRun(source: SourceId, run: SourceRun) {
  const cache = await readSourceCache(source);
  await writeSourceCache({
    ...cache,
    updatedAt: run.finishedAt,
    runs: [run, ...cache.runs].slice(0, 40),
  });
}

export async function readAllCaches(sources: SourceId[]) {
  return Promise.all(sources.map((source) => readSourceCache(source)));
}

export async function readAllSignals(sources: SourceId[]) {
  const caches = await readAllCaches(sources);
  return caches.flatMap((cache) => cache.items);
}

export function getLastSuccessfulRun(cache: SourceCache) {
  return cache.runs.find((run) => run.status === "success");
}

function compareSignals(a: NormalizedSignal, b: NormalizedSignal) {
  const aDate = a.publishedAt ?? a.capturedAt;
  const bDate = b.publishedAt ?? b.capturedAt;
  return new Date(bDate).getTime() - new Date(aDate).getTime();
}
