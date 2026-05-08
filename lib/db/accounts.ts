import { createClient } from '@/lib/supabase/server'
import type { Account } from '@/types'

export async function getAccounts(): Promise<Account[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

export async function getAccountById(id: string): Promise<Account | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

export async function updateAccountBalance(id: string, balance: number) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('accounts')
    .update({ balance, last_sync_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw error
}
