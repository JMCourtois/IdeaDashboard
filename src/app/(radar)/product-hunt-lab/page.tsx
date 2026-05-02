import { PageHeader } from "@/components/dashboard/PageHeader";
import { ProductHuntLab } from "@/components/product-hunt/ProductHuntLab";
import { RunQueryForm } from "@/components/source/RunQueryForm";
import { readSourceCache } from "@/lib/cache/json-cache";
import { scoreSignals } from "@/lib/scoring/score-items";
import { getSourceAdapter, getSourceStatus } from "@/lib/sources/registry";

export default async function ProductHuntLabPage() {
  const adapter = getSourceAdapter("product-hunt");
  const status = getSourceStatus(adapter);
  const cache = await readSourceCache("product-hunt");
  const items = scoreSignals(cache.items);

  return (
    <>
      <PageHeader
        title="Product Hunt Lab"
        description="A richer Product Hunt API showcase with thumbnails, media galleries, makers, hunters, topics, ranks, reviews, links, comments, and practical ways to turn those fields into startup signals."
        action={
          <RunQueryForm
            source="product-hunt"
            queries={adapter.defaultQueries}
            disabledReason={status.runnable ? undefined : `Missing ${status.missingEnv.join(", ")} in .env.local.`}
          />
        }
      />
      <ProductHuntLab items={items} />
    </>
  );
}
