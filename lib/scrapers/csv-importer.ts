export interface ParsedTransaction {
  date: string
  description: string
  amount: number
  identifier: string
}

export function parseMeitavCsv(csvText: string): ParsedTransaction[] {
  const lines = csvText.split('\n').map(l => l.trim()).filter(Boolean)
  if (lines.length < 2) return []

  const header = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
  const transactions: ParsedTransaction[] = []

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim().replace(/"/g, ''))
    if (cols.length < 3) continue

    const dateIdx = header.findIndex(h => h.includes('תאריך') || h.toLowerCase().includes('date'))
    const descIdx = header.findIndex(h => h.includes('תיאור') || h.includes('פעולה') || h.toLowerCase().includes('desc'))
    const amtIdx = header.findIndex(h => h.includes('סכום') || h.toLowerCase().includes('amount'))

    const rawDate = cols[dateIdx >= 0 ? dateIdx : 0]
    const description = cols[descIdx >= 0 ? descIdx : 1] || 'תנועה'
    const rawAmount = cols[amtIdx >= 0 ? amtIdx : 2]?.replace(/[,\s]/g, '') || '0'

    const parsed = parseDate(rawDate)
    if (!parsed) continue

    const amount = parseFloat(rawAmount) || 0

    transactions.push({
      date: parsed,
      description,
      amount,
      identifier: `csv-${parsed}-${description}-${amount}`,
    })
  }

  return transactions
}

function parseDate(raw: string): string | null {
  if (!raw) return null
  // DD/MM/YYYY or YYYY-MM-DD
  const dmyMatch = raw.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/)
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  }
  const ymdMatch = raw.match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/)
  if (ymdMatch) {
    const [, y, m, d] = ymdMatch
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  }
  return null
}
