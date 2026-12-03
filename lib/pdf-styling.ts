import { getDocumentProxy, getResolvedPDFJS } from 'unpdf'
import type { Risk } from '@/lib/rule-analyzer'

type Matrix = [number, number, number, number, number, number]
type Run = { text: string; size: number; red: boolean }

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0]
const MAX_PAGES = 30
const MAX_SNIPPETS = 12
const ABSOLUTE_SMALL_PT = 7
const RELATIVE_SMALL_RATIO = 0.7
const RELATIVE_SMALL_MAX_PT = 9

const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[1] * n[2],
  m[0] * n[1] + m[1] * n[3],
  m[2] * n[0] + m[3] * n[2],
  m[2] * n[1] + m[3] * n[3],
  m[4] * n[0] + m[5] * n[2] + n[4],
  m[4] * n[1] + m[5] * n[3] + n[5],
]

const scaleOf = (m: Matrix) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]))

function toMatrix(args: unknown[]): Matrix | null {
  const flat = args.flatMap((a) =>
    ArrayBuffer.isView(a) || Array.isArray(a) ? Array.from(a as ArrayLike<number>) : [a],
  )
  return flat.length >= 6 && flat.slice(0, 6).every((n) => typeof n === 'number')
    ? (flat.slice(0, 6) as Matrix)
    : null
}

function toRgb(args: unknown[]): [number, number, number] | null {
  const [first] = args
  if (typeof first === 'string' && /^#[0-9a-f]{6}$/i.test(first)) {
    return [1, 3, 5].map((i) => parseInt(first.slice(i, i + 2), 16)) as [number, number, number]
  }
  const nums = args.flat().filter((n): n is number => typeof n === 'number')
  if (nums.length === 1) return [nums[0] * 255, nums[0] * 255, nums[0] * 255]
  if (nums.length === 3) {
    const scale = nums.some((n) => n > 1) ? 1 : 255
    return nums.map((n) => n * scale) as [number, number, number]
  }
  if (nums.length === 4) {
    const [c, m, y, k] = nums
    return [255 * (1 - c) * (1 - k), 255 * (1 - m) * (1 - k), 255 * (1 - y) * (1 - k)]
  }
  return null
}

const isRed = ([r, g, b]: [number, number, number]) => r >= 100 && r > g * 1.8 && r > b * 1.8

function glyphText(args: unknown[]) {
  const glyphs = Array.isArray(args[0]) ? args[0] : []
  return glyphs
    .map((g) => {
      if (typeof g === 'number') return g < -200 ? ' ' : ''
      if (g && typeof g === 'object' && 'unicode' in g) return String(g.unicode ?? '')
      return ''
    })
    .join('')
}

async function collectRuns(bytes: Uint8Array): Promise<Run[]> {
  const { OPS } = await getResolvedPDFJS()
  const pdf = await getDocumentProxy(bytes.slice())
  const runs: Run[] = []

  for (let pageNumber = 1; pageNumber <= Math.min(pdf.numPages, MAX_PAGES); pageNumber++) {
    const page = await pdf.getPage(pageNumber)
    const { fnArray, argsArray } = await page.getOperatorList()

    let ctm: Matrix = IDENTITY
    let textMatrix: Matrix = IDENTITY
    let fontSize = 12
    let fill: [number, number, number] = [0, 0, 0]
    const stack: Array<{ ctm: Matrix; fill: [number, number, number]; fontSize: number }> = []

    fnArray.forEach((fn, i) => {
      const args = (argsArray[i] ?? []) as unknown[]
      switch (fn) {
        case OPS.save:
          stack.push({ ctm, fill, fontSize })
          break
        case OPS.restore: {
          const prev = stack.pop()
          if (prev) ({ ctm, fill, fontSize } = prev)
          break
        }
        case OPS.transform: {
          const m = toMatrix(args)
          if (m) ctm = multiply(m, ctm)
          break
        }
        case OPS.beginText:
          textMatrix = IDENTITY
          break
        case OPS.setTextMatrix: {
          const m = toMatrix(args)
          if (m) textMatrix = m
          break
        }
        case OPS.setFont:
          if (typeof args[1] === 'number') fontSize = Math.abs(args[1])
          break
        case OPS.setFillRGBColor:
        case OPS.setFillGray:
        case OPS.setFillCMYKColor:
        case OPS.setFillColor: {
          const rgb = toRgb(args)
          if (rgb) fill = rgb
          break
        }
        case OPS.showText:
        case OPS.showSpacedText:
        case OPS.nextLineShowText:
        case OPS.nextLineSetSpacingShowText: {
          const text = glyphText(fn === OPS.nextLineSetSpacingShowText ? args.slice(2) : args)
          if (text.trim()) {
            runs.push({
              text,
              size: fontSize * scaleOf(textMatrix) * scaleOf(ctm),
              red: isRed(fill),
            })
          }
          break
        }
      }
    })
    page.cleanup()
  }
  await pdf.cleanup()
  return runs
}

function groupSnippets(runs: Run[], matches: (run: Run) => boolean) {
  const snippets: string[] = []
  let current = ''
  for (const run of runs) {
    if (matches(run)) {
      current += run.text
    } else if (current) {
      snippets.push(current)
      current = ''
    }
  }
  if (current) snippets.push(current)

  return [...new Set(snippets.map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s.length > 1))]
    .slice(0, MAX_SNIPPETS)
    .map((s) => (s.length > 160 ? `${s.slice(0, 157)}...` : s))
}

function medianSize(runs: Run[]) {
  const weighted = runs.flatMap((r) => Array(Math.min(r.text.length, 200)).fill(r.size) as number[])
  weighted.sort((a, b) => a - b)
  return weighted[Math.floor(weighted.length / 2)] ?? 12
}

export async function detectPdfStylingRisks(bytes: Uint8Array): Promise<Risk[]> {
  let runs: Run[]
  try {
    runs = await collectRuns(bytes)
  } catch (error) {
    console.error('PDF styling scan failed:', error)
    return []
  }
  if (runs.length === 0) return []

  const body = medianSize(runs)
  const isSmall = (run: Run) =>
    run.size < ABSOLUTE_SMALL_PT ||
    (run.size < body * RELATIVE_SMALL_RATIO && run.size < RELATIVE_SMALL_MAX_PT)

  const redSnippets = groupSnippets(runs, (r) => r.red)
  const smallSnippets = groupSnippets(runs, isSmall)
  const risks: Risk[] = []

  if (redSnippets.length > 0) {
    risks.push({
      kind: 'red-text',
      highlights: redSnippets,
      title: 'Text highlighted in red',
      severity: 'medium',
      clause: '',
      explanation:
        'The document marks these words in red. Red text usually signals a warning, a penalty, a deadline, or a term the other side wants you to notice before signing.',
      solution:
        'Read these red-colored words neatly, one by one, before you sign. Make sure you understand each one, and ask for it to be explained or changed in writing if it is unclear or unfair.',
    })
  }

  if (smallSnippets.length > 0) {
    risks.push({
      kind: 'small-text',
      highlights: smallSnippets,
      title: 'Very small "fine print" text',
      severity: 'medium',
      clause: '',
      explanation:
        'Some text in this document is much smaller than the rest. Important conditions, fees, or waivers are often hidden in fine print so they are easy to skip.',
      solution:
        'Zoom in to at least 150% (or print the page) and read every small word shown below neatly. Ask the other party to restate any important fine-print term in normal-sized text in the main body of the contract.',
    })
  }

  return risks
}
