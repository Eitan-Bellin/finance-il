import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { decrypt } from '@/lib/crypto'
import { runScraper } from '@/lib/scrapers/run-scraper'

const rateLimit = new Map<string, number>()

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ accountId: string }> }
) {
  const { accountId } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'לא מורשה' }, { status: 401 })

  // Rate limiting — מקסימום סינכרון אחד כל 5 דקות לחשבון
  const key = `${user.id}:${accountId}`
  const lastSync = rateLimit.get(key) ?? 0
  if (Date.now() - lastSync < 5 * 60 * 1000) {
    return NextResponse.json({ error: 'נסה שוב בעוד מספר דקות' }, { status: 429 })
  }

  const admin = createAdminClient()

  // טען חשבון
  const { data: account } = await admin
    .from('accounts')
    .select('*')
    .eq('id', accountId)
    .eq('user_id', user.id)
    .single()

  if (!account) return NextResponse.json({ error: 'חשבון לא נמצא' }, { status: 404 })

  // טען credentials
  const { data: cred } = await admin
    .from('account_credentials')
    .select('encrypted_data')
    .eq('account_id', accountId)
    .single()

  if (!cred) return NextResponse.json({ error: 'פרטי התחברות לא נמצאו' }, { status: 400 })

  let credentials: { username: string; password: string; id_number?: string }
  try {
    credentials = JSON.parse(decrypt(cred.encrypted_data))
  } catch {
    return NextResponse.json({ error: 'שגיאה בפענוח פרטי התחברות' }, { status: 500 })
  }

  // סקרייפ 3 חודשים אחורה
  const startDate = new Date()
  startDate.setMonth(startDate.getMonth() - 3)

  let transactions
  try {
    transactions = await runScraper(account.institution, credentials, startDate)
  } catch (e: unknown) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'שגיאה בסינכרון' },
      { status: 500 }
    )
  }

  // שמור תנועות (מונע כפילויות)
  let savedCount = 0
  for (const tx of transactions) {
    const isIncome = tx.amount > 0
    const { error } = await admin.from('transactions').upsert({
      account_id: accountId,
      user_id: user.id,
      date: tx.date,
      description: tx.description,
      amount: Math.abs(tx.amount),
      is_income: isIncome,
      raw_identifier: tx.identifier ?? `${tx.date}-${tx.description}-${tx.amount}`,
      raw_data: tx,
    }, { onConflict: 'account_id,raw_identifier', ignoreDuplicates: true })

    if (!error) savedCount++
  }

  // עדכן יתרה
  if (transactions.length > 0) {
    const latestBalance = transactions.reduce((sum, tx) => sum + tx.amount, 0)
    await admin.from('accounts').update({
      last_sync_at: new Date().toISOString(),
    }).eq('id', accountId)
  }

  rateLimit.set(key, Date.now())
  return NextResponse.json({ success: true, count: savedCount })
}
