import type { NormalizedSignal } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

const metricLabels: Record<string, string> = {
  comments: "Comments",
  forks: "Forks",
  hiring: "Hiring",
  issues: "Issues",
  likes: "Likes",
  points: "Points",
  score: "Score",
  stars: "Stars",
  teamSize: "Team",
  views: "Views",
  votes: "Votes",
};

export function MetricPills({ item, limit = 4 }: { item: NormalizedSignal; limit?: number }) {
  const metrics = Object.entries(item.metrics)
    .filter(([, value]) => typeof value === "number" && value > 0)
    .slice(0, limit);

  if (metrics.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {metrics.map(([key, value]) => (
        <span key={key} className="inline-flex h-6 items-center rounded-md panel-muted px-2 font-mono text-[11px] text-soft">
          {metricLabels[key] ?? key}: {formatNumber(value)}
        </span>
      ))}
    </div>
  );
}

