import { generateText, Output, type FilePart, type TextPart } from 'ai'
import { extractText } from 'unpdf'
import { z } from 'zod'
import { detectPdfStylingRisks } from '@/lib/pdf-styling'
import { analyzeWithRules, type Analysis, type Risk } from '@/lib/rule-analyzer'

export const maxDuration = 60

const MAX_FILE_BYTES = 8 * 1024 * 1024
const TEXT_TYPES = ['text/plain', 'text/markdown']
const BINARY_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp']

const analysisSchema = z.object({
  documentType: z
    .string()
    .describe('Short label, e.g. "Offer letter", "Freelance contract", "Not a contract"'),
  summary: z.string().describe('One or two sentence plain-language summary of the document'),
  risks: z.array(
    z.object({
      title: z.string().describe('Short name of the risky clause or issue'),
      severity: z.enum(['high', 'medium', 'low']),
      clause: z
        .string()
        .describe('The exact or closely paraphrased text from the document that causes the risk'),
      explanation: z.string().describe('Why this is risky for the signer, in plain language'),
      solution: z
        .string()
        .describe('Concrete fix: what to ask for, suggested replacement wording, or next step'),
    }),
  ),
})

export type ContractAnalysis = Analysis

const SYSTEM_PROMPT = `You are ContractLens AI, a careful reviewer of offer letters and freelance contracts.
Review the document from the perspective of the person who would SIGN it (the employee or freelancer).
Flag every clause that could hurt them, including: unfair or one-sided IP assignment, broad non-compete or non-solicit,
uncapped indemnity or liability, vague or delayed payment terms, unpaid revisions or scope creep, termination without notice,
clawbacks, probation traps, excessive confidentiality, auto-renewals, unilateral changes, unclear jurisdiction, missing essentials
(salary, scope, deliverables, payment schedule, notice period).
Be thorough: missing a harmful clause is worse than flagging a minor one. Do not invent clauses that are not in the document.
If the document is not a contract or offer letter, return an empty risks array and say so in the summary.
If the document is genuinely fair and complete, return an empty risks array.
For each risk, give a practical solution the signer can act on, ideally with suggested replacement wording.
This is informational guidance, not legal advice.`

export async function POST(req: Request) {
  const formData = await req.formData()
  const file = formData.get('file')

  if (!(file instanceof File)) {
    return Response.json({ error: 'Please upload a document.' }, { status: 400 })
  }
  if (file.size === 0) {
    return Response.json({ error: 'The uploaded file is empty.' }, { status: 400 })
  }
  if (file.size > MAX_FILE_BYTES) {
    return Response.json({ error: 'File is too large. Max size is 8 MB.' }, { status: 400 })
  }

  const isText = TEXT_TYPES.includes(file.type) || /\.(txt|md)$/i.test(file.name)
  const isBinary = BINARY_TYPES.includes(file.type)

  if (!isText && !isBinary) {
    return Response.json(
      { error: 'Unsupported file type. Upload a PDF, image (PNG/JPG/WEBP), or text file.' },
      { status: 400 },
    )
  }

  const bytes = new Uint8Array(await file.arrayBuffer())
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
  const [extractedText, stylingRisks] = await Promise.all([
    isText
      ? new TextDecoder().decode(bytes).slice(0, 100_000)
      : isPdf
        ? extractPdfText(bytes)
        : '',
    isPdf ? detectPdfStylingRisks(bytes) : Promise.resolve<Risk[]>([]),
  ])
  const withStyling = (analysis: Analysis): Analysis => ({
    ...analysis,
    risks: [...analysis.risks, ...stylingRisks],
  })

  const content: Array<TextPart | FilePart> = [
    { type: 'text', text: `Analyze this document ("${file.name}") for risks to the signer.` },
  ]
  if (extractedText) {
    content.push({ type: 'text', text: extractedText })
  } else {
    content.push({ type: 'file', mediaType: file.type, data: bytes })
  }

  try {
    const { output } = await generateText({
      model: 'google/gemini-3.5-flash',
      system: SYSTEM_PROMPT,
      output: Output.object({ schema: analysisSchema }),
      messages: [{ role: 'user', content }],
    })
    return Response.json(withStyling(output))
  } catch (error) {
    console.error('AI contract analysis unavailable, using rule-based scan:', error)
  }

  if (extractedText.trim().length > 20) {
    return Response.json(withStyling(analyzeWithRules(extractedText)))
  }

  return Response.json(
    {
      error: isPdf
        ? 'We could not read text from this PDF. It may be a scanned image. Try a text-based PDF or a .txt file.'
        : 'Image scanning is temporarily unavailable. Please upload a PDF or .txt version of the document.',
    },
    { status: 422 },
  )
}

async function extractPdfText(bytes: Uint8Array) {
  try {
    const { text } = await extractText(bytes.slice(), { mergePages: true })
    return text.slice(0, 100_000)
  } catch (error) {
    console.error('PDF text extraction failed:', error)
    return ''
  }
}
