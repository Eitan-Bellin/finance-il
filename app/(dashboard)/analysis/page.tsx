import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { ExpensePieChart } from '@/components/features/analysis/expense-pie-chart'
import { MonthlyBarChart } from '@/components/features/analysis/monthly-bar-chart'
import { CategoryTable } from '@/components/features/analysis/category-table'

export default async function AnalysisPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const firstOfMonth = new Date()
  firstOfMonth.setDate(1)

  const [txRes, monthlyRes] = await Promise.all([
    // תנועות החודש הנוכחי
    supabase.from('transactions')
      .select('amount, is_income, category_id, category:categories(name, color)')
      .eq('user_id', user.id)
      .gte('date', firstOfMonth.toISOString().split('T')[0])
      .eq('is_income', false),

    // 6 חודשים לגרף
    supabase.from('transactions')
      .select('amount, is_income, date')
      .eq('user_id', user.id)
      .gte('date', sixMonthsAgo.toISOString().split('T')[0]),
  ])

  const expenses = txRes.data ?? []
  const allTxs = monthlyRes.data ?? []

  // קטגוריות
  const catMap = new Map<string, { name: string; color: string; total: number }>()
  for (const tx of expenses) {
    const catRaw = tx.category
    const cat = Array.isArray(catRaw) ? (catRaw[0] as { name: string; color: string } | undefined) : (catRaw as { name: string; color: string } | null)
    const key = tx.category_id ?? 'other'
    const name = cat?.name ?? 'ללא קטגוריה'
    const color = cat?.color ?? '#94a3b8'
    const existing = catMap.get(key) ?? { name, color, total: 0 }
    catMap.set(key, { ...existing, total: existing.total + Number(tx.amount) })
  }

  const totalExpenses = expenses.reduce((s, t) => s + Number(t.amount), 0)
  const categoryData = Array.from(catMap.entries())
    .map(([id, v]) => ({ id, ...v, percentage: totalExpenses > 0 ? (v.total / totalExpenses) * 100 : 0 }))
    .sort((a, b) => b.total - a.total)

  // נתונים חודשיים
  const monthlyMap = new Map<string, { income: number; expenses: number }>()
  for (const tx of allTxs) {
    const month = tx.date.substring(0, 7)
    const existing = monthlyMap.get(month) ?? { income: 0, expenses: 0 }
    if (tx.is_income) existing.income += Number(tx.amount)
    else existing.expenses += Number(tx.amount)
    monthlyMap.set(month, existing)
  }

  const monthlyData = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, v]) => ({
      month: new Date(month + '-01').toLocaleDateString('he-IL', { month: 'short', year: '2-digit' }),
      ...v,
    }))

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="ניתוח פיננסי" />
      <div className="flex-1 p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ExpensePieChart data={categoryData} totalExpenses={totalExpenses} />
          <MonthlyBarChart data={monthlyData} />
        </div>
        <CategoryTable data={categoryData} />
      </div>
    </div>
  )
}
