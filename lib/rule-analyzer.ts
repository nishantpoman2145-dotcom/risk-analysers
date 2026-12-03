type Severity = 'high' | 'medium' | 'low'

export type Risk = {
  title: string
  severity: Severity
  clause: string
  explanation: string
  solution: string
  kind?: 'red-text' | 'small-text'
  highlights?: string[]
}

export type Analysis = {
  documentType: string
  summary: string
  risks: Risk[]
}

type Rule = {
  title: string
  severity: Severity
  pattern: RegExp
  explanation: string
  solution: string
}

const RULES: Rule[] = [
  {
    title: 'Payment can be withheld or delayed',
    severity: 'high',
    pattern:
      /\b(withhold|delay|suspend)\w*\b[^.]{0,80}\b(payment|fees?|invoice|compensation)|\b(payment|fees?|invoice)s?\b[^.]{0,80}\b(sole discretion|indefinitely|at any time|withheld)/i,
    explanation:
      'The other party can hold back or delay your money without a clear limit, so you may never get paid for finished work.',
    solution:
      'Ask for a fixed deadline: "Client shall pay each undisputed invoice within 15 days of receipt. Late payments accrue 1.5% interest per month."',
  },
  {
    title: 'Long or net-60+ payment terms',
    severity: 'medium',
    pattern: /\bnet[\s-]?(60|75|90|120)\b|\bwithin\s+(60|75|90|120)\s+days\b/i,
    explanation: 'Waiting two to four months for payment hurts your cash flow and raises the risk of non-payment.',
    solution: 'Negotiate Net-15 or Net-30, or ask for a 30-50% upfront deposit before work starts.',
  },
  {
    title: 'Overly broad IP assignment',
    severity: 'high',
    pattern:
      /\b(assign|transfer)\w*\b[^.]{0,120}\b(all|any)\b[^.]{0,80}\b(intellectual property|IP|inventions|work product|rights)|\b(prior|pre-existing|existing)\s+(work|inventions|IP|intellectual property)/i,
    explanation:
      'You may be giving away rights to everything you create, including your past work, side projects, or tools you reuse for other clients.',
    solution:
      'Limit the assignment to deliverables made specifically for this project and paid in full, and add: "Contractor retains all rights to pre-existing materials and general know-how."',
  },
  {
    title: 'Restrictive non-compete',
    severity: 'high',
    pattern: /\bnon[\s-]?compet\w*|\bshall not\b[^.]{0,80}\b(compet\w*|work for|engage with|provide services to)\b/i,
    explanation:
      'A non-compete can block you from working in your field or for other clients after this job ends.',
    solution:
      'Remove it, or narrow it to direct competitors, a short period (e.g. 3-6 months), and a specific region. Note: non-competes are largely void in India and California.',
  },
  {
    title: 'Non-solicitation restriction',
    severity: 'medium',
    pattern: /\bnon[\s-]?solicit\w*|\bshall not\b[^.]{0,60}\bsolicit\b/i,
    explanation: 'You may be barred from working with clients or colleagues you meet, even if they approach you first.',
    solution: 'Limit it to 6-12 months and to active solicitation only, excluding people who contact you on their own.',
  },
  {
    title: 'Uncapped indemnity or liability',
    severity: 'high',
    pattern: /\bindemnif\w*|\bhold harmless\b|\bunlimited liability\b/i,
    explanation:
      'You could be personally responsible for the other party\u2019s losses, legal fees, or claims with no upper limit.',
    solution:
      'Make it mutual and add a cap: "Each party\u2019s total liability is limited to the fees paid under this agreement in the prior 12 months."',
  },
  {
    title: 'Termination without notice',
    severity: 'high',
    pattern:
      /\bterminat\w*\b[^.]{0,80}\b(without (prior )?notice|at any time|immediately|for any reason|without cause)/i,
    explanation: 'The other side can end the relationship instantly, leaving you without income or pay for work in progress.',
    solution:
      'Require mutual written notice (e.g. 14-30 days) and payment for all work completed up to the termination date.',
  },
  {
    title: 'Unlimited revisions or scope creep',
    severity: 'medium',
    pattern: /\b(unlimited|any and all)\s+(revisions|changes|modifications)|\buntil\b[^.]{0,40}\b(satisf\w+|approv\w+)/i,
    explanation: 'Without a revision limit, a fixed fee can turn into endless unpaid work.',
    solution: 'Cap revisions (e.g. 2 rounds) and bill extra rounds at an agreed hourly or per-round rate.',
  },
  {
    title: 'Salary or bonus clawback',
    severity: 'medium',
    pattern: /\bclaw\s?back|\brepay\b[^.]{0,80}\b(bonus|salary|training|relocation|fees?)|\bbond\b[^.]{0,40}\b(period|amount|years?)/i,
    explanation: 'You may have to pay money back if you leave early, which can trap you in the job.',
    solution: 'Ask to remove it, or make repayment pro-rated and waived if you are let go without cause.',
  },
  {
    title: 'One-sided changes to terms',
    severity: 'medium',
    pattern: /\b(may|reserves the right to)\s+(amend|modify|change|update)\b[^.]{0,80}\b(at any time|sole discretion|without notice)/i,
    explanation: 'The other party can rewrite the deal after you sign, without needing your agreement.',
    solution: 'Add: "Any amendment to this agreement must be in writing and signed by both parties."',
  },
  {
    title: 'Automatic renewal',
    severity: 'low',
    pattern: /\bautomatic(ally)?\s+renew\w*|\bauto[\s-]?renew\w*/i,
    explanation: 'The contract may silently extend and lock you in for another term.',
    solution: 'Require written renewal by both parties, or a reminder and an easy opt-out 30 days before renewal.',
  },
  {
    title: 'Excessive confidentiality period',
    severity: 'low',
    pattern: /\bconfidential\w*\b[^.]{0,120}\b(perpetu\w*|indefinite\w*|in perpetuity|forever)/i,
    explanation: 'A never-ending confidentiality duty can stop you from discussing your own work or skills.',
    solution: 'Limit general confidentiality to 2-3 years after the contract ends (trade secrets can stay protected longer).',
  },
  {
    title: 'Sole discretion clauses',
    severity: 'low',
    pattern: /\b(sole|absolute) discretion\b/i,
    explanation: 'Decisions left to one party\u2019s "sole discretion" give them unchecked power over the outcome.',
    solution: 'Replace "sole discretion" with "reasonable discretion, not to be unreasonably withheld."',
  },
  {
    title: 'Long probation period',
    severity: 'low',
    pattern: /\bprobation\w*\b[^.]{0,60}\b(6|six|9|nine|12|twelve)\s+months?\b/i,
    explanation: 'A long probation often means weaker job security and reduced notice or benefits for many months.',
    solution: 'Ask for a 3-month probation with clear, written performance criteria.',
  },
]

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.;!?])\s+(?=[A-Z0-9("])/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function truncate(text: string, max = 280) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}\u2026` : text
}

function detectDocumentType(text: string) {
  if (/\b(offer letter|we are pleased to offer|position of|joining date|ctc|annual salary)\b/i.test(text)) {
    return 'Offer letter'
  }
  if (/\b(freelanc\w*|independent contractor|contractor|statement of work|consultant)\b/i.test(text)) {
    return 'Freelance contract'
  }
  if (/\b(agreement|contract|hereby|party|parties)\b/i.test(text)) {
    return 'Contract'
  }
  return 'Not a contract'
}

export function analyzeWithRules(rawText: string): Analysis {
  const text = rawText.trim()
  const documentType = detectDocumentType(text)

  if (documentType === 'Not a contract') {
    return {
      documentType,
      summary: 'This document does not look like an offer letter or contract, so no contract risks were checked.',
      risks: [],
    }
  }

  const sentences = splitSentences(text)
  const risks: Risk[] = []

  for (const rule of RULES) {
    const match = sentences.find((s) => rule.pattern.test(s))
    if (match) {
      risks.push({
        title: rule.title,
        severity: rule.severity,
        clause: truncate(match),
        explanation: rule.explanation,
        solution: rule.solution,
      })
    }
  }

  const isOffer = documentType === 'Offer letter'
  const mentionsPay = /\b(salary|ctc|compensation|pay(ment)?|fees?|rate|invoice|\$|\u20b9|rs\.?|inr|usd)\b/i.test(text)
  if (!mentionsPay) {
    risks.push({
      title: isOffer ? 'Salary not stated' : 'Payment terms missing',
      severity: 'high',
      clause: 'No salary, fee, or payment schedule was found in the document.',
      explanation: 'Without a written amount and schedule, you have little to rely on if payment is disputed.',
      solution: isOffer
        ? 'Ask for the exact gross salary, components (base, bonus, benefits), and pay frequency in writing.'
        : 'Add the total fee or rate, invoice schedule, payment deadline, and currency.',
    })
  }
  if (isOffer && !/\bnotice\b/i.test(text)) {
    risks.push({
      title: 'Notice period not specified',
      severity: 'low',
      clause: 'No notice period was found in the document.',
      explanation: 'Unclear notice terms can lead to disputes, held salary, or blocked relieving letters when you resign.',
      solution: 'Ask for a clear, mutual notice period (e.g. 30 days) for both resignation and termination.',
    })
  }

  const severityOrder: Record<Severity, number> = { high: 0, medium: 1, low: 2 }
  risks.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])

  const summary =
    risks.length === 0
      ? `This ${documentType.toLowerCase()} looks fair and complete based on our standard checks.`
      : `This ${documentType.toLowerCase()} has ${risks.length} clause${risks.length === 1 ? '' : 's'} worth reviewing before you sign.`

  return { documentType, summary, risks }
}
