import { ContractAnalyzer } from '@/components/contract-analyzer'
import { Greeting } from '@/components/greeting'
import { RiskOverview } from '@/components/risk-overview'

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-10 md:px-8 md:py-14">
      <Greeting />
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        <RiskOverview />
        <ContractAnalyzer />
      </div>
      <footer className="border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">
        ContractLens AI provides informational guidance, not legal advice. Remove personal details
        you are not allowed to share before uploading, and consult a qualified lawyer for important
        decisions.
      </footer>
    </main>
  )
}
