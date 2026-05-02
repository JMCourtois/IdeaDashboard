# Startup Signal Radar Context

## Domain Vocabulary

- **Source Adapter**: Server-side module that knows how to run one external API query preset and normalize its response.
- **Query Preset**: A named, user-runnable API query with optional intent metadata. Pages never call external APIs during render.
- **Normalized Signal**: Durable cached item shape shared by every source. It stores title, URL, topics, metrics, raw payload, and capture metadata.
- **Cache Store**: Local JSON persistence under `data/cache/`. It records normalized signals and run history by source.
- **Scored Signal**: Normalized signal plus deterministic score derived from freshness and engagement metrics.
- **Qualified Signal**: Scored signal that passes business relevance filtering and is safe to use in decision dashboards.
- **Thesis**: Seeded strategic business direction: BidIntel AI, AI Automation Business, or AI Menu Concierge.
- **Idea Cluster**: Deterministic grouping of qualified evidence by reusable topic, used as secondary implementation inspiration.
- **Executive Dashboard**: Fast decision surface for the current best signals, thesis scores, evidence coverage, and validation timeline.
- **Opportunity Dashboard**: Deeper analysis surface for topic matrix, demand/supply fit, evidence timeline, and cluster inspection.
- **Idea Ranking**: Thesis-first ranking page. It must rank only the seeded theses unless the product direction changes.
- **Idea Lab**: Compact implementation list combining seeded theses and only high-relevance buildable clusters.

## Architecture Preferences

- Keep source adapters, cache storage, scoring, relevance, and dashboard derivation as separate modules.
- Pages should consume prepared server-side view data instead of recomputing the same derivations independently.
- Tests should exercise public helpers and behavior, especially relevance, ranking, chart data, and cache updates.
