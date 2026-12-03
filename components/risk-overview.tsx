import { Cpu, Scale, TrendingDown, type LucideIcon } from 'lucide-react'

type RiskGroup = {
  icon: LucideIcon
  title: string
  items: { name: string; detail: string }[]
}

const riskGroups: RiskGroup[] = [
  {
    icon: Scale,
    title: 'Legal & liability risks',
    items: [
      {
        name: 'Hidden one-sided clauses',
        detail:
          'Unfair IP assignment, uncapped indemnity, or unenforceable non-competes can trap you after signing.',
      },
      {
        name: 'Confidentiality breach',
        detail:
          'Offer letters often carry NDAs. Redact sensitive details before uploading to any AI tool.',
      },
      {
        name: 'Information, not legal advice',
        detail: 'AI review helps you spot issues. A lawyer should confirm high-stakes decisions.',
      },
    ],
  },
  {
    icon: Cpu,
    title: 'Technical & accuracy risks',
    items: [
      {
        name: 'Missed red flags',
        detail:
          'Predatory wording buried in boilerplate is easy to miss. Missing a bad clause is worse than flagging a harmless one.',
      },
      {
        name: 'Jurisdiction differences',
        detail:
          'Non-competes are largely void in India (Section 27) and California, but valid elsewhere.',
      },
      {
        name: 'Messy scans',
        detail: 'Skewed or low-quality scans can drop a "not" or a payment line. Upload clear files.',
      },
    ],
  },
  {
    icon: TrendingDown,
    title: 'Product & market risks',
    items: [
      {
        name: 'Over-trusting autonomy',
        detail:
          'Never let an AI negotiate for you. Use its findings to prepare a polite, informed ask.',
      },
    ],
  },
]

export function RiskOverview() {
  return (
    <section aria-labelledby="risk-overview-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id="risk-overview-heading" className="text-xl font-semibold text-foreground">
          Know the risks before you sign
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A quick look at what can go wrong with offer letters, freelance contracts, and AI review.
        </p>
      </div>

      <ul className="flex flex-col gap-4">
        {riskGroups.map((group) => (
          <li key={group.title} className="rounded-xl border border-border bg-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <group.icon className="size-4 text-brand" aria-hidden="true" />
              {group.title}
            </h3>
            <ul className="mt-3 flex flex-col gap-3">
              {group.items.map((item) => (
                <li key={item.name} className="text-sm leading-relaxed">
                  <span className="font-medium text-foreground">{item.name}. </span>
                  <span className="text-muted-foreground">{item.detail}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}
