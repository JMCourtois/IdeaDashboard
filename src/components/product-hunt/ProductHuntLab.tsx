import Image from "next/image";
import type { ReactNode } from "react";
import { ExternalLink, ImageIcon, LinkIcon, MessageSquareText, Sparkles, Star, Trophy, UsersRound } from "lucide-react";
import type { ScoredSignal } from "@/lib/types";
import { MetricPills } from "@/components/source/MetricPills";
import { productComments, productHuntPost, productImageUrl, productMedia, productTopics } from "@/lib/product-hunt/shape";
import { formatDate, formatNumber } from "@/lib/utils";

export function ProductHuntLab({ items }: { items: ScoredSignal[] }) {
  const top = items.slice(0, 12);
  const firstWithMedia = top.find((item) => productMedia(productHuntPost(item)).length > 1);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-md border hairline panel p-5">
          <h2 className="text-lg font-semibold text-main">What this API can expose</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Beyond the launch list, Product Hunt gives us enough context to understand product positioning, maker credibility, visual quality,
            discussion intensity, links, topics, ranks, and review signals.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Capability icon={<ImageIcon />} title="Product imagery" text="Thumbnails and media galleries help us quickly inspect the product, not just its tagline." />
            <Capability icon={<UsersRound />} title="Makers and hunters" text="Maker profiles and submitter metadata can become credibility or founder-discovery signals." />
            <Capability icon={<Trophy />} title="Ranks and traction" text="Daily, weekly, monthly, yearly ranks plus votes, comments, reviews, and ratings support scoring." />
            <Capability icon={<MessageSquareText />} title="Community reaction" text="Recent comments can reveal objections, use cases, praise, and early customer language." />
            <Capability icon={<LinkIcon />} title="Website and links" text="The API separates the Product Hunt page, website URL, and extra product links." />
            <Capability icon={<Sparkles />} title="Topics" text="Topics provide category mapping that can feed clustering, similarity search, and idea generation." />
          </div>
        </div>

        <div className="rounded-md border border-accent-soft bg-accent-soft p-5">
          <h2 className="text-lg font-semibold text-main">How to use this page</h2>
          <div className="mt-4 space-y-3 text-sm leading-6 text-accent">
            <p>Run the Product Hunt query from Product Launches first. This page reads the cached results and lays out richer fields.</p>
            <p>Use it as a schema showcase: image quality, founder info, discussion snippets, topics, links, and traction all become possible ranking inputs.</p>
          </div>
        </div>
      </section>

      {top.length === 0 ? (
        <div className="grid min-h-80 place-items-center rounded-md border border-dashed hairline-strong panel-muted px-6 text-center">
          <div>
            <p className="text-sm font-medium text-soft">No Product Hunt cache yet</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted">Run the Product Hunt query first, then come back here to inspect the richer API fields.</p>
          </div>
        </div>
      ) : (
        <>
          <section className="grid gap-4 xl:grid-cols-3">
            {top.map((item) => (
              <ProductShowcaseCard key={item.id} item={item} />
            ))}
          </section>

          {firstWithMedia ? <MediaGallery item={firstWithMedia} /> : null}
        </>
      )}
    </div>
  );
}

function Capability({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-md border hairline panel-muted p-4">
      <div className="mb-3 grid h-9 w-9 place-items-center rounded-md border hairline panel-muted text-accent [&_svg]:h-4 [&_svg]:w-4">{icon}</div>
      <p className="text-sm font-semibold text-main">{title}</p>
      <p className="mt-1 text-xs leading-5 text-muted">{text}</p>
    </div>
  );
}

function ProductShowcaseCard({ item }: { item: ScoredSignal }) {
  const post = productHuntPost(item);
  const imageUrl = productImageUrl(post);
  const topics = productTopics(post);
  const comments = productComments(post);

  return (
    <article className="overflow-hidden rounded-md border hairline panel">
      <div className="relative aspect-[16/9] panel-muted">
        {imageUrl ? (
          <Image src={imageUrl} alt={`${item.title} Product Hunt thumbnail`} fill sizes="(max-width: 1280px) 100vw, 33vw" className="object-cover" unoptimized />
        ) : (
          <div className="grid h-full place-items-center text-faint">
            <ImageIcon className="h-8 w-8" />
          </div>
        )}
        <div className="absolute left-3 top-3 rounded-md bg-black/65 px-2 py-1 font-mono text-xs text-emerald-100 backdrop-blur">
          Score {Math.round(item.score)}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-base font-semibold text-main">{item.title}</h3>
            <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted">{post.tagline ?? item.description}</p>
          </div>
          {item.url ? (
            <a href={item.url} target="_blank" rel="noreferrer" aria-label={`Open ${item.title}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-md border hairline-strong text-soft transition hover:border-accent-soft hover:text-accent">
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : null}
        </div>

        <div className="mt-4">
          <MetricPills item={item} limit={6} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <MiniStat label="Daily rank" value={post.dailyRank ? `#${post.dailyRank}` : "n/a"} />
          <MiniStat label="Review rating" value={post.reviewsRating ? `${post.reviewsRating}/5` : "n/a"} />
          <MiniStat label="Media" value={formatNumber(productMedia(post).length)} />
          <MiniStat label="Makers" value={formatNumber(post.makers?.length ?? 0)} />
        </div>

        <div className="mt-4 space-y-3">
          <PeopleRow label="Maker" people={post.makers ?? []} />
          <PeopleRow label="Hunter" people={post.user ? [post.user] : []} />
        </div>

        {topics.length ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {topics.slice(0, 5).map((topic, index) => (
              <span key={`${topic?.id ?? topic?.slug ?? topic?.name ?? "topic"}-${index}`} className="rounded-md border hairline px-2 py-1 text-[11px] text-muted">
                {topic?.name}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-4 border-t hairline pt-4">
          <p className="text-xs uppercase tracking-[0.08em] text-muted">Latest comment signal</p>
          {comments[0] ? (
            <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">{comments[0].body}</p>
          ) : (
            <p className="mt-2 text-xs leading-5 text-faint">No comments returned in the cached query.</p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {post.website ? <LinkPill href={post.website} label="Website" /> : null}
          {post.productLinks?.slice(0, 2).map((link) => (link.url ? <LinkPill key={`${link.type}-${link.url}`} href={link.url} label={link.type ?? "Link"} /> : null))}
        </div>
      </div>
    </article>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md panel-muted px-3 py-2">
      <p className="text-muted">{label}</p>
      <p className="mt-1 font-mono text-soft">{value}</p>
    </div>
  );
}

function PeopleRow({ label, people }: { label: string; people: Array<{ name?: string; username?: string; profileImage?: string; headline?: string | null; url?: string }> }) {
  if (!people.length) return null;

  return (
    <div>
      <p className="mb-2 text-xs uppercase tracking-[0.08em] text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {people.slice(0, 4).map((person, index) => (
          <a key={`${person.username ?? person.name ?? "person"}-${index}`} href={person.url ?? "#"} target={person.url ? "_blank" : undefined} rel={person.url ? "noreferrer" : undefined} className="flex min-w-0 items-center gap-2 rounded-md panel-muted px-2 py-1.5">
            {person.profileImage ? <Image src={person.profileImage} alt="" width={22} height={22} className="h-5 w-5 rounded-full object-cover" unoptimized /> : null}
            <span className="max-w-32 truncate text-xs text-soft">{person.name ?? person.username}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

function LinkPill({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex h-7 items-center gap-1.5 rounded-md border hairline px-2 text-xs text-soft transition hover:border-accent-soft hover:text-accent">
      <LinkIcon className="h-3 w-3" />
      {label}
    </a>
  );
}

function MediaGallery({ item }: { item: ScoredSignal }) {
  const post = productHuntPost(item);
  const media = productMedia(post).slice(0, 8);

  return (
    <section className="rounded-md border hairline panel p-5">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-main">Media gallery example</h2>
          <p className="mt-1 text-sm text-muted">{item.title} gives us {media.length} cached visual asset{media.length === 1 ? "" : "s"}.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <Star className="h-4 w-4 text-accent" />
          Featured {formatDate(post.featuredAt ?? post.createdAt)}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {media.map((entry, index) => (
          <div key={`${entry.url}-${index}`} className="overflow-hidden rounded-md border hairline panel-muted">
            <div className="relative aspect-[16/10]">
              <Image src={entry.url!} alt={`${item.title} media`} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" unoptimized />
            </div>
            <div className="flex items-center justify-between px-3 py-2 text-xs">
              <span className="text-muted">{entry.type ?? "image"}</span>
              {entry.videoUrl ? <a className="text-accent" href={entry.videoUrl} target="_blank" rel="noreferrer">Video</a> : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
