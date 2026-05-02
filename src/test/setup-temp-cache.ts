import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

export async function withTempCache<T>(run: (dir: string) => Promise<T>) {
  const dir = await mkdtemp(join(tmpdir(), "signal-cache-"));
  const previous = process.env.SIGNAL_RADAR_CACHE_DIR;

  process.env.SIGNAL_RADAR_CACHE_DIR = dir;

  try {
    return await run(dir);
  } finally {
    if (previous === undefined) {
      delete process.env.SIGNAL_RADAR_CACHE_DIR;
    } else {
      process.env.SIGNAL_RADAR_CACHE_DIR = previous;
    }

    await rm(dir, { force: true, recursive: true });
  }
}
