import Link from 'next/link'
import { ScanSearch } from 'lucide-react'

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <main className="flex min-h-svh w-full items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Link href="/" className="flex items-center gap-2 self-center text-sm font-semibold text-brand">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-white">
            <ScanSearch className="size-4" aria-hidden="true" />
          </span>
          ContractLens AI
        </Link>
        <div className="flex flex-col gap-6 rounded-2xl border border-border bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </div>
    </main>
  )
}

export function Field({
  id,
  label,
  ...props
}: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-brand/20"
        {...props}
      />
    </div>
  )
}
