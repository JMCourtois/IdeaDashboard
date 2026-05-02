"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { compactChartLabel, type ChartDatum } from "@/lib/dashboard/charts";
import type { OpportunityDetail } from "@/lib/types";
import { DetailModal } from "@/components/dashboard/DetailModal";

export function ChartCard({
  title,
  description,
  detail,
  children,
}: {
  title: string;
  description?: string;
  detail?: OpportunityDetail;
  children: ReactNode;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ready = useChartFrameReady(frameRef);

  return (
    <section className="panel rounded-md border hairline p-4" aria-label={title}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-main">{title}</h2>
          {description ? <p className="mt-1 text-xs leading-5 text-muted">{description}</p> : null}
        </div>
        {detail ? <DetailModal detail={detail} /> : null}
      </div>
      <div ref={frameRef} className="h-72 min-h-0 min-w-0 overflow-hidden">
        {ready ? children : <EmptyChart message="Preparing chart" />}
      </div>
    </section>
  );
}

export function EvidenceTrendChart({ data }: { data: ChartDatum[] }) {
  if (isEmpty(data, "signals")) return <EmptyChart message="No recent evidence yet" />;

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
      <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
        <defs>
          <linearGradient id="signalsGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.38} />
            <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} tickFormatter={(value) => compactChartLabel(value, 14)} />
        <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
        <Tooltip content={<ChartTooltip />} />
        <Area type="monotone" dataKey="signals" stroke="var(--chart-2)" fill="url(#signalsGradient)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function OpportunityScoreBars({ data }: { data: ChartDatum[] }) {
  if (isEmpty(data, "score")) return <EmptyChart message="No opportunity scores yet" />;

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 18, bottom: 0, left: 42 }}>
        <CartesianGrid stroke="var(--chart-grid)" horizontal={false} />
        <XAxis type="number" domain={[0, 10]} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
        <YAxis type="category" dataKey="name" width={96} tick={{ fill: "var(--text-muted)", fontSize: 11 }} tickFormatter={(value) => compactChartLabel(value, 16)} />
        <Tooltip content={<ChartTooltip />} />
        <Bar dataKey="score" radius={[0, 4, 4, 0]} fill="var(--chart-3)" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DemandSupplyBars({ data }: { data: ChartDatum[] }) {
  if (isEmpty(data, "demand") && isEmpty(data, "supply")) return <EmptyChart message="No demand/supply rows yet" />;

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
      <BarChart data={data} margin={{ top: 6, right: 12, bottom: 42, left: 0 }}>
        <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} tickFormatter={(value) => compactChartLabel(value, 14)} angle={-24} textAnchor="end" height={58} />
        <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
        <Tooltip content={<ChartTooltip />} />
        <Legend wrapperStyle={{ color: "var(--text-muted)", fontSize: 12 }} />
        <Bar dataKey="demand" radius={[4, 4, 0, 0]} fill="var(--chart-2)" />
        <Bar dataKey="supply" radius={[4, 4, 0, 0]} fill="var(--chart-4)" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function EvidenceCoverageBars({ data }: { data: ChartDatum[] }) {
  if (isEmpty(data, "youtube") && isEmpty(data, "hackerNews") && isEmpty(data, "github") && isEmpty(data, "productHunt") && isEmpty(data, "yc")) {
    return <EmptyChart message="No thesis evidence yet" />;
  }

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
      <BarChart data={data} margin={{ top: 6, right: 12, bottom: 16, left: 0 }}>
        <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} tickFormatter={(value) => compactChartLabel(value, 14)} />
        <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
        <Tooltip content={<ChartTooltip />} />
        <Legend wrapperStyle={{ color: "var(--text-muted)", fontSize: 12 }} />
        <Bar dataKey="youtube" name="YouTube" stackId="evidence" fill="var(--chart-5)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="hackerNews" name="HN" stackId="evidence" fill="var(--chart-4)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="github" name="GitHub" stackId="evidence" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="productHunt" name="Product Hunt" stackId="evidence" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="yc" name="YC" stackId="evidence" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TopicScoreBars({ data }: { data: ChartDatum[] }) {
  if (isEmpty(data, "score")) return <EmptyChart message="No topic scores yet" />;

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 18, bottom: 0, left: 52 }}>
        <CartesianGrid stroke="var(--chart-grid)" horizontal={false} />
        <XAxis type="number" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
        <YAxis type="category" dataKey="name" width={116} tick={{ fill: "var(--text-muted)", fontSize: 11 }} tickFormatter={(value) => compactChartLabel(value, 18)} />
        <Tooltip content={<ChartTooltip />} />
        <Bar dataKey="score" radius={[0, 4, 4, 0]} fill="var(--chart-1)" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function EvidenceBySourceBars({ data }: { data: ChartDatum[] }) {
  if (isEmpty(data, "evidence")) return <EmptyChart message="No evidence rows yet" />;

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
      <BarChart data={data} margin={{ top: 6, right: 12, bottom: 32, left: 0 }}>
        <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} tickFormatter={(value) => compactChartLabel(value, 14)} angle={-20} textAnchor="end" height={48} />
        <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
        <Tooltip content={<ChartTooltip />} />
        <Bar dataKey="evidence" radius={[4, 4, 0, 0]} fill="var(--chart-5)" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function FreshnessBars({ data }: { data: ChartDatum[] }) {
  if (isEmpty(data, "value")) return <EmptyChart message="No freshness data yet" />;

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
      <BarChart data={data} margin={{ top: 6, right: 12, bottom: 16, left: 0 }}>
        <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
        <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
        <Tooltip content={<ChartTooltip />} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="var(--chart-6)" />
      </BarChart>
    </ResponsiveContainer>
  );
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name?: string; value?: number | string; color?: string }>; label?: string }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-md border hairline panel px-3 py-2 shadow-lg">
      <p className="mb-1 text-xs font-semibold text-main">{label}</p>
      <div className="space-y-1">
        {payload.map((item) => (
          <p key={`${item.name}-${item.value}`} className="flex items-center gap-2 text-xs text-muted">
            <span className="h-2 w-2 rounded-full" style={{ background: item.color ?? "var(--accent)" }} />
            {item.name}: <span className="font-mono text-main">{item.value}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="grid h-full place-items-center rounded-md border border-dashed hairline-strong panel-muted px-4 text-center text-sm text-muted">
      {message}
    </div>
  );
}

function isEmpty(data: ChartDatum[], key: string) {
  return data.length === 0 || data.every((item) => Number(item[key] ?? 0) === 0);
}

function useChartFrameReady(ref: RefObject<HTMLDivElement | null>) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const update = () => {
      const rect = node.getBoundingClientRect();
      setReady(rect.width > 0 && rect.height > 0);
    };

    update();

    if (typeof ResizeObserver === "undefined") {
      const frame = window.requestAnimationFrame(update);
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new ResizeObserver(update);
    observer.observe(node);

    return () => observer.disconnect();
  }, [ref]);

  return ready;
}
