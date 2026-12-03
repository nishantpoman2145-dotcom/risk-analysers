import { ScanSearch } from 'lucide-react'

export function Greeting() {
  return (
    <header className="flex flex-col gap-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-brand">
        <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-white">
          <ScanSearch className="size-4" aria-hidden="true" />
        </span>
        ContractLens AI
      </div>
      <div className="flex flex-col gap-3">
        <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground md:text-6xl">
          Hello, have a nice day!
        </h1>
        <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          Your autonomous offer-letter and freelance contract risk analyzer. Upload a document and
          we&apos;ll flag the clauses that could hurt you, with a fix for each one.
        </p>
      </div>
    </header>
  )
}
