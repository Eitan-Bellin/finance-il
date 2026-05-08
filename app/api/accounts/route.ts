import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { encrypt } from '@/lib/crypto'
import { addAccountSchema } from '@/lib/validations'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'לא מורשה' }, { status: 401 })

  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'לא מורשה' }, { status: 401 })

  const body = await request.json()
  const result = addAccountSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({ error: 'נתונים לא תקינים' }, { status: 400 })
  }

  const { username, password, id_number, balance, ...accountData } = result.data

  const { data: account, error } = await supabase
    .from('accounts')
    .insert({ ...accountData, user_id: user.id, balance: balance ?? 0 })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // שמירת credentials מוצפנים אם יש
  if (username && password) {
    const admin = createAdminClient()
    const credentials = JSON.stringify({ username, password, id_number })
    await admin.from('account_credentials').insert({
      account_id: account.id,
      encrypted_data: encrypt(credentials),
    })
  }

  return NextResponse.json(account, { status: 201 })
}
