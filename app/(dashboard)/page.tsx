import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { NetWorthCard } from '@/components/features/dashboard/net-worth-card'
import { SummaryCards } from '@/components/features/dashboard/summary-cards'
import { RecentTransactions } from '@/components/features/dashboard/recent-transactions'
import { AccountsList } from '@/components/features/dashboard/accounts-list'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const now = new Date()
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]

  const [accountsRes, transactionsRes, recentRes] = await Promise.all([
    supabase.from('accounts').select('*').eq('user_id', user.id).eq('is_active', true),
    supabase.from('transactions').select('amount, is_income').eq('user_id', user.id).gte('date', firstOfMonth),
    supabase.from('transactions').select('*, category:categories(*), account:accounts(name,color,institution)').eq('user_id', user.id).order('date', { ascending: false }).limit(5),
  ])

  const accounts = accountsRes.data ?? []
  const monthlyTxs = transactionsRes.data ?? []
  const recentTxs = recentRes.data ?? []

  const totalAssets = accounts.filter(a => a.type !== 'liability').reduce((s, a) => s + Number(a.balance), 0)
  const totalLiabilities = accounts.filter(a => a.type === 'liability').reduce((s, a) => s + Math.abs(Number(a.balance)), 0)
  const netWorth = totalAssets - totalLiabilities

  const monthlyIncome = monthlyTxs.filter(t => t.is_income).reduce((s, t) => s + Number(t.amount), 0)
  const monthlyExpenses = monthlyTxs.filter(t => !t.is_income).reduce((s, t) => s + Math.abs(Number(t.amount)), 0)

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="סקירה כללית" />
      <div className="flex-1 p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <NetWorthCard
            netWorth={netWorth}
            totalAssets={totalAssets}
            totalLiabilities={totalLiabilities}
          />
          <SummaryCards
            monthlyIncome={monthlyIncome}
            monthlyExpenses={monthlyExpenses}
            savings={monthlyIncome - monthlyExpenses}
            accountsCount={accounts.length}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AccountsList accounts={accounts} />
          <RecentTransactions transactions={recentTxs} />
        </div>
      </div>
    </div>
  )
}
