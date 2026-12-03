'use client'

import { useId, useRef, useState } from 'react'
import { AlertTriangle, Check, CheckCircle2, FileText, Loader2, ScanSearch, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RiskResults } from '@/components/risk-results'
import { cn } from '@/lib/utils'
import type { ContractAnalysis } from '@/app/api/analyze/route'

type Status = 'idle' | 'scanning' | 'safe' | 'risky' | 'error'

const ACCEPT = '.pdf,.txt,.md,.png,.jpg,.jpeg,.webp'

export function ContractAnalyzer() {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [analysis, setAnalysis] = useState<ContractAnalysis | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showRisks, setShowRisks] = useState(false)

  function selectFile(next: File | null) {
    setFile(next)
    setStatus('idle')
    setAnalysis(null)
    setError(null)
    setShowRisks(false)
  }

  async function scan() {
    if (!file) return
    setStatus('scanning')
    setError(null)
    setShowRisks(false)

    const body = new FormData()
    body.append('file', file)

    try {
      const res = await fetch('/api/analyze', { method: 'POST', body })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data) {
        throw new Error(data?.error ?? 'Analysis failed. Please try again.')
      }
      if (!Array.isArray(data.risks)) throw new Error('Analysis failed. Please try again.')
      setAnalysis(data)
      setStatus(data.risks.length > 0 ? 'risky' : 'safe')
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Network error. Check your connection and try again.'
          : err instanceof Error
            ? err.message
            : 'Analysis failed. Please try again.',
      )
      setStatus('error')
    }
  }

  const riskCount = analysis?.risks.length ?? 0

  return (
    <section aria-labelledby="analyzer-heading" className="flex flex-col gap-4">
      <div
        className={cn(
          'flex flex-col gap-5 rounded-2xl border-4 bg-white p-6 shadow-sm transition-colors duration-500 md:p-8',
          status === 'safe' && 'border-safe',
          status === 'risky' && 'border-danger',
          (status === 'idle' || status === 'scanning' || status === 'error') && 'border-white',
        )}
      >
        <div className="flex flex-col gap-1">
          <h2 id="analyzer-heading" className="text-xl font-semibold text-foreground">
            Upload your letter or documents
          </h2>
          <p className="text-sm text-muted-foreground">
            Offer letters and freelance contracts. PDF, image, or text, up to 8 MB.
          </p>
        </div>

        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            selectFile(e.dataTransfer.files[0] ?? null)
          }}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-canvas px-6 py-10 text-center transition-colors hover:border-brand/50',
            isDragging && 'border-brand bg-brand/5',
          )}
        >
<span
className={cn(
'flex size-12 items-center justify-center rounded-full shadow-sm',
file ? 'bg-blue-600' : 'bg-white',
)}
>
{file ? (
<Check className="size-6 text-white" strokeWidth={3} aria-hidden="true" />
) : (
<Upload className="size-5 text-brand" aria-hidden="true" />
)}
</span>
{file ? (
<span className="text-sm font-semibold text-blue-600">
Uploaded <span className="font-normal text-muted-foreground">(click to replace)</span>
</span>
) : (
<span className="text-sm font-medium text-foreground">
Drag & drop, or <span className="text-brand underline underline-offset-4">browse</span>
</span>
)}
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            onChange={(e) => selectFile(e.target.files?.[0] ?? null)}
          />
        </label>

        {file && (
          <div className="flex items-center gap-3 rounded-lg border border-border px-4 py-3">
            <FileText className="size-5 shrink-0 text-brand" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
              <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Remove file"
              disabled={status === 'scanning'}
              onClick={() => {
                selectFile(null)
                if (inputRef.current) inputRef.current.value = ''
              }}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        )}

        <div aria-live="polite">
          {status === 'safe' && (
            <p className="flex items-start gap-2 text-sm font-medium text-safe">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              No risks found. {analysis?.summary}
            </p>
          )}
          {status === 'risky' && (
            <p className="flex items-start gap-2 text-sm font-medium text-danger">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {riskCount} {riskCount === 1 ? 'risk' : 'risks'} found in your{' '}
              {analysis?.documentType.toLowerCase()}.
            </p>
          )}
          {status === 'error' && <p className="text-sm font-medium text-danger">{error}</p>}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            className="h-11 flex-1 bg-brand text-white hover:bg-brand/90"
            disabled={!file || status === 'scanning'}
            onClick={scan}
          >
            {status === 'scanning' ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Scanning…
              </>
            ) : (
              <>
                <ScanSearch aria-hidden="true" />
                Scan for risks
              </>
            )}
          </Button>

          {status === 'risky' && (
            <Button
              size="lg"
              variant="outline"
              className="h-11 flex-1 border-danger text-danger hover:bg-danger/10 hover:text-danger"
              aria-expanded={showRisks}
              aria-controls="risk-results"
              onClick={() => setShowRisks((v) => !v)}
            >
              <AlertTriangle aria-hidden="true" />
              {showRisks ? 'Hide your mistakes' : 'See your mistakes with risks'}
            </Button>
          )}
        </div>
      </div>

      {status === 'risky' && showRisks && analysis && <RiskResults analysis={analysis} />}
    </section>
  )
}
