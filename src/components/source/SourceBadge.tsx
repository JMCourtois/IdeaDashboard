import type { SourceId } from "@/lib/types";
import { cn, sourceLabel, sourceTone } from "@/lib/utils";

export function SourceBadge({ source }: { source: SourceId }) {
  return (
    <span className={cn("inline-flex h-6 items-center rounded-md border px-2 text-xs font-medium", sourceTone(source))}>
      {sourceLabel(source)}
    </span>
  );
}

