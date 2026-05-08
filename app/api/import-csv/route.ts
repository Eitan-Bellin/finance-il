import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { parseMeitavCsv } from '@/lib/scrapers/csv-importer'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'לא מורשה' }, { status: 401 })

  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const accountId = formData.get('accountId') as string | null

  if (!file || !accountId) {
    return NextResponse.json({ error: 'חסר קובץ או מזהה חשבון' }, { status: 400 })
  }

  const { data: account } = await supabase
    .from('accounts')
    .select('id, user_id')
    .eq('id', accountId)
    .eq('user_id', user.id)
    .single()

  if (!account) return NextResponse.json({ error: 'חשבון לא נמצא' }, { status: 404 })

  const text = await file.text()
  const transactions = parseMeitavCsv(text)

  if (transactions.length === 0) {
    return NextResponse.json({ error: 'לא נמצאו תנועות בקובץ' }, { status: 400 })
  }

  const admin = createAdminClient()
  let count = 0

  for (const tx of transactions) {
    const isIncome = tx.amount > 0
    const { error } = await admin.from('transactions').upsert({
      account_id: accountId,
      user_id: user.id,
      date: tx.date,
      description: tx.description,
      amount: Math.abs(tx.amount),
      is_income: isIncome,
      raw_identifier: tx.identifier,
    }, { onConflict: 'account_id,raw_identifier', ignoreDuplicates: true })

    if (!error) count++
  }

  await admin.from('accounts').update({
    last_sync_at: new Date().toISOString(),
  }).eq('id', accountId)

  return NextResponse.json({ success: true, count })
}
