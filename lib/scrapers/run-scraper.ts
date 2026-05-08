import {
  createScraper,
  CompanyTypes,
} from 'israeli-bank-scrapers'

const INSTITUTION_MAP: Record<string, CompanyTypes> = {
  hapoalim: CompanyTypes.hapoalim,
  leumi: CompanyTypes.leumi,
  discount: CompanyTypes.discount,
  mizrahi: CompanyTypes.mizrahi,
  yahav: CompanyTypes.yahav,
  'otsar-hahayal': CompanyTypes.otsarHahayal,
  beinleumi: CompanyTypes.beinleumi,
  mercantile: CompanyTypes.mercantile,
  'one-zero': CompanyTypes.oneZero,
  'visa-cal': CompanyTypes.visaCal,
  max: CompanyTypes.max,
  isracard: CompanyTypes.isracard,
  amex: CompanyTypes.amex,
}

export interface ScrapeCredentials {
  username: string
  password: string
  id_number?: string
}

export interface ScrapedTransaction {
  date: string
  description: string
  amount: number
  identifier?: string
}

export async function runScraper(
  institution: string,
  credentials: ScrapeCredentials,
  startDate: Date
): Promise<ScrapedTransaction[]> {
  const companyType = INSTITUTION_MAP[institution]
  if (!companyType) throw new Error(`מוסד לא נתמך לסקרייפינג: ${institution}`)

  const scraper = createScraper({
    companyId: companyType,
    startDate,
    combineInstallments: false,
    showBrowser: false,
  })

  const result = await scraper.scrape({
    username: credentials.username,
    password: credentials.password,
    ...(credentials.id_number ? { id: credentials.id_number } : {}),
  })

  if (!result.success) throw new Error(result.errorMessage ?? 'סקרייפינג נכשל')

  const transactions: ScrapedTransaction[] = []

  for (const account of result.accounts ?? []) {
    for (const tx of account.txns ?? []) {
      transactions.push({
        date: tx.date.split('T')[0],
        description: tx.description,
        amount: tx.chargedAmount ?? tx.originalAmount ?? 0,
        identifier: tx.identifier != null ? String(tx.identifier) : undefined,
      })
    }
  }

  return transactions
}
