import type { QueryPreset, SourceAdapter } from "@/lib/types";
import { envHeader, makeSignal } from "@/lib/sources/helpers";

type ProductHuntResponse = {
  data?: {
    posts?: {
      edges?: Array<{
        node?: {
          id?: string;
          name?: string;
          slug?: string;
          tagline?: string;
          description?: string;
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
          makers?: ProductHuntUser[];
          topics?: { edges?: Array<{ node?: { id?: string; name?: string; slug?: string; followersCount?: number } }> };
          comments?: {
            edges?: Array<{
              node?: {
                id?: string;
                body?: string;
                createdAt?: string;
                url?: string;
                votesCount?: number;
                user?: ProductHuntUser;
              };
            }>;
          };
          user?: ProductHuntUser;
        };
      }>;
    };
  };
  errors?: Array<{ message?: string }>;
};

type ProductHuntMedia = {
  type?: string;
  url?: string;
  videoUrl?: string | null;
};

type ProductHuntUser = {
  id?: string;
  name?: string;
  username?: string;
  headline?: string | null;
  url?: string;
  profileImage?: string;
};

const endpoint = "https://api.producthunt.com/v2/api/graphql";

const latestPosts: QueryPreset = {
  key: "latest-posts",
  label: "Latest product launches",
  description: "Newest Product Hunt launches with vote and comment activity.",
  params: { first: 12 },
};

export const productHuntAdapter: SourceAdapter = {
  id: "product-hunt",
  label: "Product Hunt",
  description: "New products, launch copy, votes, and founder discussion.",
  route: "/product-launches",
  requiredEnv: ["PRODUCT_HUNT_TOKEN"],
  defaultQueries: [latestPosts],
  async run(query) {
    const token = envHeader("PRODUCT_HUNT_TOKEN");

    if (!token) {
      throw new Error("PRODUCT_HUNT_TOKEN is required for Product Hunt queries.");
    }

    const first = Number(query.params.first ?? 12);
    const graphql = `
      query LatestPosts($first: Int!) {
        posts(first: $first, order: NEWEST) {
          edges {
            node {
              id
              name
              slug
              tagline
              description
              url
              website
              votesCount
              commentsCount
              reviewsCount
              reviewsRating
              dailyRank
              weeklyRank
              monthlyRank
              yearlyRank
              createdAt
              featuredAt
              scheduledAt
              thumbnail { type url videoUrl }
              media { type url videoUrl }
              productLinks { type url }
              makers { id name username headline url profileImage }
              user { id name username headline url profileImage }
              topics(first: 4) { edges { node { id name slug followersCount } } }
              comments(first: 1) {
                edges {
                  node {
                    id
                    body
                    createdAt
                    url
                    votesCount
                    user { name username url profileImage }
                  }
                }
              }
            }
          }
        }
      }
    `;

    const payload = await fetch(endpoint, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query: graphql, variables: { first } }),
    });

    if (!payload.ok) {
      throw new Error(`Product Hunt API failed with ${payload.status}.`);
    }

    const json = (await payload.json()) as ProductHuntResponse;

    if (json.errors?.length) {
      throw new Error(json.errors.map((error) => error.message).join("; "));
    }

    return (json.data?.posts?.edges ?? [])
      .map((edge) => edge.node)
      .filter(Boolean)
      .map((post) =>
        makeSignal({
          source: "product-hunt",
          externalId: post?.id ?? post?.url ?? post?.name ?? crypto.randomUUID(),
          title: post?.name,
          description: post?.tagline ?? post?.description,
          url: post?.url,
          author: post?.user?.name ?? post?.user?.username,
          publishedAt: post?.createdAt,
          topics: [
            ...(post?.topics?.edges?.map((topic) => topic.node?.name) ?? []),
            ...(post?.makers?.map((maker) => maker.headline).filter(Boolean) ?? []),
          ],
          metrics: {
            votes: post?.votesCount,
            comments: post?.commentsCount,
            reviews: post?.reviewsCount,
            rating: post?.reviewsRating,
            dailyRank: post?.dailyRank,
            weeklyRank: post?.weeklyRank,
            mediaCount: post?.media?.length,
            makerCount: post?.makers?.length,
          },
          raw: post,
        }),
      );
  },
};
