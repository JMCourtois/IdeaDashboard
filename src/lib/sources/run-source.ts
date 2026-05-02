import type { RunSourceResult, SourceId, SourceRun } from "@/lib/types";
import { recordSourceRun, upsertSignals } from "@/lib/cache/json-cache";
import { getQueryPreset, getSourceAdapter } from "@/lib/sources/registry";

export async function runAndCacheSource(source: SourceId, queryKey: string): Promise<RunSourceResult> {
  const adapter = getSourceAdapter(source);
  const query = getQueryPreset(source, queryKey);
  const startedAt = new Date().toISOString();

  try {
    const signals = await adapter.run(query);
    const finishedAt = new Date().toISOString();
    const run: SourceRun = {
      id: `${source}:${query.key}:${Date.now()}`,
      source,
      queryKey: query.key,
      queryLabel: query.label,
      status: "success",
      startedAt,
      finishedAt,
      itemCount: signals.length,
    };

    await upsertSignals(source, signals, run);

    return {
      status: "success",
      source,
      itemCount: signals.length,
      message: `${adapter.label} cached ${signals.length} signals.`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown ingestion error.";
    const finishedAt = new Date().toISOString();

    await recordSourceRun(source, {
      id: `${source}:${query.key}:${Date.now()}`,
      source,
      queryKey: query.key,
      queryLabel: query.label,
      status: "error",
      startedAt,
      finishedAt,
      itemCount: 0,
      error: message,
    });

    return {
      status: "error",
      source,
      itemCount: 0,
      message,
    };
  }
}
