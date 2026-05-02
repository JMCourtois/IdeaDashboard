import { BookOpen, Compass, Gauge, Link as LinkIcon, Search } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { rubricCriteria, thesisIdeas, thesisQueryTags } from "@/lib/ideas/rubric";

const references = [
  { label: "Proposal Management Software Market", href: "https://www.fortunebusinessinsights.com/proposal-management-software-market-108680" },
  { label: "Responsive AI RFP Software", href: "https://www.responsive.io/" },
  { label: "Bitkom AI adoption in German companies", href: "https://www.bitkom.org/Presse/Presseinformation/Digitalisierung-der-Wirtschaft-Unternehmen-beschaeftigen-sich-mit-KI" },
  { label: "McKinsey State of AI 2025", href: "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai" },
  { label: "EFSA food allergens", href: "https://www.efsa.europa.eu/en/safe2eat/food-allergens" },
  { label: "MENURY QR menu pricing", href: "https://menury.com/en/index" },
  { label: "QRCodeKIT conversational QR menu", href: "https://qrcodekit.com/ai-menu/" },
];

export default function MethodologyPage() {
  return (
    <>
      <PageHeader
        title="Methodology"
        description="The rubric, source model, query intent, and strategic thesis definitions behind the Startup Signal Radar rankings."
      />

      <div className="space-y-5">
        <section className="panel rounded-md border hairline p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md border border-accent-soft bg-accent-soft text-accent">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-main">Decision principle</h2>
              <p className="text-sm text-muted">Rank ideas by buyer pain, implementation speed, pricing power, and evidence quality.</p>
            </div>
          </div>
          <p className="max-w-4xl text-sm leading-6 text-muted">
            The dashboard is intentionally deterministic. It does not ask an LLM to invent ideas. It combines seeded strategic theses, cached external signals, source-specific engagement metrics, cross-source overlap, and the weighted rubric below.
          </p>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          {thesisIdeas.map((idea) => (
            <article key={idea.id} className="panel rounded-md border hairline p-5">
              <p className="text-xs uppercase tracking-[0.08em] text-accent">{idea.rankLabel}</p>
              <h2 className="mt-2 text-lg font-semibold text-main">{idea.shortName}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{idea.oneLine}</p>
              <div className="mt-4 rounded-md border hairline panel-muted p-3">
                <p className="text-xs uppercase tracking-[0.08em] text-muted">First niche</p>
                <p className="mt-2 text-sm leading-6 text-soft">{idea.firstNiche}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="panel rounded-md border hairline">
          <div className="border-b hairline p-4">
            <div className="flex items-center gap-2">
              <Gauge className="h-5 w-5 text-accent" />
              <h2 className="text-lg font-semibold text-main">Weighted scorecard</h2>
            </div>
            <p className="mt-1 text-sm text-muted">Every thesis is scored from 1 to 10 against these criteria.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="panel-muted text-xs uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Criterion</th>
                  <th className="px-4 py-3 font-medium">Weight</th>
                  <th className="px-4 py-3 font-medium">Why it matters</th>
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {rubricCriteria.map((criterion) => (
                  <tr key={criterion.id}>
                    <td className="px-4 py-4 text-sm font-medium text-main">{criterion.label}</td>
                    <td className="px-4 py-4 font-mono text-sm text-accent">{Math.round(criterion.weight * 100)}%</td>
                    <td className="px-4 py-4 text-sm leading-6 text-muted">{criterion.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <InfoPanel
            icon={<BookOpen className="h-5 w-5" />}
            title="Demand vs supply model"
            body="YouTube, Hacker News, and HN Algolia are treated as demand signals because they reveal discussion, education demand, and pain. GitHub, Product Hunt, and YC are treated as supply signals because they reveal builders, launches, startup categories, and implementation momentum."
          />
          <InfoPanel
            icon={<Search className="h-5 w-5" />}
            title="Query intent"
            body="Focused presets now map to the three thesis ideas: RFP/security questionnaire workflows for BidIntel AI, workflow automation for AI Automation, and restaurant/menu/allergen queries for Menu Concierge. Broad source pulls still remain useful for unexpected clusters."
          />
        </section>

        <section className="panel rounded-md border hairline p-5">
          <h2 className="text-lg font-semibold text-main">Query targets</h2>
          <p className="mt-1 text-sm text-muted">These are the strategic phrases the API presets are now designed to collect around.</p>
          <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {thesisQueryTags().map((tag) => (
              <div key={`${tag.ideaId}-${tag.target}`} className="rounded-md border hairline panel-muted p-3">
                <p className="text-sm font-medium text-main">{tag.target}</p>
                <p className="mt-1 text-xs text-muted">{tag.idea}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel rounded-md border hairline p-5">
          <div className="mb-4 flex items-center gap-2">
            <LinkIcon className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-semibold text-main">Reference links</h2>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {references.map((reference) => (
              <a key={reference.href} href={reference.href} target="_blank" rel="noreferrer" className="rounded-md border hairline panel-muted p-3 text-sm text-soft transition hover-panel">
                {reference.label}
              </a>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function InfoPanel({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <section className="panel rounded-md border hairline p-5">
      <div className="mb-3 flex items-center gap-2 text-accent">{icon}</div>
      <h2 className="text-lg font-semibold text-main">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
    </section>
  );
}
