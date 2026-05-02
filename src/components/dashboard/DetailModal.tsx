"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Info, X } from "lucide-react";
import type { OpportunityDetail } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { SourceBadge } from "@/components/source/SourceBadge";

export function DetailModal({
  detail,
  label = "Details",
  className,
}: {
  detail: OpportunityDetail;
  label?: string;
  className?: string;
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex h-8 items-center justify-center gap-2 rounded-md border hairline px-3 text-xs font-medium text-muted transition hover-panel hover:text-main",
            className,
          )}
        >
          <Info className="h-3.5 w-3.5" />
          {label}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out" />
        <Dialog.Content className="panel fixed left-1/2 top-1/2 z-50 max-h-[88vh] w-[calc(100vw-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md border hairline shadow-2xl">
          <div className="flex items-start justify-between gap-4 border-b hairline px-5 py-4">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.08em] text-accent">{detail.kind.replace("-", " ")}</p>
              <Dialog.Title className="mt-2 text-xl font-semibold text-main">{detail.title}</Dialog.Title>
              {detail.subtitle ? (
                <Dialog.Description className="mt-2 text-sm leading-6 text-muted">{detail.subtitle}</Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close details"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-md border hairline text-muted transition hover-panel hover:text-main"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="max-h-[calc(88vh-104px)] overflow-y-auto px-5 py-5">
            <div className="grid gap-3 md:grid-cols-3">
              {detail.lenses.map((lens) => (
                <div key={lens.label} className="rounded-md border hairline panel-muted p-3">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-muted">{lens.label}</p>
                  <p className="mt-2 text-sm font-semibold text-main">{lens.value}</p>
                  <p className="mt-2 text-xs leading-5 text-muted">{lens.description}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <DetailBlock title="What this means" body={detail.meaning} />
              <DetailBlock title="Why it matters" body={detail.whyItMatters} />
              <DetailBlock title="Score logic" body={detail.scoreExplanation} />
              <DetailBlock title="Next action" body={detail.nextAction} />
            </div>

            <div className="mt-5 rounded-md border hairline panel-muted p-4">
              <p className="text-xs uppercase tracking-[0.08em] text-muted">Caveats</p>
              <ul className="mt-3 space-y-2">
                {detail.caveats.map((caveat) => (
                  <li key={caveat} className="text-sm leading-6 text-soft">
                    {caveat}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {detail.sources.map((source) => (
                <SourceBadge key={source} source={source} />
              ))}
            </div>

            <div className="mt-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-main">Evidence links</h3>
                <span className="text-xs text-muted">{detail.evidence.length} items</span>
              </div>
              {detail.evidence.length === 0 ? (
                <div className="rounded-md border border-dashed hairline-strong panel-muted p-4 text-sm text-muted">
                  No direct evidence links yet. Run targeted queries for this theme to make the detail view more useful.
                </div>
              ) : (
                <div className="space-y-2">
                  {detail.evidence.map((item) => (
                    <a
                      key={item.id}
                      href={item.url ?? "#"}
                      target={item.url ? "_blank" : undefined}
                      rel={item.url ? "noreferrer" : undefined}
                      className={cn(
                        "block rounded-md border hairline panel-muted p-3 transition hover-panel",
                        !item.url && "pointer-events-none",
                      )}
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <SourceBadge source={item.source} />
                        <div className="flex items-center gap-2 text-xs text-muted">
                          {item.publishedAt ? <span>{formatDate(item.publishedAt)}</span> : null}
                          {typeof item.score === "number" ? <span className="font-mono text-accent">{item.score}</span> : null}
                          {item.url ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
                        </div>
                      </div>
                      <p className="text-sm font-medium text-main">{item.title}</p>
                      {item.description ? <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{item.description}</p> : null}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DetailBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-md border hairline panel-muted p-4">
      <p className="text-xs uppercase tracking-[0.08em] text-muted">{title}</p>
      <p className="mt-2 text-sm leading-6 text-soft">{body}</p>
    </div>
  );
}
