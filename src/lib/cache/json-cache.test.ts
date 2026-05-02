import { describe, expect, it } from "vitest";
import { readSourceCache, recordSourceRun, upsertSignals } from "@/lib/cache/json-cache";
import type { NormalizedSignal, SourceRun } from "@/lib/types";
import { withTempCache } from "@/test/setup-temp-cache";

const run: SourceRun = {
  id: "github:test:1",
  source: "github",
  queryKey: "test",
  queryLabel: "Test",
  status: "success",
  startedAt: new Date().toISOString(),
  finishedAt: new Date().toISOString(),
  itemCount: 1,
};

const signal: NormalizedSignal = {
  id: "github:123",
  source: "github",
  externalId: "123",
  title: "Test repo",
  capturedAt: new Date().toISOString(),
  publishedAt: new Date().toISOString(),
  topics: ["testing"],
  metrics: { stars: 10 },
  raw: { ok: true },
};

describe("json-cache", () => {
  it("returns an empty cache before a source file exists", async () => {
    await withTempCache(async () => {
      const cache = await readSourceCache("github");

      expect(cache.items).toEqual([]);
      expect(cache.source).toBe("github");
    });
  });

  it("upserts by source and external id while preserving run history", async () => {
    await withTempCache(async () => {
      await upsertSignals("github", [signal], run);
      await upsertSignals("github", [{ ...signal, title: "Updated repo", metrics: { stars: 20 } }], { ...run, id: "github:test:2" });

      const cache = await readSourceCache("github");

      expect(cache.items).toHaveLength(1);
      expect(cache.items[0].title).toBe("Updated repo");
      expect(cache.items[0].metrics.stars).toBe(20);
      expect(cache.runs).toHaveLength(2);
    });
  });

  it("records failed runs without adding items", async () => {
    await withTempCache(async () => {
      await recordSourceRun("youtube", {
        ...run,
        id: "youtube:test:1",
        source: "youtube",
        status: "error",
        itemCount: 0,
        error: "Missing key",
      });

      const cache = await readSourceCache("youtube");

      expect(cache.items).toHaveLength(0);
      expect(cache.runs[0].status).toBe("error");
      expect(cache.runs[0].error).toBe("Missing key");
    });
  });
});

