import { Lightbulb, Quote } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ContractAnalysis } from '@/app/api/analyze/route'

const severityStyles = {
  high: 'bg-danger text-white',
  medium: 'bg-danger/15 text-danger',
  low: 'bg-muted text-muted-foreground',
} as const

const severityOrder = { high: 0, medium: 1, low: 2 } as const

function HighlightList({ kind, items }: { kind?: 'red-text' | 'small-text'; items: string[] }) {
  const label = kind === 'small-text' ? 'Small words, enlarged to read' : 'Red-colored words to read'
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li
            key={item}
            className={cn(
              'rounded-md bg-white px-3 py-2 text-sm leading-relaxed break-words',
              kind === 'small-text'
                ? 'border-2 border-danger text-foreground'
                : 'border border-danger/30 font-medium text-danger',
            )}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function RiskResults({ analysis }: { analysis: ContractAnalysis }) {
  const risks = [...analysis.risks].sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity],
  )

  return (
    <section
      id="risk-results"
      aria-labelledby="risk-results-heading"
      className="flex flex-col gap-4 animate-in fade-in slide-in-from-top-2"
    >
      <div className="flex flex-col gap-1">
        <h3 id="risk-results-heading" className="text-lg font-semibold text-foreground">
          Detected risks and solutions
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{analysis.summary}</p>
      </div>

      <ol className="flex flex-col gap-4">
        {risks.map((risk, index) => (
          <li
            key={`${risk.title}-${index}`}
            className="flex flex-col gap-4 rounded-xl border border-border border-l-4 border-l-danger bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold text-foreground">
                {index + 1}. {risk.title}
              </h4>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
                  severityStyles[risk.severity],
                )}
              >
                {risk.severity} risk
              </span>
            </div>

            {risk.clause && (
              <blockquote className="flex gap-2 rounded-lg bg-canvas p-3 text-sm italic leading-relaxed text-foreground/80">
                <Quote className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                {risk.clause}
              </blockquote>
            )}

            <p className="text-sm leading-relaxed text-muted-foreground">{risk.explanation}</p>

            <div className="flex gap-3 rounded-lg border border-safe/30 bg-safe/5 p-4">
              <Lightbulb className="mt-0.5 size-4 shrink-0 text-safe" aria-hidden="true" />
              <div className="flex min-w-0 flex-col gap-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-safe">Solution</p>
                <p className="text-sm leading-relaxed text-foreground">{risk.solution}</p>
                {risk.highlights && risk.highlights.length > 0 && (
                  <HighlightList kind={risk.kind} items={risk.highlights} />
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
