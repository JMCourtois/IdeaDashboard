import type { NormalizedSignal } from "@/lib/types";

export type ProductHuntMedia = {
  type?: string;
  url?: string;
  videoUrl?: string | null;
};

export type ProductHuntPerson = {
  id?: string;
  name?: string;
  username?: string;
  headline?: string | null;
  url?: string;
  profileImage?: string;
};

export type ProductHuntRawPost = {
  id?: string;
  name?: string;
  slug?: string;
  tagline?: string;
  description?: string | null;
  url?: string;
  website?: string;
  votesCount?: number;
  commentsCount?: number;
  reviewsCount?: number;
  reviewsRating?: number;
  dailyRank?: number | null;
  weeklyRank?: number | null;
  monthlyRank?: number | null;
  yearlyRank?: number | null;
  createdAt?: string;
  featuredAt?: string | null;
  scheduledAt?: string | null;
  thumbnail?: ProductHuntMedia | null;
  media?: ProductHuntMedia[];
  productLinks?: Array<{ type?: string; url?: string }>;
  makers?: ProductHuntPerson[];
  user?: ProductHuntPerson;
  topics?: {
    edges?: Array<{
      node?: {
        id?: string;
        name?: string;
        slug?: string;
        followersCount?: number;
      };
    }>;
  };
  comments?: {
    edges?: Array<{
      node?: {
        id?: string;
        body?: string;
        createdAt?: string;
        url?: string;
        votesCount?: number;
        user?: ProductHuntPerson;
      };
    }>;
  };
};

export function productHuntPost(item: NormalizedSignal): ProductHuntRawPost {
  return typeof item.raw === "object" && item.raw ? (item.raw as ProductHuntRawPost) : {};
}

export function productImageUrl(post: ProductHuntRawPost) {
  return post.thumbnail?.url ?? post.media?.find((media) => media.type !== "video" && media.url)?.url ?? undefined;
}

export function productMedia(post: ProductHuntRawPost) {
  const media = [post.thumbnail, ...(post.media ?? [])].filter((item): item is ProductHuntMedia => Boolean(item?.url));
  return [...new Map(media.map((item) => [item.url, item])).values()];
}

export function productTopics(post: ProductHuntRawPost) {
  return (post.topics?.edges ?? []).map((edge) => edge.node).filter(Boolean);
}

export function productComments(post: ProductHuntRawPost) {
  return (post.comments?.edges ?? []).map((edge) => edge.node).filter(Boolean);
}

